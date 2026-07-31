import { Prisma, type User } from "@prisma/client";

import { prisma } from "@/server/database/prisma";
import { serviceError, serviceOk } from "@/server/services/service-result";

import type { DeviceRegistrationResult, DeviceSummary } from "./types";

const serializeDevice = (device: {
  activatedAt: Date | null;
  app: null | { id: string; name: string; slug: string };
  appId: null | string;
  appVersion: null | string;
  createdAt: Date;
  deletedAt: Date | null;
  fingerprint: string;
  id: string;
  lastSeenAt: Date | null;
  licenseId: null | string;
  metadata: unknown;
  name: string;
  platform: DeviceSummary["platform"];
  revokedAt: Date | null;
  activationStatus: string;
  trustLevel: string;
  updatedAt: Date;
  user: {
    email: string;
    fullName: string;
    id: string;
    nexactId: string;
  };
  userId: string;
}): DeviceSummary => ({
  activatedAt: device.activatedAt?.toISOString() ?? null,
  app: device.app,
  appId: device.appId,
  appVersion: device.appVersion,
  createdAt: device.createdAt.toISOString(),
  deletedAt: device.deletedAt?.toISOString() ?? null,
  fingerprint: device.fingerprint,
  id: device.id,
  lastSeenAt: device.lastSeenAt?.toISOString() ?? null,
  licenseId: device.licenseId,
  metadata: device.metadata,
  name: device.name,
  platform: device.platform,
  revokedAt: device.revokedAt?.toISOString() ?? null,
  status: device.activationStatus,
  trustLevel: device.trustLevel,
  updatedAt: device.updatedAt.toISOString(),
  user: device.user,
  userId: device.userId,
});

const deviceInclude = {
  app: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
  user: {
    select: {
      email: true,
      fullName: true,
      id: true,
      nexactId: true,
    },
  },
} as const;

const toJsonInput = (value: Record<string, unknown> | undefined) =>
  value === undefined ? undefined : (value as Prisma.InputJsonValue);

const toAuditMetadata = (value: Record<string, unknown>) =>
  value as Prisma.InputJsonValue;

async function resolveAppId(input: { appId?: string; appSlug?: string }) {
  if (input.appId) return input.appId;
  if (!input.appSlug) return null;

  const app = await prisma.app.findUnique({
    select: { id: true },
    where: { slug: input.appSlug },
  });

  return app?.id ?? null;
}

export const deviceService = {
  async register(
    input: {
      appId?: string;
      appSlug?: string;
      appVersion?: string;
      fingerprint: string;
      licenseId?: string;
      metadata?: Record<string, unknown>;
      name: string;
      platform: DeviceSummary["platform"];
    },
    user: Pick<User, "companyId" | "id">,
    context?: { ipAddress?: null | string; userAgent?: null | string },
  ) {
    const appId = await resolveAppId(input);
    const now = new Date();
    const existing = await prisma.userDevice.findUnique({
      where: { fingerprint: input.fingerprint },
    });

    if (existing && existing.userId !== user.id) {
      return serviceError(
        "CONFLICT",
        "Este dispositivo já está vinculado a outra conta NEXACT ID.",
      );
    }

    const device = await prisma.userDevice.upsert({
      create: {
        activationStatus: "ACTIVE",
        activatedAt: now,
        appId,
        appVersion: input.appVersion,
        fingerprint: input.fingerprint,
        lastSeenAt: now,
        licenseId: input.licenseId,
        metadata: toJsonInput(input.metadata),
        name: input.name,
        platform: input.platform,
        trustLevel: "UNKNOWN",
        userId: user.id,
      },
      include: deviceInclude,
      update: {
        activationStatus: "ACTIVE",
        appId,
        appVersion: input.appVersion,
        deletedAt: null,
        lastSeenAt: now,
        licenseId: input.licenseId,
        metadata: toJsonInput(input.metadata),
        name: input.name,
        platform: input.platform,
        revokedAt: null,
      },
      where: { fingerprint: input.fingerprint },
    });

    await prisma.auditLog.create({
      data: {
        action: existing
          ? "device.authorization_refreshed"
          : "device.registered",
        actorId: user.id,
        companyId: user.companyId,
        entityId: device.id,
        entityType: "UserDevice",
        ipAddress: context?.ipAddress,
        metadata: toAuditMetadata({
          appId,
          appVersion: input.appVersion ?? null,
          platform: input.platform,
        }),
        userAgent: context?.userAgent,
      },
    });

    return serviceOk<DeviceRegistrationResult>({
      device: serializeDevice(device),
      registered: !existing,
    });
  },

  async listForUser(
    userId: string,
    filters: {
      appId?: string;
      appSlug?: string;
      includeRemoved?: boolean;
      status?: "ACTIVE" | "EXPIRED" | "PENDING" | "REVOKED";
    } = {},
  ) {
    const appId = await resolveAppId(filters);
    const devices = await prisma.userDevice.findMany({
      include: deviceInclude,
      orderBy: [{ lastSeenAt: "desc" }, { createdAt: "desc" }],
      where: {
        ...(appId ? { appId } : {}),
        ...(filters.includeRemoved ? {} : { deletedAt: null }),
        ...(filters.status ? { activationStatus: filters.status } : {}),
        userId,
      },
    });

    return serviceOk(devices.map(serializeDevice));
  },

  async listForAdmin(
    filters: {
      appId?: string;
      appSlug?: string;
      email?: string;
      includeRemoved?: boolean;
      status?: "ACTIVE" | "EXPIRED" | "PENDING" | "REVOKED";
      userId?: string;
    } = {},
  ) {
    const appId = await resolveAppId(filters);
    const devices = await prisma.userDevice.findMany({
      include: deviceInclude,
      orderBy: [{ lastSeenAt: "desc" }, { createdAt: "desc" }],
      take: 100,
      where: {
        ...(appId ? { appId } : {}),
        ...(filters.email
          ? { user: { email: filters.email.toLowerCase() } }
          : {}),
        ...(filters.includeRemoved ? {} : { deletedAt: null }),
        ...(filters.status ? { activationStatus: filters.status } : {}),
        ...(filters.userId ? { userId: filters.userId } : {}),
      },
    });

    return serviceOk(devices.map(serializeDevice));
  },

  async getForUser(deviceId: string, userId: string) {
    const device = await prisma.userDevice.findFirst({
      include: deviceInclude,
      where: {
        id: deviceId,
        userId,
      },
    });

    if (!device || device.deletedAt) {
      return serviceError("NOT_FOUND", "Dispositivo não encontrado.");
    }

    return serviceOk(serializeDevice(device));
  },

  async updateForUser(
    deviceId: string,
    user: Pick<User, "companyId" | "id">,
    input: {
      appVersion?: string;
      metadata?: Record<string, unknown>;
      name?: string;
    },
    context?: { ipAddress?: null | string; userAgent?: null | string },
  ) {
    const existing = await prisma.userDevice.findFirst({
      where: { deletedAt: null, id: deviceId, userId: user.id },
    });
    if (!existing)
      return serviceError("NOT_FOUND", "Dispositivo não encontrado.");

    const device = await prisma.userDevice.update({
      data: {
        appVersion: input.appVersion,
        metadata: toJsonInput(input.metadata),
        name: input.name,
      },
      include: deviceInclude,
      where: { id: deviceId },
    });

    await prisma.auditLog.create({
      data: {
        action: "device.updated",
        actorId: user.id,
        companyId: user.companyId,
        entityId: device.id,
        entityType: "UserDevice",
        ipAddress: context?.ipAddress,
        metadata: toAuditMetadata(input),
        userAgent: context?.userAgent,
      },
    });

    return serviceOk(serializeDevice(device));
  },

  async revokeForUser(
    deviceId: string,
    user: Pick<User, "companyId" | "id">,
    context?: { ipAddress?: null | string; userAgent?: null | string },
  ) {
    const existing = await prisma.userDevice.findFirst({
      where: { deletedAt: null, id: deviceId, userId: user.id },
    });
    if (!existing)
      return serviceError("NOT_FOUND", "Dispositivo não encontrado.");

    const now = new Date();
    const device = await prisma.userDevice.update({
      data: {
        activationStatus: "REVOKED",
        revokedAt: now,
        trusted: false,
        trustLevel: "BLOCKED",
      },
      include: deviceInclude,
      where: { id: deviceId },
    });

    await prisma.userSession.updateMany({
      data: { revokedAt: now },
      where: { deviceId, revokedAt: null },
    });

    await prisma.auditLog.create({
      data: {
        action: "device.revoked",
        actorId: user.id,
        companyId: user.companyId,
        entityId: device.id,
        entityType: "UserDevice",
        ipAddress: context?.ipAddress,
        userAgent: context?.userAgent,
      },
    });

    return serviceOk(serializeDevice(device));
  },

  async removeForUser(
    deviceId: string,
    user: Pick<User, "companyId" | "id">,
    context?: { ipAddress?: null | string; userAgent?: null | string },
  ) {
    const existing = await prisma.userDevice.findFirst({
      where: { deletedAt: null, id: deviceId, userId: user.id },
    });
    if (!existing)
      return serviceError("NOT_FOUND", "Dispositivo não encontrado.");

    const now = new Date();
    const device = await prisma.userDevice.update({
      data: {
        activationStatus: "REVOKED",
        deletedAt: now,
        revokedAt: now,
        trusted: false,
        trustLevel: "BLOCKED",
      },
      include: deviceInclude,
      where: { id: deviceId },
    });

    await prisma.userSession.updateMany({
      data: { revokedAt: now },
      where: { deviceId, revokedAt: null },
    });

    await prisma.auditLog.create({
      data: {
        action: "device.removed",
        actorId: user.id,
        companyId: user.companyId,
        entityId: device.id,
        entityType: "UserDevice",
        ipAddress: context?.ipAddress,
        userAgent: context?.userAgent,
      },
    });

    return serviceOk(serializeDevice(device));
  },
};

import {
  Prisma,
  type License,
  type LicenseStatus,
  type User,
} from "@prisma/client";

import { prisma } from "@/server/database/prisma";
import { catalogService } from "@/server/catalog";
import { serviceError, serviceOk } from "@/server/services/service-result";

import { NEXACTCAD_EARLY_ACCESS_PLAN_SLUG } from "./capability-catalog";
import { signLicensePayload } from "./signing";
import type { LicenseSummary, LicenseValidationDecision } from "./types";

const licenseInclude = {
  app: { select: { id: true, name: true, slug: true } },
  devices: {
    where: { deletedAt: null },
    select: { id: true },
  },
  plan: { select: { id: true, name: true, slug: true } },
} as const;

const toJsonInput = (value: Record<string, unknown>) =>
  value as Prisma.InputJsonValue;

const addDays = (date: Date, days: number) =>
  new Date(date.getTime() + days * 24 * 60 * 60 * 1000);

async function resolveAppId(input: { appId?: string; appSlug?: string }) {
  if (input.appId) return input.appId;
  if (!input.appSlug) return null;

  const app = await prisma.app.findUnique({
    select: { id: true },
    where: { slug: input.appSlug },
  });

  return app?.id ?? null;
}

async function resolvePlanId(input: { planId?: string; planSlug?: string }) {
  if (input.planId) return input.planId;
  if (!input.planSlug) return null;

  const plan = await prisma.plan.findUnique({
    select: { id: true },
    where: { slug: input.planSlug },
  });

  return plan?.id ?? null;
}

const serializeLicense = (
  license: License & {
    app: { id: string; name: string; slug: string };
    devices: { id: string }[];
    plan: { id: string; name: string; slug: string };
  },
): LicenseSummary => {
  const unsigned = {
    appId: license.appId,
    deviceLimit: license.deviceLimit,
    features: license.features,
    id: license.id,
    planId: license.planId,
    status: license.status,
    type: license.type,
    updatedAt: license.updatedAt.toISOString(),
    userId: license.userId,
    validFrom: license.validFrom.toISOString(),
    validUntil: license.validUntil?.toISOString() ?? null,
  };

  return {
    activatedAt: license.activatedAt?.toISOString() ?? null,
    app: license.app,
    deviceLimit: license.deviceLimit,
    devicesInUse: license.devices.length,
    features: license.features,
    graceUntil: license.graceUntil?.toISOString() ?? null,
    id: license.id,
    plan: license.plan,
    revokedAt: license.revokedAt?.toISOString() ?? null,
    seats: license.seats,
    signature: signLicensePayload(unsigned),
    source: license.source,
    status: license.status,
    suspendedAt: license.suspendedAt?.toISOString() ?? null,
    type: license.type,
    updatedAt: license.updatedAt.toISOString(),
    userId: license.userId,
    validFrom: license.validFrom.toISOString(),
    validUntil: license.validUntil?.toISOString() ?? null,
  };
};

async function appendHistory(input: {
  action: string;
  actorId?: null | string;
  licenseId: string;
  metadata?: Record<string, unknown>;
  notes?: string;
  statusFrom?: LicenseStatus | null;
  statusTo?: LicenseStatus | null;
}) {
  await prisma.licenseHistory.create({
    data: {
      action: input.action,
      actorId: input.actorId,
      licenseId: input.licenseId,
      metadata: input.metadata ? toJsonInput(input.metadata) : undefined,
      notes: input.notes,
      statusFrom: input.statusFrom,
      statusTo: input.statusTo,
    },
  });
}

async function syncDevicesForLicense(licenseId: string, status: LicenseStatus) {
  if (!["EXPIRED", "REVOKED", "SUSPENDED"].includes(status)) return;

  await prisma.userDevice.updateMany({
    data: {
      activationStatus: "REVOKED",
      revokedAt: new Date(),
      trusted: false,
      trustLevel: "BLOCKED",
    },
    where: {
      deletedAt: null,
      licenseId,
      revokedAt: null,
    },
  });
}

async function expireIfNeeded(license: License) {
  const now = new Date();
  if (license.status !== "ACTIVE" && license.status !== "TRIAL") {
    return license;
  }

  const expirationBoundary = license.graceUntil ?? license.validUntil;
  if (!expirationBoundary || expirationBoundary >= now) return license;

  const expired = await prisma.license.update({
    data: { status: "EXPIRED" },
    where: { id: license.id },
  });
  await appendHistory({
    action: "license.expired_automatically",
    licenseId: license.id,
    statusFrom: license.status,
    statusTo: "EXPIRED",
  });
  await syncDevicesForLicense(license.id, "EXPIRED");

  return expired;
}

export const licensingService = {
  async createAutomatic(
    input: {
      appId?: string;
      appSlug?: string;
      deviceLimit?: null | number;
      features?: string[];
      graceDays?: number;
      planId?: string;
      planSlug?: string;
      seats?: number;
      source?: string;
      type?: string;
      userId?: string;
      validFrom?: string;
      validUntil?: null | string;
    },
    user: Pick<User, "companyId" | "id">,
  ) {
    const licenseOwner = input.userId
      ? await prisma.user.findFirst({
          select: { companyId: true, id: true },
          where: { deletedAt: null, id: input.userId, status: "ACTIVE" },
        })
      : user;
    if (!licenseOwner?.companyId) {
      return serviceError(
        "VALIDATION_ERROR",
        "A conta elegível precisa estar ativa e associada a uma organização.",
      );
    }

    const appId = await resolveAppId(input);
    const planId = await resolvePlanId(input);
    if (!appId || !planId) {
      return serviceError(
        "VALIDATION_ERROR",
        "Produto ou plano não encontrado.",
      );
    }

    const validFrom = input.validFrom ? new Date(input.validFrom) : new Date();
    const validUntil = input.validUntil ? new Date(input.validUntil) : null;
    const graceUntil =
      validUntil && input.graceDays
        ? addDays(validUntil, input.graceDays)
        : null;
    const status: LicenseStatus =
      input.type === "TRIAL" || input.type === "BETA" ? "TRIAL" : "ACTIVE";
    const catalogFeatures =
      input.features && input.features.length > 0
        ? input.features
        : await catalogService.resolvePlanFeatureKeys(planId, appId);

    const license = await prisma.license.create({
      data: {
        activatedAt: new Date(),
        appId,
        companyId: licenseOwner.companyId,
        deviceLimit: input.deviceLimit,
        features: catalogFeatures,
        graceUntil,
        planId,
        seats: input.seats ?? 1,
        source: input.source ?? "SYSTEM",
        status,
        type: input.type ?? "FREE",
        userId: licenseOwner.id,
        validFrom,
        validUntil,
      },
      include: licenseInclude,
    });

    await appendHistory({
      action: "license.created_automatically",
      actorId: user.id,
      licenseId: license.id,
      metadata: {
        appId,
        planId,
        source: license.source,
        type: license.type,
      },
      statusTo: license.status,
    });

    await prisma.auditLog.create({
      data: {
        action: "license.created_automatically",
        actorId: user.id,
        companyId: licenseOwner.companyId,
        entityId: license.id,
        entityType: "License",
      },
    });

    return serviceOk(serializeLicense(license));
  },

  async createSelfService(
    input: {
      appId?: string;
      appSlug?: string;
      deviceLimit?: null | number;
      graceDays?: number;
      planId?: string;
      planSlug?: string;
      seats?: number;
      type?: string;
      validFrom?: string;
      validUntil?: null | string;
    },
    user: Pick<User, "companyId" | "id">,
  ) {
    const plan = input.planId
      ? await prisma.plan.findUnique({
          select: { id: true, slug: true },
          where: { id: input.planId },
        })
      : input.planSlug
        ? await prisma.plan.findUnique({
            select: { id: true, slug: true },
            where: { slug: input.planSlug },
          })
        : null;
    if (plan?.slug === NEXACTCAD_EARLY_ACCESS_PLAN_SLUG) {
      return serviceError(
        "FORBIDDEN",
        "A coorte NEXACTCAD_EARLY_ACCESS exige concessão administrativa.",
      );
    }
    return this.createAutomatic(
      { ...input, source: "SELF_SERVICE", userId: user.id },
      user,
    );
  },

  async setFeatures(
    licenseId: string,
    features: string[],
    actor: Pick<User, "id">,
    reason: string,
  ) {
    const license = await prisma.license.findFirst({
      include: licenseInclude,
      where: { deletedAt: null, id: licenseId },
    });
    if (!license) return serviceError("NOT_FOUND", "Licença não encontrada.");
    const normalized = Array.from(new Set(features)).sort();
    const updated = await prisma.license.update({
      data: { features: normalized },
      include: licenseInclude,
      where: { id: license.id },
    });
    await appendHistory({
      action: "license.entitlement_features_updated",
      actorId: actor.id,
      licenseId: license.id,
      metadata: {
        architectureAfter: normalized.filter((item) =>
          item.startsWith("architecture."),
        ).length,
        architectureBefore: license.features.filter((item) =>
          item.startsWith("architecture."),
        ).length,
        featuresAfter: normalized.length,
        featuresBefore: license.features.length,
        topographyAfter: normalized.filter((item) =>
          item.startsWith("topography."),
        ).length,
        topographyBefore: license.features.filter((item) =>
          item.startsWith("topography."),
        ).length,
      },
      notes: reason,
      statusFrom: license.status,
      statusTo: updated.status,
    });
    await prisma.auditLog.create({
      data: {
        action: "license.entitlement_features_updated",
        actorId: actor.id,
        companyId: license.companyId,
        entityId: license.id,
        entityType: "License",
        metadata: toJsonInput({
          architectureCapabilities: normalized.filter((item) =>
            item.startsWith("architecture."),
          ).length,
          topographyCapabilities: normalized.filter((item) =>
            item.startsWith("topography."),
          ).length,
        }),
      },
    });
    return serviceOk(serializeLicense(updated));
  },

  async listForUser(
    user: Pick<User, "companyId" | "id">,
    filters: {
      appId?: string;
      appSlug?: string;
      includeExpired?: boolean;
      status?: LicenseStatus;
    } = {},
  ) {
    const appId = await resolveAppId(filters);
    const licenses = await prisma.license.findMany({
      include: licenseInclude,
      orderBy: { createdAt: "desc" },
      where: {
        ...(appId ? { appId } : {}),
        ...(filters.includeExpired
          ? {}
          : { status: { notIn: ["EXPIRED", "REVOKED"] } }),
        ...(filters.status ? { status: filters.status } : {}),
        deletedAt: null,
        OR: [
          { userId: user.id },
          { companyId: user.companyId ?? "__none__", userId: null },
        ],
      },
    });

    const normalized = await Promise.all(licenses.map(expireIfNeeded));
    const refreshed = await prisma.license.findMany({
      include: licenseInclude,
      orderBy: { createdAt: "desc" },
      where: { id: { in: normalized.map((license) => license.id) } },
    });

    return serviceOk(refreshed.map(serializeLicense));
  },

  async listForAdmin(filters: {
    appId?: string;
    appSlug?: string;
    email?: string;
    includeExpired?: boolean;
    status?: LicenseStatus;
    userId?: string;
  }) {
    const appId = await resolveAppId(filters);
    const licenses = await prisma.license.findMany({
      include: licenseInclude,
      orderBy: { createdAt: "desc" },
      take: 100,
      where: {
        ...(appId ? { appId } : {}),
        ...(filters.email
          ? { user: { email: filters.email.toLowerCase() } }
          : {}),
        ...(filters.includeExpired
          ? {}
          : { status: { notIn: ["EXPIRED", "REVOKED"] } }),
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.userId ? { userId: filters.userId } : {}),
        deletedAt: null,
      },
    });

    return serviceOk(licenses.map(serializeLicense));
  },

  async validateAccess(
    input: {
      appId?: string;
      appSlug?: string;
      deviceFingerprint?: string;
      licenseId?: string;
    },
    user: Pick<User, "companyId" | "id">,
  ) {
    const appId = await resolveAppId(input);
    const license = await prisma.license.findFirst({
      include: licenseInclude,
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      where: {
        ...(input.licenseId ? { id: input.licenseId } : {}),
        ...(appId ? { appId } : {}),
        deletedAt: null,
        OR: [
          { userId: user.id },
          { companyId: user.companyId ?? "__none__", userId: null },
        ],
      },
    });

    const device = input.deviceFingerprint
      ? await prisma.userDevice.findUnique({
          select: {
            appId: true,
            fingerprint: true,
            id: true,
            licenseId: true,
            name: true,
            platform: true,
            userId: true,
          },
          where: { fingerprint: input.deviceFingerprint },
        })
      : null;

    if (!license) {
      return serviceOk(
        this.signDecision({
          allowed: false,
          checkedAt: new Date().toISOString(),
          device: device
            ? {
                fingerprint: device.fingerprint,
                id: device.id,
                name: device.name,
                platform: device.platform,
              }
            : null,
          license: null,
          reason: "LICENSE_NOT_FOUND",
        }),
      );
    }

    const currentLicense = await expireIfNeeded(license);
    const refreshed = await prisma.license.findUniqueOrThrow({
      include: licenseInclude,
      where: { id: currentLicense.id },
    });

    let reason: LicenseValidationDecision["reason"] = "VALID";
    let allowed = true;
    if (
      input.deviceFingerprint &&
      (!device || device.userId !== user.id || device.appId !== refreshed.appId)
    ) {
      allowed = false;
      reason = "DEVICE_NOT_BOUND";
    } else if (refreshed.status === "PENDING") {
      allowed = false;
      reason = "PENDING";
    } else if (refreshed.status === "EXPIRED") {
      allowed = false;
      reason = "EXPIRED";
    } else if (refreshed.status === "REVOKED") {
      allowed = false;
      reason = "REVOKED";
    } else if (refreshed.status === "SUSPENDED") {
      allowed = false;
      reason = "SUSPENDED";
    }

    if (
      allowed &&
      refreshed.deviceLimit &&
      refreshed.devices.length >= refreshed.deviceLimit &&
      device?.licenseId !== refreshed.id
    ) {
      allowed = false;
      reason = "DEVICE_LIMIT_REACHED";
    }

    if (allowed && device && device.userId === user.id) {
      await prisma.userDevice.update({
        data: {
          activationStatus: "ACTIVE",
          lastSeenAt: new Date(),
          licenseId: refreshed.id,
          revokedAt: null,
        },
        where: { id: device.id },
      });
    }

    await prisma.license.update({
      data: { lastValidatedAt: new Date() },
      where: { id: refreshed.id },
    });

    return serviceOk(
      this.signDecision({
        allowed,
        checkedAt: new Date().toISOString(),
        device: device
          ? {
              fingerprint: device.fingerprint,
              id: device.id,
              name: device.name,
              platform: device.platform,
            }
          : null,
        license: serializeLicense(refreshed),
        reason,
      }),
    );
  },

  signDecision(
    decision: Omit<LicenseValidationDecision, "signature">,
  ): LicenseValidationDecision {
    return {
      ...decision,
      signature: signLicensePayload(decision),
    };
  },

  async transition(
    licenseId: string,
    action:
      "downgrade" | "reactivate" | "renew" | "revoke" | "suspend" | "upgrade",
    actor: Pick<User, "companyId" | "id">,
    input: {
      deviceLimit?: null | number;
      graceDays?: number;
      notes?: string;
      planId?: string;
      planSlug?: string;
      validUntil?: null | string;
    } = {},
  ) {
    const license = await prisma.license.findFirst({
      where: {
        deletedAt: null,
        id: licenseId,
        OR: [
          { userId: actor.id },
          { companyId: actor.companyId ?? "__none__", userId: null },
        ],
      },
    });
    if (!license) return serviceError("NOT_FOUND", "Licença não encontrada.");

    const planId = await resolvePlanId(input);
    const nextStatus: LicenseStatus =
      action === "revoke"
        ? "REVOKED"
        : action === "suspend"
          ? "SUSPENDED"
          : action === "reactivate" || action === "renew"
            ? "ACTIVE"
            : license.status;
    const validUntil =
      input.validUntil === undefined
        ? license.validUntil
        : input.validUntil
          ? new Date(input.validUntil)
          : null;

    const updated = await prisma.license.update({
      data: {
        ...(input.deviceLimit !== undefined
          ? { deviceLimit: input.deviceLimit }
          : {}),
        ...(planId ? { planId } : {}),
        graceUntil:
          validUntil && input.graceDays
            ? addDays(validUntil, input.graceDays)
            : undefined,
        renewedAt: action === "renew" ? new Date() : undefined,
        revokedAt: action === "revoke" ? new Date() : undefined,
        status: nextStatus,
        suspendedAt: action === "suspend" ? new Date() : null,
        validUntil,
      },
      include: licenseInclude,
      where: { id: license.id },
    });

    await appendHistory({
      action: `license.${action}`,
      actorId: actor.id,
      licenseId: license.id,
      metadata: {
        deviceLimit: input.deviceLimit ?? null,
        planId,
        validUntil: validUntil?.toISOString() ?? null,
      },
      notes: input.notes,
      statusFrom: license.status,
      statusTo: updated.status,
    });
    await syncDevicesForLicense(updated.id, updated.status);

    return serviceOk(serializeLicense(updated));
  },
};

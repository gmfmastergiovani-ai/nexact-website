import type { Prisma, User } from "@prisma/client";
import { z } from "zod";

import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { distributionService } from "@/server/distribution";
import { serviceError, serviceOk } from "@/server/services/service-result";

const releaseChannelSchema = z.enum([
  "development",
  "preview",
  "beta",
  "stable",
]);

const platformSchema = z.enum([
  "android",
  "ios",
  "linux",
  "macos",
  "web",
  "windows",
]);

const architectureSchema = z.enum(["arm64", "universal", "x64", "x86"]);

const releaseNotesSchema = z.object({
  breakingChanges: z.array(z.string().min(1)).default([]),
  fixes: z.array(z.string().min(1)).default([]),
  improvements: z.array(z.string().min(1)).default([]),
  locale: z.string().min(2).max(12).default("pt-BR"),
  newFeatures: z.array(z.string().min(1)).default([]),
  specialNotes: z.array(z.string().min(1)).default([]),
  summary: z.string().min(1).max(2000),
});

const installerInputSchema = z.object({
  architecture: architectureSchema.default("x64"),
  checksum: z.string().min(8).max(256).optional().nullable(),
  expiresAt: z.string().datetime().optional().nullable(),
  fileName: z.string().min(3).max(220),
  minimumSupportedVersion: z.string().min(1).max(40).optional().nullable(),
  platform: platformSchema,
  requiresLicense: z.boolean().default(true),
  sizeBytes: z.number().int().positive().optional().nullable(),
  storageKey: z.string().min(3).max(500).optional().nullable(),
});

export const createReleaseSchema = z.object({
  appId: z.string().min(1).optional(),
  appSlug: z.string().min(1).optional(),
  breakingChange: z.boolean().default(false),
  channel: releaseChannelSchema.default("development"),
  changelog: z.array(z.string().min(1)).default([]),
  installers: z.array(installerInputSchema).default([]),
  minimumClientVersion: z.string().min(1).max(40).optional().nullable(),
  publishNow: z.boolean().default(false),
  releaseNotes: releaseNotesSchema,
  rolloutPercentage: z.number().int().min(0).max(100).default(0),
  scheduledAt: z.string().datetime().optional().nullable(),
  title: z.string().min(3).max(160),
  version: z.string().regex(/^\d+\.\d+\.\d+([-.][a-zA-Z0-9.]+)?$/),
});

export const updateReleaseSchema = createReleaseSchema
  .partial()
  .omit({ appId: true, appSlug: true, publishNow: true });

export const cloneReleaseSchema = z.object({
  channel: releaseChannelSchema.optional(),
  targetVersion: z.string().regex(/^\d+\.\d+\.\d+([-.][a-zA-Z0-9.]+)?$/),
  title: z.string().min(3).max(160).optional(),
});

export const releaseListQuerySchema = z.object({
  channel: releaseChannelSchema.optional(),
  product: z.string().min(1).optional(),
  status: z
    .enum(["draft", "in-review", "published", "paused", "archived"])
    .optional(),
});

const channelToPrisma = {
  beta: "BETA",
  development: "INTERNAL",
  preview: "PREVIEW",
  stable: "STABLE",
} as const;

const platformToPrisma = {
  android: "ANDROID",
  ios: "IOS",
  linux: "LINUX",
  macos: "MACOS",
  web: "WEB",
  windows: "WINDOWS",
} as const;

const formatReleaseNotes = (notes: z.infer<typeof releaseNotesSchema>) =>
  [
    `Locale: ${notes.locale}`,
    "",
    notes.summary,
    "",
    notes.newFeatures.length
      ? `Novidades:\n- ${notes.newFeatures.join("\n- ")}`
      : "",
    notes.improvements.length
      ? `Melhorias:\n- ${notes.improvements.join("\n- ")}`
      : "",
    notes.fixes.length ? `Correções:\n- ${notes.fixes.join("\n- ")}` : "",
    notes.breakingChanges.length
      ? `Alterações incompatíveis:\n- ${notes.breakingChanges.join("\n- ")}`
      : "",
    notes.specialNotes.length
      ? `Observações:\n- ${notes.specialNotes.join("\n- ")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n\n");

const ensureDatabase = () => {
  if (!isDatabaseConfigured()) {
    return serviceError(
      "INTERNAL_ERROR",
      "DATABASE_URL não configurado para gerenciamento real de releases.",
    );
  }

  return serviceOk(true);
};

async function findApp(input: { appId?: string; appSlug?: string }) {
  if (!input.appId && !input.appSlug) {
    return serviceError("VALIDATION_ERROR", "Produto não informado.");
  }

  const app = await prisma.app.findFirst({
    where: {
      deletedAt: null,
      OR: [{ id: input.appId }, { slug: input.appSlug }].filter((item) =>
        Boolean(Object.values(item)[0]),
      ),
    },
  });

  return app
    ? serviceOk(app)
    : serviceError("NOT_FOUND", "Produto não encontrado.");
}

async function auditRelease(params: {
  actor: Pick<User, "id">;
  action: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  await prisma.auditLog.create({
    data: {
      action: params.action,
      actorId: params.actor.id,
      entityId: params.entityId,
      entityType: "ProductRelease",
      metadata: params.metadata as Prisma.InputJsonValue,
    },
  });
}

export const releaseManagementService = {
  async cancelPublication(id: string, actor: Pick<User, "id">) {
    const database = ensureDatabase();
    if (!database.ok) return database;

    const release = await prisma.productRelease.update({
      data: {
        publishedAt: null,
        rolloutPercentage: 0,
        status: "PAUSED",
      },
      include: { app: true, installers: true },
      where: { id },
    });

    await auditRelease({
      action: "ReleasePublicationCanceled",
      actor,
      entityId: release.id,
      metadata: { version: release.version },
    });

    return serviceOk(release);
  },

  async cloneRelease(
    id: string,
    input: z.infer<typeof cloneReleaseSchema>,
    actor: Pick<User, "id">,
  ) {
    const database = ensureDatabase();
    if (!database.ok) return database;

    const current = await prisma.productRelease.findFirst({
      include: { installers: true },
      where: { deletedAt: null, id },
    });
    if (!current) return serviceError("NOT_FOUND", "Release não encontrada.");

    const clone = await prisma.productRelease.create({
      data: {
        appId: current.appId,
        breakingChange: current.breakingChange,
        channel: input.channel
          ? channelToPrisma[input.channel]
          : current.channel,
        changelog: current.changelog,
        installers: {
          create: current.installers.map((installer) => ({
            channel: input.channel
              ? channelToPrisma[input.channel]
              : installer.channel,
            checksum: installer.checksum,
            app: { connect: { id: current.appId } },
            fileName: installer.fileName.replace(
              current.version,
              input.targetVersion,
            ),
            minimumSupportedVersion: installer.minimumSupportedVersion,
            platform: installer.platform,
            requiresLicense: installer.requiresLicense,
            sizeBytes: installer.sizeBytes,
            status: "DRAFT",
            storageKey: null,
            version: input.targetVersion,
          })),
        },
        minimumClientVersion: current.minimumClientVersion,
        releaseNotes: current.releaseNotes,
        rolloutPercentage: 0,
        status: "DRAFT",
        title: input.title ?? `${current.title} · clone`,
        version: input.targetVersion,
      },
      include: { app: true, installers: true },
    });

    await auditRelease({
      action: "ReleaseCloned",
      actor,
      entityId: clone.id,
      metadata: { sourceReleaseId: current.id, targetVersion: clone.version },
    });

    return serviceOk(clone);
  },

  async createRelease(
    input: z.infer<typeof createReleaseSchema>,
    actor: Pick<User, "id">,
  ) {
    const database = ensureDatabase();
    if (!database.ok) return database;

    const app = await findApp(input);
    if (!app.ok) return app;

    const status = input.publishNow
      ? "PUBLISHED"
      : input.scheduledAt
        ? "IN_REVIEW"
        : "DRAFT";
    const publishedAt = input.publishNow
      ? new Date()
      : input.scheduledAt
        ? new Date(input.scheduledAt)
        : null;

    const release = await prisma.productRelease.create({
      data: {
        appId: app.data.id,
        breakingChange: input.breakingChange,
        channel: channelToPrisma[input.channel],
        changelog: input.changelog,
        installers: {
          create: input.installers.map((installer) => ({
            channel: channelToPrisma[input.channel],
            checksum: installer.checksum,
            app: { connect: { id: app.data.id } },
            expiresAt: installer.expiresAt
              ? new Date(installer.expiresAt)
              : null,
            fileName: installer.fileName,
            minimumSupportedVersion: installer.minimumSupportedVersion,
            platform: platformToPrisma[installer.platform],
            requiresLicense: installer.requiresLicense,
            sizeBytes: installer.sizeBytes,
            status: input.publishNow ? "PUBLISHED" : "DRAFT",
            storageKey: installer.storageKey,
            version: input.version,
          })),
        },
        minimumClientVersion: input.minimumClientVersion,
        publishedAt,
        releaseNotes: formatReleaseNotes(input.releaseNotes),
        rolloutPercentage: input.publishNow ? 100 : input.rolloutPercentage,
        status,
        title: input.title,
        version: input.version,
      },
      include: { app: true, installers: true },
    });

    await auditRelease({
      action: input.publishNow
        ? "ReleaseCreatedAndPublished"
        : "ReleaseCreated",
      actor,
      entityId: release.id,
      metadata: {
        channel: input.channel,
        installerCount: input.installers.length,
        version: input.version,
      },
    });

    return serviceOk(release);
  },

  async getHistory(id: string) {
    const database = ensureDatabase();
    if (!database.ok) return database;

    const history = await prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      where: {
        entityId: id,
        entityType: "ProductRelease",
      },
    });

    return serviceOk(history);
  },

  async getRelease(id: string) {
    const database = ensureDatabase();
    if (!database.ok) return database;

    const release = await prisma.productRelease.findFirst({
      include: { app: true, installers: true },
      where: { deletedAt: null, id },
    });

    return release
      ? serviceOk(release)
      : serviceError("NOT_FOUND", "Release não encontrada.");
  },

  async listReleases(filters: z.infer<typeof releaseListQuerySchema> = {}) {
    const releases = await distributionService.listReleases({
      channel: filters.channel,
      product: filters.product,
    });

    if (!releases.ok || !filters.status) return releases;

    return serviceOk(
      releases.data.filter((release) => release.status === filters.status),
    );
  },

  async publishRelease(id: string, actor: Pick<User, "id">) {
    const database = ensureDatabase();
    if (!database.ok) return database;

    const release = await prisma.productRelease.update({
      data: {
        installers: {
          updateMany: {
            data: { publishedAt: new Date(), status: "PUBLISHED" },
            where: { deletedAt: null },
          },
        },
        publishedAt: new Date(),
        rolloutPercentage: 100,
        status: "PUBLISHED",
      },
      include: { app: true, installers: true },
      where: { id },
    });

    await auditRelease({
      action: "ReleasePublished",
      actor,
      entityId: release.id,
      metadata: { version: release.version },
    });

    return serviceOk(release);
  },

  async updateRelease(
    id: string,
    input: z.infer<typeof updateReleaseSchema>,
    actor: Pick<User, "id">,
  ) {
    const database = ensureDatabase();
    if (!database.ok) return database;

    const release = await prisma.productRelease.update({
      data: {
        breakingChange: input.breakingChange,
        channel: input.channel ? channelToPrisma[input.channel] : undefined,
        changelog: input.changelog,
        minimumClientVersion: input.minimumClientVersion,
        releaseNotes: input.releaseNotes
          ? formatReleaseNotes(input.releaseNotes)
          : undefined,
        rolloutPercentage: input.rolloutPercentage,
        title: input.title,
        version: input.version,
      },
      include: { app: true, installers: true },
      where: { id },
    });

    await auditRelease({
      action: "ReleaseUpdated",
      actor,
      entityId: release.id,
      metadata: { version: release.version },
    });

    return serviceOk(release);
  },
};

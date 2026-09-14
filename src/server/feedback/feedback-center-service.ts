import type { Prisma, User } from "@prisma/client";
import { z } from "zod";

import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { mockFeedbacks } from "@/server/mock/platform-data";
import { serviceError, serviceOk } from "@/server/services/service-result";

export const feedbackCategorySchema = z.enum([
  "bug",
  "suggestion",
  "question",
  "praise",
  "performance",
  "interface",
  "licensing",
  "update",
  "other",
]);

export const feedbackStatusSchema = z.enum([
  "new",
  "in-review",
  "in-development",
  "resolved",
  "published",
  "archived",
]);

export const feedbackPrioritySchema = z.enum([
  "low",
  "medium",
  "high",
  "critical",
]);

export const feedbackChannelSchema = z.enum([
  "stable",
  "beta",
  "preview",
  "development",
]);

export const feedbackPlatformSchema = z.enum([
  "android",
  "ios",
  "linux",
  "macos",
  "web",
  "windows",
]);

export const feedbackCreateSchema = z.object({
  appId: z.string().min(1).optional(),
  appSlug: z.string().min(1).optional(),
  architecture: z.string().min(1).max(40).optional(),
  attachments: z
    .array(
      z.object({
        fileName: z.string().min(1).max(220),
        mimeType: z.string().min(1).max(120),
        sizeBytes: z.number().int().positive(),
        storageKey: z.string().min(1).max(500),
      }),
    )
    .default([]),
  category: feedbackCategorySchema.default("other"),
  channel: feedbackChannelSchema.optional(),
  description: z.string().min(10).max(5000),
  diagnostics: z.record(z.string(), z.unknown()).optional(),
  language: z.string().min(2).max(12).default("pt-BR"),
  metadata: z.record(z.string(), z.unknown()).optional(),
  platform: feedbackPlatformSchema.optional(),
  priority: feedbackPrioritySchema.default("medium"),
  productVersion: z.string().min(1).max(80).optional(),
  title: z.string().min(3).max(160),
});

export const feedbackUpdateSchema = z.object({
  category: feedbackCategorySchema.optional(),
  internalNote: z.string().min(1).max(3000).optional(),
  priority: feedbackPrioritySchema.optional(),
  status: feedbackStatusSchema.optional(),
});

export const feedbackListQuerySchema = z.object({
  category: feedbackCategorySchema.optional(),
  channel: feedbackChannelSchema.optional(),
  platform: feedbackPlatformSchema.optional(),
  priority: feedbackPrioritySchema.optional(),
  product: z.string().min(1).optional(),
  q: z.string().min(1).optional(),
  sort: z
    .enum(["createdAt", "priority", "status", "updatedAt"])
    .default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  status: feedbackStatusSchema.optional(),
});

export type FeedbackListQuery = Partial<
  z.infer<typeof feedbackListQuerySchema>
>;

const statusToPrisma = {
  archived: "ARCHIVED",
  "in-development": "IN_DEVELOPMENT",
  "in-review": "TRIAGE",
  new: "RECEIVED",
  published: "PUBLISHED",
  resolved: "RESOLVED",
} as const;

const statusFromPrisma = {
  ANSWERED: "resolved",
  ARCHIVED: "archived",
  CLOSED: "resolved",
  IN_DEVELOPMENT: "in-development",
  PLANNED: "in-development",
  PUBLISHED: "published",
  RECEIVED: "new",
  RESOLVED: "resolved",
  TRIAGE: "in-review",
} as const;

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

const priorityWeight = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
} as const;

async function auditFeedback(params: {
  action: string;
  actorId?: string | null;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  if (!isDatabaseConfigured()) return;

  await prisma.auditLog.create({
    data: {
      action: params.action,
      actorId: params.actorId,
      entityId: params.entityId,
      entityType: "Feedback",
      metadata: params.metadata as Prisma.InputJsonValue,
    },
  });
}

async function resolveApp(input: { appId?: string; appSlug?: string }) {
  if (!input.appId && !input.appSlug) return serviceOk(null);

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
    : serviceError("NOT_FOUND", "Produto do feedback não encontrado.");
}

async function resolveAuthor(user?: Pick<User, "id"> | null) {
  if (user) return serviceOk(user);

  const fallbackUser = await prisma.user.findFirst({
    where: { deletedAt: null },
  });

  return fallbackUser
    ? serviceOk(fallbackUser)
    : serviceError(
        "NOT_FOUND",
        "Nenhum usuário disponível para associar o feedback.",
      );
}

export const feedbackCenterService = {
  async archiveFeedback(id: string, actor?: Pick<User, "id"> | null) {
    if (!isDatabaseConfigured()) {
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para arquivamento real de feedbacks.",
      );
    }

    const feedback = await prisma.feedback.update({
      data: {
        archivedAt: new Date(),
        status: "ARCHIVED",
      },
      include: { app: true, attachments: true, comments: true },
      where: { id },
    });

    await auditFeedback({
      action: "FeedbackArchived",
      actorId: actor?.id,
      entityId: id,
    });

    return serviceOk(feedback);
  },

  async createFeedback(
    input: z.infer<typeof feedbackCreateSchema>,
    actor?: Pick<User, "id"> | null,
  ) {
    if (!isDatabaseConfigured()) {
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para criação real de feedbacks.",
      );
    }

    const app = await resolveApp(input);
    if (!app.ok) return app;

    const author = await resolveAuthor(actor);
    if (!author.ok) return author;

    const feedback = await prisma.feedback.create({
      data: {
        appId: app.data?.id,
        architecture: input.architecture,
        attachments: {
          create: input.attachments,
        },
        authorId: author.data.id,
        category: input.category,
        channel: input.channel ? channelToPrisma[input.channel] : undefined,
        description: input.description,
        diagnostics: input.diagnostics as Prisma.InputJsonValue,
        language: input.language,
        metadata: input.metadata as Prisma.InputJsonValue,
        platform: input.platform ? platformToPrisma[input.platform] : undefined,
        priority: input.priority,
        productVersion: input.productVersion,
        title: input.title,
      },
      include: { app: true, attachments: true, comments: true },
    });

    await auditFeedback({
      action: "FeedbackCreated",
      actorId: author.data.id,
      entityId: feedback.id,
      metadata: {
        category: input.category,
        metadata: input.metadata,
        productVersion: input.productVersion,
        source: "api",
      },
    });

    return serviceOk(feedback);
  },

  async getFeedback(id: string) {
    if (!isDatabaseConfigured()) {
      const feedback = mockFeedbacks.find((item) => item.id === id);
      return feedback
        ? serviceOk(feedback)
        : serviceError("NOT_FOUND", "Feedback não encontrado.");
    }

    const feedback = await prisma.feedback.findFirst({
      include: {
        app: true,
        attachments: true,
        author: {
          select: { email: true, fullName: true, id: true },
        },
        comments: { orderBy: { createdAt: "desc" } },
      },
      where: { deletedAt: null, id },
    });

    return feedback
      ? serviceOk(feedback)
      : serviceError("NOT_FOUND", "Feedback não encontrado.");
  },

  async getHistory(id: string) {
    if (!isDatabaseConfigured()) {
      return serviceOk([
        {
          action: "FeedbackReceived",
          createdAt: new Date().toISOString(),
          entityId: id,
        },
      ]);
    }

    const [comments, audit] = await Promise.all([
      prisma.feedbackComment.findMany({
        orderBy: { createdAt: "desc" },
        where: { feedbackId: id },
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        where: { entityId: id, entityType: "Feedback" },
      }),
    ]);

    return serviceOk({ audit, comments });
  },

  async listFeedbacks(filters: FeedbackListQuery = {}) {
    const sort = filters.sort ?? "createdAt";
    const order = filters.order ?? "desc";

    if (!isDatabaseConfigured()) {
      const search = filters.q?.toLowerCase();
      const data = mockFeedbacks
        .filter((feedback) =>
          search
            ? feedback.title.toLowerCase().includes(search) ||
              feedback.description.toLowerCase().includes(search)
            : true,
        )
        .filter((feedback) =>
          filters.priority ? feedback.priority === filters.priority : true,
        )
        .sort((a, b) => {
          const direction = order === "asc" ? 1 : -1;

          if (sort === "priority") {
            return (
              (priorityWeight[a.priority] - priorityWeight[b.priority]) *
              direction
            );
          }

          return a.createdAt.localeCompare(b.createdAt) * direction;
        });

      return serviceOk({ data, total: data.length });
    }

    const where: Prisma.FeedbackWhereInput = {
      app: filters.product
        ? { OR: [{ id: filters.product }, { slug: filters.product }] }
        : undefined,
      category: filters.category,
      channel: filters.channel ? channelToPrisma[filters.channel] : undefined,
      deletedAt: null,
      platform: filters.platform
        ? platformToPrisma[filters.platform]
        : undefined,
      priority: filters.priority,
      status: filters.status ? statusToPrisma[filters.status] : undefined,
      OR: filters.q
        ? [
            { title: { contains: filters.q, mode: "insensitive" } },
            { description: { contains: filters.q, mode: "insensitive" } },
          ]
        : undefined,
    };

    const [data, total] = await Promise.all([
      prisma.feedback.findMany({
        include: {
          app: true,
          attachments: true,
          author: {
            select: { email: true, fullName: true, id: true },
          },
          comments: { orderBy: { createdAt: "desc" }, take: 3 },
        },
        orderBy: sort === "priority" ? { priority: order } : { [sort]: order },
        where,
      }),
      prisma.feedback.count({ where }),
    ]);

    return serviceOk({
      data: data.map((feedback) => ({
        ...feedback,
        statusLabel: statusFromPrisma[feedback.status],
      })),
      total,
    });
  },

  async updateFeedback(
    id: string,
    input: z.infer<typeof feedbackUpdateSchema>,
    actor?: Pick<User, "id"> | null,
  ) {
    if (!isDatabaseConfigured()) {
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para atualização real de feedbacks.",
      );
    }

    const feedback = await prisma.feedback.update({
      data: {
        category: input.category,
        comments: input.internalNote
          ? {
              create: {
                authorId: actor?.id,
                body: input.internalNote,
                internal: true,
              },
            }
          : undefined,
        priority: input.priority,
        status: input.status ? statusToPrisma[input.status] : undefined,
      },
      include: { app: true, attachments: true, comments: true },
      where: { id },
    });

    await auditFeedback({
      action: "FeedbackUpdated",
      actorId: actor?.id,
      entityId: id,
      metadata: input,
    });

    return serviceOk(feedback);
  },
};

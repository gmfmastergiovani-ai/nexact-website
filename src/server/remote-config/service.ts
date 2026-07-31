import { Prisma, type User } from "@prisma/client";
import { createHash } from "node:crypto";
import type { z } from "zod";

import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { serviceError, serviceOk } from "@/server/services/service-result";

import { isInRollout, matchesTargetingRules } from "./evaluator";
import {
  type EvaluationContext,
  type TargetingRules,
  createFeatureFlagSchema,
  createRemoteConfigurationSchema,
  updateFeatureFlagSchema,
  updateRemoteConfigurationSchema,
} from "./schemas";

type FeatureFlagView = {
  app?: { name: string; slug: string };
  appId: string;
  cacheTtlSeconds: number;
  description: string;
  enabled: boolean;
  id: string;
  key: string;
  kind: string;
  name: string;
  responsibleId: string | null;
  rolloutPercentage: number;
  rules: unknown;
  status: string;
  version: number;
};

type ConfigurationView = {
  app?: { name: string; slug: string };
  appId: string;
  cacheTtlSeconds: number;
  critical: boolean;
  description: string;
  enabled: boolean;
  id: string;
  key: string;
  name: string;
  responsibleId: string | null;
  rules: unknown;
  value: unknown;
  valueType: string;
  version: number;
};

const demoFlags: FeatureFlagView[] = [
  {
    appId: "nexactcad",
    cacheTtlSeconds: 300,
    description: "Habilita a sincronização incremental no NexactCAD.",
    enabled: true,
    id: "demo-cad-incremental-sync",
    key: "sync.incremental",
    kind: "EXPERIMENTAL",
    name: "Sincronização incremental",
    responsibleId: "Platform Core",
    rolloutPercentage: 100,
    rules: { channels: ["preview", "beta", "stable"] },
    status: "ACTIVE",
    version: 1,
  },
] as FeatureFlagView[];

const demoConfigurations: ConfigurationView[] = [
  {
    appId: "nexactcad",
    cacheTtlSeconds: 300,
    critical: false,
    description: "Intervalo padrão de atualização da configuração.",
    enabled: true,
    id: "demo-cad-refresh",
    key: "config.refreshIntervalSeconds",
    name: "Intervalo de atualização",
    responsibleId: "Platform Core",
    rules: {},
    value: 300,
    valueType: "NUMBER",
    version: 1,
  },
] as ConfigurationView[];

const json = (value: unknown) => value as Prisma.InputJsonValue;
const snapshotValue = (value: unknown) =>
  JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;

async function audit(input: {
  action: string;
  actorId?: string;
  featureFlagId?: string;
  remoteConfigurationId?: string;
  previous?: unknown;
  next?: unknown;
}) {
  await prisma.$transaction([
    prisma.configurationChange.create({
      data: {
        action: input.action,
        actorId: input.actorId,
        featureFlagId: input.featureFlagId,
        remoteConfigurationId: input.remoteConfigurationId,
        previousValue:
          input.previous === undefined
            ? undefined
            : snapshotValue(input.previous),
        nextValue:
          input.next === undefined ? undefined : snapshotValue(input.next),
      },
    }),
    prisma.auditLog.create({
      data: {
        action: input.action,
        actorId: input.actorId,
        entityId: input.featureFlagId ?? input.remoteConfigurationId,
        entityType: input.featureFlagId ? "FeatureFlag" : "RemoteConfiguration",
        metadata: json({ versioned: true }),
      },
    }),
  ]);
}

export const remoteConfigService = {
  async listFeatureFlags(
    query: { appId?: string; q?: string; status?: string } = {},
  ) {
    if (!isDatabaseConfigured())
      return serviceOk({ data: demoFlags, total: demoFlags.length });
    const data: FeatureFlagView[] = await prisma.featureFlag.findMany({
      include: { app: { select: { name: true, slug: true } } },
      orderBy: { updatedAt: "desc" },
      where: {
        appId: query.appId,
        deletedAt: null,
        status: query.status as never,
        OR: query.q
          ? [
              { key: { contains: query.q, mode: "insensitive" } },
              { name: { contains: query.q, mode: "insensitive" } },
              { description: { contains: query.q, mode: "insensitive" } },
            ]
          : undefined,
      },
    });
    return serviceOk({ data, total: data.length });
  },

  async createFeatureFlag(
    input: z.infer<typeof createFeatureFlagSchema>,
    actor: Pick<User, "id">,
  ) {
    if (!isDatabaseConfigured())
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para gravar Feature Flags.",
      );
    try {
      const created = await prisma.featureFlag.create({
        data: {
          ...input,
          rules: json(input.rules),
          responsibleId: input.responsibleId ?? actor.id,
        },
      });
      await audit({
        action: "feature_flag.created",
        actorId: actor.id,
        featureFlagId: created.id,
        next: created,
      });
      return serviceOk(created);
    } catch {
      return serviceError("CONFLICT", "Não foi possível criar a Feature Flag.");
    }
  },

  async updateFeatureFlag(
    input: z.infer<typeof updateFeatureFlagSchema>,
    actor: Pick<User, "id">,
  ) {
    if (!isDatabaseConfigured())
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para alterar Feature Flags.",
      );
    const previous = await prisma.featureFlag.findFirst({
      where: { id: input.id, deletedAt: null },
    });
    if (!previous)
      return serviceError("NOT_FOUND", "Feature Flag não encontrada.");
    const { id, rules, ...values } = input;
    const next = await prisma.featureFlag.update({
      data: {
        ...values,
        rules: rules ? json(rules) : undefined,
        version: { increment: 1 },
      },
      where: { id },
    });
    const action =
      input.enabled === undefined
        ? "feature_flag.updated"
        : input.enabled
          ? "feature_flag.activated"
          : "feature_flag.deactivated";
    await audit({
      action,
      actorId: actor.id,
      featureFlagId: id,
      next,
      previous,
    });
    return serviceOk(next);
  },

  async deleteFeatureFlag(id: string, actor: Pick<User, "id">) {
    if (!isDatabaseConfigured())
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para excluir Feature Flags.",
      );
    const previous = await prisma.featureFlag.findFirst({
      where: { id, deletedAt: null },
    });
    if (!previous)
      return serviceError("NOT_FOUND", "Feature Flag não encontrada.");
    const next = await prisma.featureFlag.update({
      data: {
        deletedAt: new Date(),
        enabled: false,
        status: "ARCHIVED",
        version: { increment: 1 },
      },
      where: { id },
    });
    await audit({
      action: "feature_flag.deleted",
      actorId: actor.id,
      featureFlagId: id,
      next,
      previous,
    });
    return serviceOk(next);
  },

  async listConfigurations(query: { appId?: string; q?: string } = {}) {
    if (!isDatabaseConfigured())
      return serviceOk({
        data: demoConfigurations,
        total: demoConfigurations.length,
      });
    const data: ConfigurationView[] = await prisma.remoteConfiguration.findMany(
      {
        include: { app: { select: { name: true, slug: true } } },
        orderBy: { updatedAt: "desc" },
        where: {
          appId: query.appId,
          deletedAt: null,
          OR: query.q
            ? [
                { key: { contains: query.q, mode: "insensitive" } },
                { name: { contains: query.q, mode: "insensitive" } },
              ]
            : undefined,
        },
      },
    );
    return serviceOk({ data, total: data.length });
  },

  async createConfiguration(
    input: z.infer<typeof createRemoteConfigurationSchema>,
    actor: Pick<User, "id">,
  ) {
    if (!isDatabaseConfigured())
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para gravar configurações.",
      );
    try {
      const created = await prisma.remoteConfiguration.create({
        data: {
          ...input,
          rules: json(input.rules),
          value: json(input.value),
          responsibleId: input.responsibleId ?? actor.id,
        },
      });
      await audit({
        action: "remote_configuration.created",
        actorId: actor.id,
        next: created,
        remoteConfigurationId: created.id,
      });
      return serviceOk(created);
    } catch {
      return serviceError(
        "CONFLICT",
        "Não foi possível criar a configuração remota.",
      );
    }
  },

  async updateConfiguration(
    input: z.infer<typeof updateRemoteConfigurationSchema>,
    actor: Pick<User, "id">,
  ) {
    if (!isDatabaseConfigured())
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para alterar configurações.",
      );
    const previous = await prisma.remoteConfiguration.findFirst({
      where: { id: input.id, deletedAt: null },
    });
    if (!previous)
      return serviceError("NOT_FOUND", "Configuração remota não encontrada.");
    const { id, rules, value, ...values } = input;
    const next = await prisma.remoteConfiguration.update({
      data: {
        ...values,
        rules: rules ? json(rules) : undefined,
        value: value === undefined ? undefined : json(value),
        version: { increment: 1 },
      },
      where: { id },
    });
    await audit({
      action: "remote_configuration.updated",
      actorId: actor.id,
      next,
      previous,
      remoteConfigurationId: id,
    });
    return serviceOk(next);
  },

  async deleteConfiguration(id: string, actor: Pick<User, "id">) {
    if (!isDatabaseConfigured())
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para excluir configurações.",
      );
    const previous = await prisma.remoteConfiguration.findFirst({
      where: { id, deletedAt: null },
    });
    if (!previous)
      return serviceError("NOT_FOUND", "Configuração remota não encontrada.");
    const next = await prisma.remoteConfiguration.update({
      data: {
        deletedAt: new Date(),
        enabled: false,
        version: { increment: 1 },
      },
      where: { id },
    });
    await audit({
      action: "remote_configuration.deleted",
      actorId: actor.id,
      next,
      previous,
      remoteConfigurationId: id,
    });
    return serviceOk(next);
  },

  async history(input: {
    featureFlagId?: string;
    remoteConfigurationId?: string;
  }) {
    if (!isDatabaseConfigured()) return serviceOk([]);
    return serviceOk(
      await prisma.configurationChange.findMany({
        orderBy: { createdAt: "desc" },
        take: 200,
        where: input,
      }),
    );
  },

  async resolve(context: EvaluationContext) {
    let flags: FeatureFlagView[] = demoFlags;
    let configurations: ConfigurationView[] = demoConfigurations;
    let effectiveContext = context;
    if (isDatabaseConfigured()) {
      const app = await prisma.app.findFirst({
        select: { id: true },
        where: {
          OR: [{ id: context.product }, { slug: context.product }],
          deletedAt: null,
        },
      });
      if (!app)
        return serviceError(
          "NOT_FOUND",
          "Produto não encontrado no catálogo central.",
        );
      const license = context.userId
        ? await prisma.license.findFirst({
            orderBy: { updatedAt: "desc" },
            select: { type: true },
            where: {
              appId: app.id,
              status: { in: ["ACTIVE", "TRIAL"] },
              userId: context.userId,
            },
          })
        : null;
      effectiveContext = { ...context, licenseType: license?.type };
      [flags, configurations] = await Promise.all([
        prisma.featureFlag.findMany({
          where: {
            appId: app.id,
            deletedAt: null,
            enabled: true,
            status: "ACTIVE",
          },
        }),
        prisma.remoteConfiguration.findMany({
          where: { appId: app.id, deletedAt: null, enabled: true },
        }),
      ]);
    }
    const subject =
      effectiveContext.userId ?? effectiveContext.organizationId ?? "anonymous";
    const resolvedFlags = Object.fromEntries(
      flags.map((flag) => [
        flag.key,
        Boolean(
          flag.enabled &&
          flag.status === "ACTIVE" &&
          matchesTargetingRules(
            flag.rules as TargetingRules,
            effectiveContext,
          ) &&
          isInRollout(flag.key, subject, flag.rolloutPercentage),
        ),
      ]),
    );
    const resolvedConfigurations = Object.fromEntries(
      configurations
        .filter((item) =>
          matchesTargetingRules(item.rules as TargetingRules, effectiveContext),
        )
        .map((item) => [item.key, item.value]),
    );
    const versions = [...flags, ...configurations].map(
      (item) => item.version ?? 1,
    );
    const payload = {
      configurations: resolvedConfigurations,
      flags: resolvedFlags,
      generatedAt: new Date().toISOString(),
      product: context.product,
      ttlSeconds: Math.min(
        3600,
        ...[...flags, ...configurations].map(
          (item) => item.cacheTtlSeconds ?? 300,
        ),
      ),
      version: Math.max(0, ...versions),
    };
    return serviceOk({
      ...payload,
      etag: createHash("sha256").update(JSON.stringify(payload)).digest("hex"),
    });
  },
};

import { Prisma } from "@prisma/client";
import { z } from "zod";

import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { serviceOk } from "@/server/services/service-result";

export const observabilityListQuerySchema = z.object({
  level: z.string().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  q: z.string().min(1).optional(),
  service: z.string().min(1).optional(),
  status: z.string().min(1).optional(),
});

export const recordLogSchema = z.object({
  context: z.string().min(1),
  durationMs: z.number().int().nonnegative().optional(),
  ipAddress: z.string().min(1).optional(),
  level: z.enum(["debug", "info", "warn", "error"]),
  message: z.string().min(1),
  metadata: z.record(z.string(), z.unknown()).optional(),
  requestId: z.string().min(1).optional(),
  service: z.string().min(1),
  source: z.string().min(1).default("platform"),
  userAgent: z.string().min(1).optional(),
});

export const recordMetricSchema = z.object({
  labels: z.record(z.string(), z.unknown()).optional(),
  name: z.string().min(1),
  service: z.string().min(1),
  source: z.string().min(1).default("platform"),
  unit: z.string().min(1),
  value: z.number(),
});

export const createAlertSchema = z.object({
  description: z.string().min(1),
  metadata: z.record(z.string(), z.unknown()).optional(),
  requestId: z.string().min(1).optional(),
  service: z.string().min(1),
  severity: z.enum(["info", "warning", "critical"]),
  source: z.string().min(1).default("platform"),
  threshold: z.record(z.string(), z.unknown()).optional(),
  title: z.string().min(1),
});

const fallbackServices = [
  { latencyMs: 42, name: "NEXACT ID", status: "operational" },
  { latencyMs: 58, name: "Banco Central", status: "operational" },
  { latencyMs: 39, name: "Licenciamento", status: "operational" },
  { latencyMs: 46, name: "Downloads", status: "operational" },
  { latencyMs: 44, name: "IAM/RBAC", status: "operational" },
] as const;

const toJsonInput = (value?: Record<string, unknown>) =>
  value ? (value as Prisma.InputJsonValue) : undefined;

const formatMemory = (bytes: number) =>
  Number((bytes / 1024 / 1024).toFixed(2));

const now = () => new Date().toISOString();

export const observabilityService = {
  async createAlert(input: z.infer<typeof createAlertSchema>) {
    const parsed = createAlertSchema.parse(input);

    if (!isDatabaseConfigured()) {
      return serviceOk({
        ...parsed,
        createdAt: now(),
        id: "alert-fallback",
        mode: "safe-fallback",
        status: "open",
      });
    }

    const alert = await prisma.observabilityAlert.create({
      data: {
        description: parsed.description,
        metadata: toJsonInput(parsed.metadata),
        requestId: parsed.requestId,
        service: parsed.service,
        severity: parsed.severity,
        source: parsed.source,
        threshold: toJsonInput(parsed.threshold),
        title: parsed.title,
      },
    });

    return serviceOk(alert);
  },

  async getDashboard() {
    const memory = process.memoryUsage();
    const baseMetrics = [
      {
        label: "Memória RSS",
        unit: "MB",
        value: formatMemory(memory.rss),
      },
      {
        label: "Heap usado",
        unit: "MB",
        value: formatMemory(memory.heapUsed),
      },
      {
        label: "Uptime",
        unit: "s",
        value: Math.round(process.uptime()),
      },
    ];

    if (!isDatabaseConfigured()) {
      return serviceOk({
        alerts: [],
        database: { configured: false, mode: "safe-fallback" },
        generatedAt: now(),
        health: {
          status: "operational",
          services: fallbackServices,
        },
        logs: [
          {
            createdAt: now(),
            level: "info",
            message: "Observabilidade operando em modo seguro local.",
            service: "platform",
          },
        ],
        metrics: baseMetrics,
        summary: {
          activeSessions: 0,
          criticalAlerts: 0,
          downloads: 0,
          errors24h: 0,
          events24h: 0,
          feedbacks: 0,
        },
      });
    }

    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [
      errors24h,
      events24h,
      activeSessions,
      downloads,
      feedbacks,
      alerts,
      logs,
    ] = await Promise.all([
      prisma.applicationLog.count({
        where: { createdAt: { gte: since24h }, level: "error" },
      }),
      prisma.auditLog.count({ where: { createdAt: { gte: since24h } } }),
      prisma.userSession.count({
        where: { expiresAt: { gt: new Date() }, revokedAt: null },
      }),
      prisma.download.count(),
      prisma.feedback.count({ where: { deletedAt: null } }),
      prisma.observabilityAlert.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        where: { status: { in: ["open", "acknowledged"] } },
      }),
      prisma.applicationLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
    ]);

    return serviceOk({
      alerts,
      database: { configured: true, mode: "live" },
      generatedAt: now(),
      health: {
        status: alerts.some((alert) => alert.severity === "critical")
          ? "attention"
          : "operational",
        services: fallbackServices,
      },
      logs,
      metrics: baseMetrics,
      summary: {
        activeSessions,
        criticalAlerts: alerts.filter((alert) => alert.severity === "critical")
          .length,
        downloads,
        errors24h,
        events24h,
        feedbacks,
      },
    });
  },

  async listAlerts(
    filters: Partial<z.infer<typeof observabilityListQuerySchema>> = {},
  ) {
    const parsed = observabilityListQuerySchema.partial().parse(filters);
    if (!isDatabaseConfigured()) {
      return serviceOk({ data: [], mode: "safe-fallback", total: 0 });
    }

    const alerts = await prisma.observabilityAlert.findMany({
      orderBy: { createdAt: "desc" },
      take: parsed.limit ?? 50,
      where: {
        service: parsed.service,
        status: parsed.status,
        OR: parsed.q
          ? [
              { title: { contains: parsed.q, mode: "insensitive" } },
              { description: { contains: parsed.q, mode: "insensitive" } },
            ]
          : undefined,
      },
    });

    return serviceOk({ data: alerts, total: alerts.length });
  },

  async listAudit(
    filters: Partial<z.infer<typeof observabilityListQuerySchema>> = {},
  ) {
    const parsed = observabilityListQuerySchema.partial().parse(filters);
    if (!isDatabaseConfigured()) {
      return serviceOk({ data: [], mode: "safe-fallback", total: 0 });
    }

    const audit = await prisma.auditLog.findMany({
      include: { actor: { select: { email: true, fullName: true, id: true } } },
      orderBy: { createdAt: "desc" },
      take: parsed.limit ?? 50,
      where: {
        OR: parsed.q
          ? [
              { action: { contains: parsed.q, mode: "insensitive" } },
              { entityType: { contains: parsed.q, mode: "insensitive" } },
              { entityId: { contains: parsed.q, mode: "insensitive" } },
            ]
          : undefined,
      },
    });

    return serviceOk({ data: audit, total: audit.length });
  },

  async listLogs(
    filters: Partial<z.infer<typeof observabilityListQuerySchema>> = {},
  ) {
    const parsed = observabilityListQuerySchema.partial().parse(filters);
    if (!isDatabaseConfigured()) {
      return serviceOk({ data: [], mode: "safe-fallback", total: 0 });
    }

    const logs = await prisma.applicationLog.findMany({
      orderBy: { createdAt: "desc" },
      take: parsed.limit ?? 50,
      where: {
        level: parsed.level,
        service: parsed.service,
        OR: parsed.q
          ? [
              { message: { contains: parsed.q, mode: "insensitive" } },
              { context: { contains: parsed.q, mode: "insensitive" } },
              { requestId: { contains: parsed.q, mode: "insensitive" } },
            ]
          : undefined,
      },
    });

    return serviceOk({ data: logs, total: logs.length });
  },

  async recordAudit(input: {
    action: string;
    actorId?: string | null;
    companyId?: string | null;
    entityId?: string | null;
    entityType: string;
    ipAddress?: string | null;
    metadata?: Record<string, unknown>;
    userAgent?: string | null;
  }) {
    if (!isDatabaseConfigured()) return serviceOk({ mode: "safe-fallback" });

    const audit = await prisma.auditLog.create({
      data: {
        action: input.action,
        actorId: input.actorId,
        companyId: input.companyId,
        entityId: input.entityId,
        entityType: input.entityType,
        ipAddress: input.ipAddress,
        metadata: toJsonInput(input.metadata),
        userAgent: input.userAgent,
      },
    });

    return serviceOk(audit);
  },

  async recordLog(input: z.infer<typeof recordLogSchema>) {
    const parsed = recordLogSchema.parse(input);

    if (!isDatabaseConfigured()) {
      return serviceOk({ ...parsed, createdAt: now(), mode: "safe-fallback" });
    }

    const log = await prisma.applicationLog.create({
      data: {
        context: parsed.context,
        durationMs: parsed.durationMs,
        ipAddress: parsed.ipAddress,
        level: parsed.level,
        message: parsed.message,
        metadata: toJsonInput(parsed.metadata),
        requestId: parsed.requestId,
        service: parsed.service,
        severity: parsed.level,
        source: parsed.source,
        userAgent: parsed.userAgent,
      },
    });

    return serviceOk(log);
  },

  async recordMetric(input: z.infer<typeof recordMetricSchema>) {
    const parsed = recordMetricSchema.parse(input);

    if (!isDatabaseConfigured()) {
      return serviceOk({ ...parsed, createdAt: now(), mode: "safe-fallback" });
    }

    const metric = await prisma.observabilityMetric.create({
      data: {
        labels: toJsonInput(parsed.labels),
        name: parsed.name,
        service: parsed.service,
        source: parsed.source,
        unit: parsed.unit,
        value: parsed.value,
      },
    });

    return serviceOk(metric);
  },
};

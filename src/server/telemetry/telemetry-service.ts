import {
  diagnosticReportSchema,
  sanitizeDiagnosticLogs,
  sanitizeTelemetryMetadata,
  telemetryConsentSchema,
  telemetryEventSchema,
} from "./schemas";
import type {
  DiagnosticReport,
  TelemetryConsentRecord,
  TelemetryDashboard,
  TelemetryEvent,
  TelemetrySeverity,
} from "./types";

import {
  serviceError,
  serviceOk,
  type ServiceResult,
} from "@/server/services/service-result";

const now = () => new Date().toISOString();
const id = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;

const retentionDays = 90;

const consentStore = new Map<string, TelemetryConsentRecord>();
const telemetryEvents: TelemetryEvent[] = [
  {
    appId: "nexactcad",
    createdAt: now(),
    eventType: "startup",
    id: "tel-seed-startup",
    metadata: { source: "seed", scope: "technical" },
    operation: "application-startup",
    performance: { memoryMb: 218, startupMs: 1_240 },
    runtime: {
      appVersion: "1.0.0-preview",
      architecture: "x64",
      channel: "preview",
      osName: "Windows",
      osVersion: "11",
    },
    severity: "info",
    subjectId: "anonymous-seed",
  },
  {
    appId: "nexactcad",
    createdAt: now(),
    eventType: "api",
    id: "tel-seed-api",
    metadata: { endpoint: "/api/v1/licenses/validate", source: "seed" },
    operation: "license-validation",
    performance: { apiMs: 186, durationMs: 186 },
    runtime: {
      appVersion: "1.0.0-preview",
      architecture: "x64",
      channel: "preview",
      osName: "Windows",
      osVersion: "11",
    },
    severity: "info",
    subjectId: "anonymous-seed",
  },
];

const diagnosticReports: DiagnosticReport[] = [];

function getConsentKey(subjectId: string, appId: string) {
  return `${subjectId}:${appId}`;
}

function getConsent(subjectId: string, appId: string) {
  return consentStore.get(getConsentKey(subjectId, appId));
}

function average(values: number[]) {
  if (values.length === 0) return 0;
  return Math.round(
    values.reduce((sum, value) => sum + value, 0) / values.length,
  );
}

function countBy<T extends string>(
  items: T[],
): Array<{ count: number; value: T }> {
  const counts = new Map<T, number>();
  for (const item of items) counts.set(item, (counts.get(item) ?? 0) + 1);
  return [...counts.entries()]
    .map(([value, count]) => ({ count, value }))
    .sort((a, b) => b.count - a.count);
}

function severityRank(severity: TelemetrySeverity) {
  return { critical: 4, error: 3, info: 1, warning: 2 }[severity];
}

export const telemetryService = {
  async getConsentStatus(input: {
    appId: string;
    subjectId: string;
  }): Promise<ServiceResult<TelemetryConsentRecord | null>> {
    return serviceOk(getConsent(input.subjectId, input.appId) ?? null);
  },

  async setConsent(
    input: unknown,
  ): Promise<ServiceResult<TelemetryConsentRecord>> {
    const parsed = telemetryConsentSchema.safeParse(input);
    if (!parsed.success) {
      return serviceError("VALIDATION_ERROR", "Consentimento inválido.", {
        issues: parsed.error.flatten(),
      });
    }

    const existing = getConsent(parsed.data.subjectId, parsed.data.appId);
    const timestamp = now();
    const record: TelemetryConsentRecord = {
      appId: parsed.data.appId,
      channel: parsed.data.channel,
      consentVersion: parsed.data.consentVersion,
      createdAt: existing?.createdAt ?? timestamp,
      id: existing?.id ?? id("consent"),
      reason: parsed.data.reason,
      status: parsed.data.status,
      subjectId: parsed.data.subjectId,
      updatedAt: timestamp,
    };

    consentStore.set(getConsentKey(record.subjectId, record.appId), record);
    return serviceOk(record);
  },

  async recordEvent(input: unknown): Promise<ServiceResult<TelemetryEvent>> {
    const parsed = telemetryEventSchema.safeParse(input);
    if (!parsed.success) {
      return serviceError(
        "VALIDATION_ERROR",
        "Evento de telemetria inválido.",
        {
          issues: parsed.error.flatten(),
        },
      );
    }

    const consent = getConsent(parsed.data.subjectId, parsed.data.appId);
    if (consent?.status !== "accepted") {
      return serviceError(
        "FORBIDDEN",
        "Telemetria exige consentimento explícito do usuário.",
        { consentStatus: consent?.status ?? "missing" },
      );
    }

    const event: TelemetryEvent = {
      ...parsed.data,
      createdAt: now(),
      id: id("tel"),
      metadata: sanitizeTelemetryMetadata(parsed.data.metadata),
    };

    telemetryEvents.unshift(event);
    return serviceOk(event);
  },

  async createDiagnosticReport(
    input: unknown,
  ): Promise<ServiceResult<DiagnosticReport>> {
    const parsed = diagnosticReportSchema.safeParse(input);
    if (!parsed.success) {
      return serviceError(
        "VALIDATION_ERROR",
        "Relatório diagnóstico inválido.",
        {
          issues: parsed.error.flatten(),
        },
      );
    }

    const consent = getConsent(parsed.data.subjectId, parsed.data.appId);
    if (consent?.status !== "accepted") {
      return serviceError(
        "FORBIDDEN",
        "Relatórios técnicos exigem consentimento ativo e pré-visualização.",
        { consentStatus: consent?.status ?? "missing" },
      );
    }

    const report: DiagnosticReport = {
      appId: parsed.data.appId,
      attachments: parsed.data.attachments,
      createdAt: now(),
      id: id("diag"),
      logs: sanitizeDiagnosticLogs(parsed.data.logs),
      metadata: sanitizeTelemetryMetadata(parsed.data.metadata),
      previewRequired: true,
      problemDescription: parsed.data.problemDescription,
      runtime: parsed.data.runtime,
      status: "received",
      subjectId: parsed.data.subjectId,
    };

    diagnosticReports.unshift(report);
    return serviceOk(report);
  },

  async getDashboard(): Promise<ServiceResult<TelemetryDashboard>> {
    const since24h = Date.now() - 24 * 60 * 60 * 1_000;
    const events24h = telemetryEvents.filter(
      (event) => new Date(event.createdAt).getTime() >= since24h,
    );
    const apiTimings = telemetryEvents
      .map((event) => event.performance?.apiMs)
      .filter((value): value is number => typeof value === "number");
    const startupTimings = telemetryEvents
      .map((event) => event.performance?.startupMs)
      .filter((value): value is number => typeof value === "number");
    const operationGroups = countBy(
      telemetryEvents
        .map((event) => event.operation)
        .filter((operation): operation is string => Boolean(operation)),
    ).slice(0, 6);

    const consentRecords = [...consentStore.values()];
    const failures = telemetryEvents.filter(
      (event) => severityRank(event.severity) >= severityRank("error"),
    );

    return serviceOk({
      consent: {
        accepted: consentRecords.filter((item) => item.status === "accepted")
          .length,
        declined: consentRecords.filter((item) => item.status === "declined")
          .length,
        revoked: consentRecords.filter((item) => item.status === "revoked")
          .length,
      },
      failuresByVersion: countBy(
        failures.map((event) => event.runtime.appVersion),
      ).map(({ count, value }) => ({ count, version: value })),
      generatedAt: now(),
      mostAffectedPlatforms: countBy(
        telemetryEvents.map((event) => event.runtime.osName),
      ).map(({ count, value }) => ({ count, os: value })),
      performance: {
        averageApiMs: average(apiTimings),
        averageStartupMs: average(startupTimings),
        slowOperations: operationGroups.map(({ count, value }) => {
          const timings = telemetryEvents
            .filter((event) => event.operation === value)
            .map(
              (event) =>
                event.performance?.durationMs ??
                event.performance?.apiMs ??
                event.performance?.startupMs,
            )
            .filter((metric): metric is number => typeof metric === "number");

          return {
            averageMs: average(timings),
            operation: `${value} (${count})`,
          };
        }),
      },
      privacy: {
        anonymization:
          "Identificadores são pseudônimos e metadados sensíveis são descartados.",
        dataMinimization:
          "Somente versão, ambiente, desempenho, falhas e diagnóstico técnico.",
        optInRequired: true,
        retentionDays,
      },
      recentReports: diagnosticReports.slice(0, 8),
      summary: {
        criticalEvents: telemetryEvents.filter(
          (event) => event.severity === "critical",
        ).length,
        diagnosticReports: diagnosticReports.length,
        events24h: events24h.length,
        optedInSubjects: new Set(
          consentRecords
            .filter((item) => item.status === "accepted")
            .map((item) => item.subjectId),
        ).size,
        totalEvents: telemetryEvents.length,
      },
    });
  },

  __resetForTests() {
    consentStore.clear();
    telemetryEvents.splice(2);
    diagnosticReports.splice(0);
  },
};

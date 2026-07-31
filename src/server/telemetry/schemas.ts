import { z } from "zod";

export const telemetryConsentStatusSchema = z.enum([
  "accepted",
  "declined",
  "revoked",
]);

export const telemetryChannelSchema = z.enum([
  "development",
  "preview",
  "beta",
  "stable",
]);

export const telemetryEventTypeSchema = z.enum([
  "startup",
  "file-open",
  "operation",
  "api",
  "error",
  "exception",
  "crash",
]);

export const telemetrySeveritySchema = z.enum([
  "info",
  "warning",
  "error",
  "critical",
]);

export const telemetryRuntimeSchema = z.object({
  appVersion: z.string().min(1),
  architecture: z.string().min(1),
  channel: telemetryChannelSchema,
  locale: z.string().min(2).optional(),
  osName: z.string().min(1),
  osVersion: z.string().min(1).optional(),
});

export const telemetryPerformanceSchema = z
  .object({
    apiMs: z.number().nonnegative().optional(),
    cpuPercent: z.number().min(0).max(100).optional(),
    durationMs: z.number().nonnegative().optional(),
    memoryMb: z.number().nonnegative().optional(),
    startupMs: z.number().nonnegative().optional(),
  })
  .optional();

export const telemetryConsentSchema = z.object({
  appId: z.string().min(1),
  channel: telemetryChannelSchema.optional(),
  consentVersion: z.string().min(1).default("1.0.0"),
  reason: z.string().max(280).optional(),
  status: telemetryConsentStatusSchema,
  subjectId: z.string().min(8),
});

export const telemetryEventSchema = z.object({
  appId: z.string().min(1),
  deviceId: z.string().min(1).optional(),
  eventType: telemetryEventTypeSchema,
  metadata: z.record(z.string(), z.unknown()).default({}),
  operation: z.string().min(1).max(120).optional(),
  performance: telemetryPerformanceSchema,
  runtime: telemetryRuntimeSchema,
  severity: telemetrySeveritySchema.default("info"),
  subjectId: z.string().min(8),
});

export const diagnosticReportAttachmentSchema = z.object({
  filename: z.string().min(1).max(160),
  mimeType: z.string().min(1).max(120),
  sizeBytes: z.number().int().nonnegative(),
  type: z.enum(["log", "screenshot", "diagnostic", "other"]).default("other"),
});

export const diagnosticReportSchema = z.object({
  appId: z.string().min(1),
  attachments: z.array(diagnosticReportAttachmentSchema).max(8).default([]),
  logs: z.array(z.string().max(2_000)).max(50).default([]),
  metadata: z.record(z.string(), z.unknown()).default({}),
  previewAccepted: z.literal(true),
  problemDescription: z.string().min(12).max(2_000),
  runtime: telemetryRuntimeSchema,
  subjectId: z.string().min(8),
});

const forbiddenMetadataKeys = [
  "address",
  "cpf",
  "creditCard",
  "document",
  "drawing",
  "email",
  "entities",
  "fileContent",
  "fullName",
  "name",
  "password",
  "personalData",
  "phone",
  "secret",
  "token",
] as const;

const forbiddenLogPatterns = [
  /\b[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}\b/g,
  /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g,
  /\b(?:token|secret|password|senha|cpf)\b\s*[:=]\s*\S+/gi,
] as const;

export function sanitizeTelemetryMetadata(input: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(input)
      .filter(([key]) => {
        const normalized = key.toLowerCase();
        return !forbiddenMetadataKeys.some((forbidden) =>
          normalized.includes(forbidden.toLowerCase()),
        );
      })
      .map(([key, value]) => [
        key,
        typeof value === "string" ? value.slice(0, 500) : value,
      ]),
  );
}

export function sanitizeDiagnosticLogs(logs: string[]) {
  return logs.map((line) =>
    forbiddenLogPatterns.reduce(
      (sanitized, pattern) => sanitized.replace(pattern, "[redacted]"),
      line,
    ),
  );
}

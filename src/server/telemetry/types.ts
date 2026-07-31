export type TelemetryConsentStatus = "accepted" | "declined" | "revoked";

export type TelemetryChannel = "development" | "preview" | "beta" | "stable";

export type TelemetryEventType =
  | "startup"
  | "file-open"
  | "operation"
  | "api"
  | "error"
  | "exception"
  | "crash";

export type TelemetrySeverity = "info" | "warning" | "error" | "critical";

export type TelemetryConsentRecord = {
  appId: string;
  channel?: TelemetryChannel;
  consentVersion: string;
  createdAt: string;
  id: string;
  reason?: string;
  status: TelemetryConsentStatus;
  subjectId: string;
  updatedAt: string;
};

export type TelemetryRuntime = {
  appVersion: string;
  architecture: string;
  channel: TelemetryChannel;
  locale?: string;
  osName: string;
  osVersion?: string;
};

export type TelemetryPerformance = {
  apiMs?: number;
  cpuPercent?: number;
  durationMs?: number;
  memoryMb?: number;
  startupMs?: number;
};

export type TelemetryEvent = {
  appId: string;
  createdAt: string;
  deviceId?: string;
  eventType: TelemetryEventType;
  id: string;
  metadata: Record<string, unknown>;
  operation?: string;
  performance?: TelemetryPerformance;
  runtime: TelemetryRuntime;
  severity: TelemetrySeverity;
  subjectId: string;
};

export type DiagnosticReport = {
  appId: string;
  attachments: DiagnosticReportAttachment[];
  createdAt: string;
  id: string;
  logs: string[];
  metadata: Record<string, unknown>;
  previewRequired: true;
  problemDescription: string;
  runtime: TelemetryRuntime;
  status: "received" | "under-review" | "resolved" | "archived";
  subjectId: string;
};

export type DiagnosticReportAttachment = {
  filename: string;
  mimeType: string;
  sizeBytes: number;
  type: "log" | "screenshot" | "diagnostic" | "other";
};

export type TelemetryDashboard = {
  consent: {
    accepted: number;
    declined: number;
    revoked: number;
  };
  failuresByVersion: Array<{
    count: number;
    version: string;
  }>;
  generatedAt: string;
  mostAffectedPlatforms: Array<{
    count: number;
    os: string;
  }>;
  performance: {
    averageApiMs: number;
    averageStartupMs: number;
    slowOperations: Array<{
      averageMs: number;
      operation: string;
    }>;
  };
  privacy: {
    anonymization: string;
    dataMinimization: string;
    optInRequired: true;
    retentionDays: number;
  };
  recentReports: DiagnosticReport[];
  summary: {
    criticalEvents: number;
    diagnosticReports: number;
    events24h: number;
    optedInSubjects: number;
    totalEvents: number;
  };
};

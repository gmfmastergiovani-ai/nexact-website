export type PlatformLogLevel = "debug" | "info" | "warn" | "error";

export type PlatformLogContext =
  | "institutional"
  | "platform"
  | "backend"
  | "api"
  | "service"
  | "admin"
  | "identity"
  | "licensing"
  | "devices"
  | "downloads"
  | "updates"
  | "feedback"
  | "shared";

export type PlatformLogEntry = {
  context: PlatformLogContext;
  level: PlatformLogLevel;
  message: string;
  metadata?: Record<string, unknown>;
  timestamp: string;
};

export const createPlatformLog = (
  level: PlatformLogLevel,
  context: PlatformLogContext,
  message: string,
  metadata?: Record<string, unknown>,
): PlatformLogEntry => ({
  context,
  level,
  message,
  metadata,
  timestamp: new Date().toISOString(),
});

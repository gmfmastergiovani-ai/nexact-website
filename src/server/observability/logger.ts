import type { ApplicationLog, LogLevel } from "@/server/domain";

export const createLog = (
  level: LogLevel,
  context: string,
  message: string,
  metadata?: Record<string, unknown>,
): ApplicationLog => ({
  context,
  level,
  message,
  metadata,
  timestamp: new Date().toISOString(),
});

export const logger = {
  debug: (
    context: string,
    message: string,
    metadata?: Record<string, unknown>,
  ) => createLog("debug", context, message, metadata),
  error: (
    context: string,
    message: string,
    metadata?: Record<string, unknown>,
  ) => createLog("error", context, message, metadata),
  info: (
    context: string,
    message: string,
    metadata?: Record<string, unknown>,
  ) => createLog("info", context, message, metadata),
  warn: (
    context: string,
    message: string,
    metadata?: Record<string, unknown>,
  ) => createLog("warn", context, message, metadata),
};

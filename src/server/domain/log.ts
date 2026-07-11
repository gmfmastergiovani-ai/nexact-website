import type { ISODateString } from "./common";

export type LogLevel = "debug" | "info" | "warn" | "error";

export type ApplicationLog = {
  context: string;
  level: LogLevel;
  message: string;
  metadata?: Record<string, unknown>;
  timestamp: ISODateString;
};

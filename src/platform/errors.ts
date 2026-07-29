export type PlatformErrorSeverity = "info" | "warning" | "error" | "critical";

export type PlatformErrorCode =
  | "CONFIGURATION_ERROR"
  | "VALIDATION_ERROR"
  | "AUTHENTICATION_REQUIRED"
  | "ACCESS_DENIED"
  | "RESOURCE_NOT_FOUND"
  | "RATE_LIMITED"
  | "EXTERNAL_SERVICE_UNAVAILABLE"
  | "INTERNAL_PLATFORM_ERROR";

export type PlatformError = {
  code: PlatformErrorCode;
  context: string;
  details?: Record<string, unknown>;
  message: string;
  severity: PlatformErrorSeverity;
};

export const createPlatformError = (
  code: PlatformErrorCode,
  message: string,
  context: string,
  severity: PlatformErrorSeverity = "error",
  details?: Record<string, unknown>,
): PlatformError => ({
  code,
  context,
  details,
  message,
  severity,
});

export const isPlatformError = (value: unknown): value is PlatformError => {
  if (!value || typeof value !== "object") return false;

  return (
    "code" in value &&
    "context" in value &&
    "message" in value &&
    "severity" in value
  );
};

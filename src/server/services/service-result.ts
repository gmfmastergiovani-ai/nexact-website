import type { DomainError } from "@/server/domain";

export type ServiceResult<T> =
  { data: T; ok: true } | { error: DomainError; ok: false };

export const serviceOk = <T>(data: T): ServiceResult<T> => ({ data, ok: true });

export const serviceError = (
  code: DomainError["code"],
  message: string,
  details?: Record<string, unknown>,
): ServiceResult<never> => ({
  error: { code, details, message },
  ok: false,
});

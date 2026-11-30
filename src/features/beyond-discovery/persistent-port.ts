import type { ProgressRepository } from "./authority.server";
export interface TransactionalProgressRepository {
  transact<T>(
    key: string,
    expeditionId: string,
    idempotencyKey: string | undefined,
    work: (unit: ProgressRepository) => T,
  ): Promise<T>;
}
export class ProgressRepositoryError extends Error {
  constructor(
    public readonly code:
      | "repository_unavailable"
      | "schema_incompatible"
      | "receipt_invalid"
      | "session_expired"
      | "revision_conflict",
  ) {
    super(code);
  }
}

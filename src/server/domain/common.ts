export type EntityId = string;
export type ISODateString = string;

export type EntityStatus =
  "active" | "inactive" | "pending" | "suspended" | "archived";

export type AuditMetadata = {
  createdAt: ISODateString;
  createdBy?: EntityId | null;
  updatedAt: ISODateString;
  updatedBy?: EntityId | null;
};

export type DomainEntity = AuditMetadata & {
  id: EntityId;
  status: EntityStatus;
};

export type PaginationParams = {
  cursor?: string;
  limit?: number;
};

export type PaginatedResult<T> = {
  cursor: string | null;
  data: readonly T[];
  total?: number;
};

export type DomainErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

export type DomainError = {
  code: DomainErrorCode;
  message: string;
  details?: Record<string, unknown>;
};

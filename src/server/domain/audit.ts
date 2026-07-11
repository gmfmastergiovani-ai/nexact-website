import type { DomainEntity, EntityId } from "./common";

export type AuditAction =
  | "create"
  | "read"
  | "update"
  | "delete"
  | "login"
  | "logout"
  | "download"
  | "approve"
  | "reject";

export type AuditLog = DomainEntity & {
  action: AuditAction;
  actorId?: EntityId | null;
  entityId?: EntityId | null;
  entityType: string;
  ipAddress?: string | null;
  metadata: Record<string, unknown>;
};

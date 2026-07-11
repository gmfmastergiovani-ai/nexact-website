import type { DomainEntity, EntityId, ISODateString } from "./common";

export type LicenseStatus =
  "active" | "trial" | "expired" | "revoked" | "pending";

export type License = DomainEntity & {
  appId: EntityId;
  companyId: EntityId;
  deviceLimit: number | null;
  expiresAt?: ISODateString | null;
  planId: EntityId;
  seats: number;
  licenseStatus: LicenseStatus;
  userId?: EntityId | null;
};

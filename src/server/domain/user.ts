import type { DomainEntity, EntityId, ISODateString } from "./common";

export type UserRole = "owner" | "admin" | "member" | "viewer" | "support";

export type User = DomainEntity & {
  companyId: EntityId;
  email: string;
  emailVerifiedAt?: ISODateString | null;
  fullName: string;
  lastLoginAt?: ISODateString | null;
  roles: readonly UserRole[];
  twoFactorEnabled: boolean;
};

export type UserProfile = {
  avatarAssetId?: string | null;
  bio?: string | null;
  locale: "pt-BR" | "en-US" | "es";
  timezone: string;
  userId: EntityId;
};

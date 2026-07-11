import type { EntityId, ISODateString } from "./common";

export type AuthProvider =
  "credentials" | "google" | "microsoft" | "github" | "apple" | "magic-link";

export type AuthSession = {
  expiresAt: ISODateString;
  id: EntityId;
  ipAddress?: string | null;
  issuedAt: ISODateString;
  refreshTokenId?: EntityId | null;
  userAgent?: string | null;
  userId: EntityId;
};

export type AuthTokenPair = {
  accessToken: string;
  expiresInSeconds: number;
  refreshToken: string;
  tokenType: "Bearer";
};

export type Permission =
  | "apps:read"
  | "apps:write"
  | "licenses:read"
  | "licenses:write"
  | "feedback:read"
  | "feedback:write"
  | "admin:read"
  | "admin:write";

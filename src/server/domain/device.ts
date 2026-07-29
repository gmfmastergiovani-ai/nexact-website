import type { SupportedPlatform } from "./app";
import type { DomainEntity, EntityId, ISODateString } from "./common";

export type DeviceTrustLevel = "unknown" | "trusted" | "blocked";

export type DeviceActivationStatus =
  "pending" | "active" | "revoked" | "expired";

export type Device = DomainEntity & {
  activatedAt?: ISODateString | null;
  activationStatus: DeviceActivationStatus;
  appId?: EntityId | null;
  companyId?: EntityId | null;
  deviceName: string;
  fingerprintHash?: string | null;
  lastSeenAt?: ISODateString | null;
  licenseId?: EntityId | null;
  metadata?: Record<string, unknown>;
  platform: SupportedPlatform;
  productSlug?: string | null;
  trustLevel: DeviceTrustLevel;
  userId?: EntityId | null;
};

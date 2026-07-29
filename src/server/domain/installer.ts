import type { SupportedPlatform } from "./app";
import type { DomainEntity, EntityId, ISODateString } from "./common";

export type InstallerChannel = "stable" | "beta" | "preview" | "internal";

export type InstallerStatus =
  "draft" | "in-review" | "published" | "blocked" | "archived";

export type InstallerPackage = DomainEntity & {
  appId: EntityId;
  channel: InstallerChannel;
  checksum?: string | null;
  downloadAssetId?: string | null;
  expiresAt?: ISODateString | null;
  fileName: string;
  minimumSupportedVersion?: string | null;
  platform: SupportedPlatform;
  publishedAt?: ISODateString | null;
  releaseId?: EntityId | null;
  requiresLicense: boolean;
  signedUrlAvailable: boolean;
  sizeInBytes?: number | null;
  statusLabel: InstallerStatus;
  version: string;
};

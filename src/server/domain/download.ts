import type { DomainEntity, EntityId } from "./common";
import type { SupportedPlatform } from "./app";

export type DownloadStatus =
  "available" | "prepared" | "blocked" | "coming-soon";

export type Download = DomainEntity & {
  appId: EntityId;
  checksum?: string | null;
  fileAssetId?: string | null;
  platform: SupportedPlatform;
  releaseNotes?: string | null;
  statusLabel: DownloadStatus;
  version: string;
};

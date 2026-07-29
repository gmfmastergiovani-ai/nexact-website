import type { InstallerChannel } from "./installer";
import type { DomainEntity, EntityId, ISODateString } from "./common";

export type ReleaseStatus =
  "draft" | "in-review" | "published" | "paused" | "archived";

export type RolloutStrategy = "manual" | "progressive" | "forced";

export type ProductRelease = DomainEntity & {
  appId: EntityId;
  breakingChange: boolean;
  channel: InstallerChannel;
  changelog: readonly string[];
  minimumClientVersion?: string | null;
  publishedAt?: ISODateString | null;
  releaseNotes?: string | null;
  rolloutPercentage: number;
  rolloutStrategy: RolloutStrategy;
  statusLabel: ReleaseStatus;
  version: string;
};

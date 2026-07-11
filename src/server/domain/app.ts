import type { DomainEntity } from "./common";

export type AppCategory =
  | "checklist"
  | "productivity"
  | "agenda"
  | "management"
  | "engineering"
  | "construction"
  | "inspections"
  | "sanitation"
  | "infrastructure"
  | "ai"
  | "utilities"
  | "in-development";

export type AppAvailability =
  "available" | "beta" | "coming-soon" | "deprecated";

export type SupportedPlatform =
  "android" | "ios" | "web" | "windows" | "macos" | "linux";

export type NexactApp = DomainEntity & {
  availability: AppAvailability;
  category: AppCategory;
  description: string;
  iconAssetId?: string | null;
  name: string;
  shortName: string;
  slug: string;
  supportedPlatforms: readonly SupportedPlatform[];
  tags: readonly string[];
  version: string;
};

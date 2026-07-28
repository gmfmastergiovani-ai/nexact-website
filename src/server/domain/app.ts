import type { DomainEntity } from "./common";

export type AppCategory =
  | "agenda"
  | "routine"
  | "checklist"
  | "inventory"
  | "construction"
  | "finance"
  | "management"
  | "engineering"
  | "inspections"
  | "sanitation"
  | "infrastructure"
  | "ai"
  | "utilities"
  | "in-development";

export type AppAvailability =
  "available" | "beta" | "coming-soon" | "preview" | "planned";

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

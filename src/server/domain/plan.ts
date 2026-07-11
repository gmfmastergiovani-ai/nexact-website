import type { DomainEntity } from "./common";

export type PlanTier = "free" | "premium" | "enterprise";

export type Plan = DomainEntity & {
  appLimit: number | null;
  description: string;
  features: readonly string[];
  name: string;
  priceCents: number | null;
  tier: PlanTier;
};

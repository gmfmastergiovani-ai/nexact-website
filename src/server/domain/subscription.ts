import type { DomainEntity, EntityId, ISODateString } from "./common";

export type SubscriptionStatus =
  "trialing" | "active" | "past-due" | "canceled" | "paused";

export type Subscription = DomainEntity & {
  companyId: EntityId;
  currentPeriodEndsAt?: ISODateString | null;
  externalProvider?: "stripe" | "pagarme" | "manual" | null;
  externalSubscriptionId?: string | null;
  planId: EntityId;
  subscriptionStatus: SubscriptionStatus;
};

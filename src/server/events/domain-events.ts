import type { EntityId, ISODateString } from "@/server/domain";

export type DomainEventName =
  | "UserCreated"
  | "LicenseActivated"
  | "FeedbackCreated"
  | "AppDownloaded"
  | "SubscriptionRenewed";

export type DomainEvent<
  TPayload extends Record<string, unknown> = Record<string, unknown>,
> = {
  aggregateId: EntityId;
  id: string;
  name: DomainEventName;
  occurredAt: ISODateString;
  payload: TPayload;
  version: 1;
};

export const createDomainEvent = <TPayload extends Record<string, unknown>>(
  name: DomainEventName,
  aggregateId: EntityId,
  payload: TPayload,
): DomainEvent<TPayload> => ({
  aggregateId,
  id: `${name}-${aggregateId}-${Date.now()}`,
  name,
  occurredAt: new Date().toISOString(),
  payload,
  version: 1,
});

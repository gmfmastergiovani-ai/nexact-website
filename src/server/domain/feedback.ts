import type { DomainEntity, EntityId } from "./common";

export type FeedbackStatus =
  "received" | "triage" | "planned" | "answered" | "closed";
export type FeedbackPriority = "low" | "medium" | "high" | "critical";

export type Feedback = DomainEntity & {
  appId?: EntityId | null;
  attachments: readonly string[];
  authorId: EntityId;
  description: string;
  priority: FeedbackPriority;
  statusLabel: FeedbackStatus;
  title: string;
};

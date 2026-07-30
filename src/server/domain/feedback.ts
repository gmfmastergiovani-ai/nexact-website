import type { DomainEntity, EntityId } from "./common";

export type FeedbackStatus =
  | "new"
  | "in-review"
  | "in-development"
  | "resolved"
  | "published"
  | "archived"
  | "received"
  | "triage"
  | "planned"
  | "answered"
  | "closed";
export type FeedbackPriority = "low" | "medium" | "high" | "critical";
export type FeedbackCategory =
  | "bug"
  | "suggestion"
  | "question"
  | "praise"
  | "performance"
  | "interface"
  | "licensing"
  | "update"
  | "other";

export type Feedback = DomainEntity & {
  architecture?: string | null;
  appId?: EntityId | null;
  attachments: readonly string[];
  authorId: EntityId;
  category?: FeedbackCategory;
  channel?: "stable" | "beta" | "preview" | "development" | null;
  description: string;
  language?: string;
  platform?: "android" | "ios" | "linux" | "macos" | "web" | "windows" | null;
  priority: FeedbackPriority;
  productVersion?: string | null;
  statusLabel: FeedbackStatus;
  title: string;
};

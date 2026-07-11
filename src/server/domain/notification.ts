import type { DomainEntity, EntityId, ISODateString } from "./common";

export type NotificationCategory =
  "system" | "updates" | "apps" | "feedback" | "account";

export type Notification = DomainEntity & {
  category: NotificationCategory;
  message: string;
  readAt?: ISODateString | null;
  title: string;
  userId: EntityId;
};

export type NexactProductKey = "nexact-platform" | "nexactcad" | string;

export type PlatformActorType =
  "anonymous" | "user" | "admin" | "service" | "system";

export type PlatformActor = {
  id?: string | null;
  productKey?: NexactProductKey | null;
  type: PlatformActorType;
};

export type PlatformResult<T> =
  | { data: T; ok: true }
  | { error: import("./errors").PlatformError; ok: false };

export type PlatformDateRange = {
  from?: string | null;
  to?: string | null;
};

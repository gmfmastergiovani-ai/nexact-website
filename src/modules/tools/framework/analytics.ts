export const nxtAnalyticsPolicy = {
  collectionEnabled: false,
  consentRequired: true,
  retentionDays: 0,
  forbiddenPayloadFields: [
    "input",
    "output",
    "value",
    "coordinate",
    "file",
    "fileName",
    "result",
    "raw",
  ],
} as const;

export type NxtAnalyticsEventName =
  | "nxt.catalog_viewed"
  | "nxt.search_used"
  | "nxt.tool_viewed"
  | "nxt.tool_action_requested";

export type NxtAnalyticsEvent = {
  category?: string;
  durationBucket?: "under-100ms" | "100ms-1s" | "over-1s";
  errorClass?: string;
  event: NxtAnalyticsEventName;
  toolId?: string;
};

export function isSafeNxtAnalyticsEvent(
  event: Record<string, unknown>,
): boolean {
  const forbidden = new Set<string>(nxtAnalyticsPolicy.forbiddenPayloadFields);
  return Object.keys(event).every((key) => !forbidden.has(key));
}

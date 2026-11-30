export const eventTypes = [
  "3D_OPENED",
  "3D_CLOSED",
  "3D_HOTSPOT_OPENED",
  "PLAYTEST_STARTED",
  "STAGE_ENTERED",
  "CHECKPOINT_VIEWED",
  "CHECKPOINT_ATTEMPTED",
  "HINT_1_REVEALED",
  "HINT_2_REVEALED",
  "HINT_3_REVEALED",
  "CHECKPOINT_COMPLETED",
  "MILESTONE_CONFIRMED",
  "ARCHIVE_ENTRY_OPENED",
  "PLAYTEST_COMPLETED",
  "PLAYTEST_ABANDONED",
] as const;
export type EventType = (typeof eventTypes)[number];
export type Observation = {
  type: EventType;
  checkpointId?: string;
  stageId?: string;
  entryId?: string;
  sceneId?: string;
  hotspotId?: string;
  milestoneId?: string;
  accepted?: boolean;
  attemptNumber?: number;
};
export const interventions = [
  "NO_INTERVENTION",
  "LIGHT_CLARIFICATION",
  "DIRECT_ASSISTANCE",
] as const;
export const gateStates = [
  "NOT_TESTED",
  "PASS",
  "PASS_WITH_OBSERVATION",
  "FAIL",
] as const;
export type ReviewInput = {
  moderatorIntervention: (typeof interventions)[number];
  notes?: string;
};
export type PlaytestStatus = {
  enabled: boolean;
  state?: "ACTIVE" | "COMPLETED" | "ABANDONED";
  label?: string;
  message?: string;
};

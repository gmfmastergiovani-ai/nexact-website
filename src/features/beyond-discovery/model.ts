export type ContentState =
  "LOCKED" | "AVAILABLE" | "IN_PROGRESS" | "COMPLETED" | "REVEALED";
export type Rule = { checkpoints?: string[]; milestones?: string[] };
export type Stage = {
  id: string;
  label: string;
  unlockRule: Rule;
  completeRule: Rule;
};
export type Checkpoint = {
  answerPolicyVersion: number;
  acceptedAnswerPolicyVersions?: number[];
  id: string;
  title: string;
  prompt: string;
  label: string;
  physicalReference: string;
  stage: string;
  unlockRule: Rule;
};
export type ArchiveEntry = {
  expeditionId: string;
  entryId: string;
  type: "physical" | "note" | "photograph";
  title: string;
  content: string;
  stage: string;
  unlockRule: Rule;
  spoilerLevel: number;
  physicalReference?: string;
  mediaAvailability: "none" | "planned" | "available";
};
export type MediaEntry = {
  expeditionId: string;
  entryId: string;
  type: "audio" | "video" | "image" | "experience3d";
  title: string;
  stage: string;
  unlockRule: Rule;
  spoilerLevel: number;
  availability: "planned" | "available";
  source?: string;
  experience3d?: {
    sceneId: string;
    hotspots: { id: string; unlockRule: Rule; spoilerLevel: number }[];
    desktopEnabled: boolean;
    mobileEnabled: boolean;
    vrEnabled: boolean;
  };
};
export type Milestone = {
  id: string;
  label: string;
  description: string;
  unlockRule: Rule;
  stage: string;
};
export type Expedition = {
  id: string;
  schemaVersion: 2;
  title: string;
  subtitle: string;
  series: { id: string; title: string };
  status: "DEVELOPMENT / P0";
  estimatedDuration: string;
  playerCount: string;
  documents: { first: number; last: number };
  envelopes: { id: string; first: number; last: number }[];
  stages: Stage[];
  checkpoints: Checkpoint[];
  milestones: Milestone[];
  archiveEntries: ArchiveEntry[];
  mediaEntries: MediaEntry[];
  completion: Rule;
};

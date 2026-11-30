export type CheckpointState =
  "idle" | "validating" | "incorrect" | "correct" | "unlocked";
export type MediaType = "audio" | "video" | "image" | "document" | "future";
export type Expedition = {
  id: string;
  series: { id: string; title: string };
  title: string;
  subtitle: string;
  status: "DEVELOPMENT / P0" | "READY";
  estimatedDuration: string;
  playerCount: string;
  stages: {
    id: string;
    label: string;
    availableAfter?: string;
    completeAfter?: string;
  }[];
  checkpoints: { id: string; title: string; prompt: string; success: string }[];
  media: {
    id: string;
    expedition: string;
    type: MediaType;
    title: string;
    description: string;
    source: string | null;
    transcript?: string;
    unlockCondition: string;
  }[];
  unlockables: {
    id: string;
    title: string;
    unlockAfter: string;
    content: string;
  }[];
  endings: {
    id: string;
    title: string;
    unlockAfter: string;
    content: string;
  }[];
};

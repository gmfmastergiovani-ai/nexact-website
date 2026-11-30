import type { ArchiveEntry, Rule } from "./model";
export type ArchiveCategory = "FIELD RECORDS" | "MEDIA" | "MAPS" | "EPIGRAPHY";
export type ArchiveMedia =
  | {
      mediaType: "IMAGE" | "PANORAMA" | "DOCUMENT_FRAGMENT";
      asset: string;
      caption: string;
      credits: string;
      width: number;
      height: number;
    }
  | {
      mediaType: "AUDIO";
      asset: string;
      caption: string;
      credits: string;
      transcript: string;
    }
  | {
      mediaType: "VIDEO";
      asset: string;
      caption: string;
      credits: string;
      transcript: string;
      captions: string;
    }
  | {
      mediaType: "EXPERIENCE_3D";
      sceneId: string;
      desktopEnabled: boolean;
      mobileEnabled: boolean;
      vrEnabled: boolean;
      hotspots: { id: string; unlockRule: Rule; spoilerLevel: number }[];
    };
export type FieldRecord = ArchiveEntry & {
  category: ArchiveCategory;
  source: string;
  author: string;
  date: string;
  relatedEntries: string[];
  media?: ArchiveMedia;
};
export type AvailableRecord = Omit<
  FieldRecord,
  "unlockRule" | "spoilerLevel" | "relatedEntries"
> & {
  state: "AVAILABLE";
  relatedEntries: { entryId: string; title: string }[];
};
export type RecordSlot = AvailableRecord | { entryId: string; state: "LOCKED" };
export type FieldArchiveSnapshot = {
  epoch: string;
  revision: number;
  completed: boolean;
  entries: RecordSlot[];
  timeline: { id: string; title: string; available: boolean }[];
};

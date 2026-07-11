import type { DomainEntity, EntityId } from "./common";

export type DocumentationType =
  "faq" | "guide" | "tutorial" | "video" | "reference";

export type DocumentationEntry = DomainEntity & {
  appId?: EntityId | null;
  contentSource?: string | null;
  excerpt: string;
  locale: "pt-BR" | "en-US" | "es";
  slug: string;
  title: string;
  type: DocumentationType;
};

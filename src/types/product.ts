import type { LandingIconName } from "@/data/landing";

export const productCategories = [
  "Checklist",
  "Produtividade",
  "Agenda",
  "Gestão",
  "Engenharia",
  "Construção Civil",
  "Inspeções",
  "Saneamento",
  "Infraestrutura",
  "Inteligência Artificial",
  "Utilidades",
  "Em desenvolvimento",
] as const;

export const productStatuses = [
  "Disponível",
  "Beta",
  "Em breve",
  "Descontinuado",
] as const;

export const supportedSystems = [
  "Android",
  "iOS",
  "Web",
  "Windows",
  "macOS",
  "Linux",
] as const;

export type ProductCategory = (typeof productCategories)[number];
export type ProductStatus = (typeof productStatuses)[number];
export type SupportedSystem = (typeof supportedSystems)[number];
export type ProductSort = "recent" | "popular" | "name" | "category";

export type ProductPlan = {
  description: string;
  features: readonly string[];
  highlighted?: boolean;
  name: "Gratuito" | "Premium" | "Empresarial";
  priceLabel: string;
};

export type ProductUpdate = {
  date: string;
  description: string;
  title: string;
  version: string;
};

export type ProductFaq = {
  answer: string;
  question: string;
};

export type ProductScreenshot = {
  alt: string;
  caption: string;
};

export type ProductDownload = {
  available: boolean;
  label: SupportedSystem;
  note: string;
};

export type Product = {
  benefits: readonly string[];
  category: ProductCategory;
  coverImage: string;
  downloads: readonly ProductDownload[];
  faq: readonly ProductFaq[];
  featured: boolean;
  features: readonly string[];
  gallery: readonly ProductScreenshot[];
  id: string;
  icon: LandingIconName;
  lastUpdated: string;
  longDescription: string;
  name: string;
  order: number;
  plans: readonly ProductPlan[];
  popularity: number;
  relatedSlugs: readonly string[];
  shortDescription: string;
  shortName: string;
  slug: string;
  status: ProductStatus;
  supportedSystems: readonly SupportedSystem[];
  tags: readonly string[];
  targetAudience: readonly string[];
  updateHistory: readonly ProductUpdate[];
  useCases: readonly string[];
  version: string;
  workflow: readonly string[];
};

export const toolCategorySlugs = [
  "calculadoras",
  "conversores",
  "cad",
  "topografia-geodesia",
  "engenharia-civil",
  "estruturas",
  "eletrica",
  "matematica",
  "hidraulica-fluidos",
  "arquitetura-building",
  "arquivos-processamento",
] as const;

export type ToolCategorySlug = (typeof toolCategorySlugs)[number];
export type ToolStatus = "available" | "coming-soon" | "planned";
export type ToolAccess =
  "free-anonymous" | "free-account-benefit" | "pro-capability";
export type ToolExecutionMode = "client" | "hybrid" | "server";

export type ToolCategory = {
  description: string;
  label: string;
  slug: ToolCategorySlug;
};

export type ToolDefinition = {
  access: ToolAccess;
  category: ToolCategorySlug;
  executionMode: ToolExecutionMode;
  featureFlag: `nxt.tool.${string}`;
  firstWave: boolean;
  id: `${string}-${number}`;
  name: string;
  seo: {
    description: string;
    indexable: boolean;
    title: string;
  };
  slug: string;
  status: ToolStatus;
  summary: string;
  tags: readonly string[];
};

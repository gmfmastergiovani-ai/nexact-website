export const PIPE_MATERIAL_CATALOG_VERSION = "2026.10.0";

export type PipeMaterial = {
  readonly condition: string;
  readonly id:
    | "carbon-steel"
    | "cast-iron"
    | "concrete"
    | "copper"
    | "cpvc"
    | "ductile-iron"
    | "galvanized-steel"
    | "hdpe"
    | "ppr"
    | "pvc"
    | "stainless-steel";
  readonly label: string;
  readonly roughnessMetres?: {
    readonly maximum: number;
    readonly minimum: number;
  };
  readonly sourceLabel: string;
  readonly sourceUrl: string;
};

const EPA_SOURCE = "US EPA — EPANET 2.2 User Manual, tabela 3.2";
const EPA_URL = "https://www.epa.gov/water-research/epanet";
const PROJECT_SPECIFIC =
  "Sem valor geral no catálogo-base; definir por produto, condição e fonte do projeto.";

export const pipeMaterialCatalog = [
  ...(["pvc", "cpvc", "hdpe", "ppr"] as const).map((id) => ({
    id,
    label: id.toUpperCase(),
    condition:
      "Plástico novo; valor genérico de referência, não específico do produto.",
    roughnessMetres: { minimum: 0.000001524, maximum: 0.000001524 },
    sourceLabel: EPA_SOURCE,
    sourceUrl: EPA_URL,
  })),
  {
    id: "copper",
    label: "Cobre",
    condition: PROJECT_SPECIFIC,
    sourceLabel: EPA_SOURCE,
    sourceUrl: EPA_URL,
  },
  {
    id: "carbon-steel",
    label: "Aço carbono/comercial",
    condition: "Aço novo; a rugosidade muda com corrosão, incrustação e idade.",
    roughnessMetres: { minimum: 0.00004572, maximum: 0.00004572 },
    sourceLabel: EPA_SOURCE,
    sourceUrl: EPA_URL,
  },
  {
    id: "galvanized-steel",
    label: "Aço galvanizado",
    condition:
      "Tubo novo; a rugosidade pode crescer substancialmente em serviço.",
    roughnessMetres: { minimum: 0.0001524, maximum: 0.0001524 },
    sourceLabel: EPA_SOURCE,
    sourceUrl: EPA_URL,
  },
  {
    id: "stainless-steel",
    label: "Aço inoxidável",
    condition: PROJECT_SPECIFIC,
    sourceLabel: EPA_SOURCE,
    sourceUrl: EPA_URL,
  },
  {
    id: "cast-iron",
    label: "Ferro fundido",
    condition: "Tubo novo; envelhecimento e depósitos alteram a rugosidade.",
    roughnessMetres: { minimum: 0.00025908, maximum: 0.00025908 },
    sourceLabel: EPA_SOURCE,
    sourceUrl: EPA_URL,
  },
  {
    id: "ductile-iron",
    label: "Ferro dúctil",
    condition: PROJECT_SPECIFIC,
    sourceLabel: EPA_SOURCE,
    sourceUrl: EPA_URL,
  },
  {
    id: "concrete",
    label: "Concreto",
    condition: "Concreto novo ou revestido; faixa ampla conforme acabamento.",
    roughnessMetres: { minimum: 0.0003048, maximum: 0.003048 },
    sourceLabel: EPA_SOURCE,
    sourceUrl: EPA_URL,
  },
] as const satisfies readonly PipeMaterial[];

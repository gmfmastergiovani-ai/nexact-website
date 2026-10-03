import type { ToolCategory } from "./types";

export const toolCategories = [
  {
    slug: "calculadoras",
    label: "Calculadoras",
    description:
      "Cálculos técnicos rápidos com unidades e hipóteses explícitas.",
  },
  {
    slug: "conversores",
    label: "Conversores",
    description: "Conversões profissionais de unidades, ângulos e coordenadas.",
  },
  {
    slug: "cad",
    label: "CAD",
    description:
      "Inspeção, preparação e intercâmbio de dados de desenho técnico.",
  },
  {
    slug: "topografia-geodesia",
    label: "Topografia e Geodésia",
    description: "Fluxos COGO, nivelamento, poligonais e pontos de campo.",
  },
  {
    slug: "engenharia-civil",
    label: "Engenharia Civil",
    description: "Apoio preliminar para obra, infraestrutura e quantitativos.",
  },
  {
    slug: "estruturas",
    label: "Estruturas",
    description:
      "Análise preliminar de modelos estruturais com hipóteses e sinais explícitos.",
  },
  {
    slug: "eletrica",
    label: "Elétrica",
    description:
      "Conversões e cálculos elétricos com dimensões, hipóteses e limites explícitos.",
  },
  {
    slug: "matematica",
    label: "Matemática",
    description:
      "Cálculo numérico e científico com expressões, convenções e precisão explícitas.",
  },
  {
    slug: "hidraulica-fluidos",
    label: "Hidráulica e Fluidos",
    description:
      "Relações fundamentais de escoamento e propriedades com hipóteses, referências e unidades explícitas.",
  },
  {
    slug: "arquitetura-building",
    label: "Arquitetura e Building",
    description: "Estudos preliminares, áreas e estimativas para edificações.",
  },
  {
    slug: "arquivos-processamento",
    label: "Arquivos e Processamento",
    description:
      "Validação, comparação e transformação controlada de arquivos.",
  },
] as const satisfies readonly ToolCategory[];

export function getToolCategory(slug: string) {
  return toolCategories.find((category) => category.slug === slug);
}

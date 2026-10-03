import { z } from "zod";

import { toolCategorySlugs, type ToolDefinition } from "./types";

const toolDefinitionSchema = z
  .object({
    access: z.enum([
      "free-anonymous",
      "free-account-benefit",
      "pro-capability",
    ]),
    category: z.enum(toolCategorySlugs),
    executionMode: z.enum(["client", "hybrid", "server"]),
    featureFlag: z.string().regex(/^nxt\.tool\.[a-z0-9-]+$/),
    firstWave: z.boolean(),
    id: z.string().regex(/^[A-Z]+-\d{2}$/),
    name: z.string().min(3).max(100),
    seo: z.object({
      description: z.string().min(20).max(180),
      indexable: z.boolean(),
      title: z.string().min(3).max(80),
    }),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    status: z.enum(["available", "coming-soon", "planned"]),
    summary: z.string().min(20).max(220),
    tags: z.array(z.string().min(2)).min(2),
  })
  .strict();

type ToolDraft = Pick<
  ToolDefinition,
  "category" | "id" | "name" | "slug" | "summary" | "tags"
> &
  Partial<
    Pick<ToolDefinition, "access" | "executionMode" | "firstWave" | "status">
  > & { indexable?: boolean };

const toolDrafts: readonly ToolDraft[] = [
  {
    id: "CAL-01",
    slug: "inclinacao-rampa-desnivel",
    name: "Inclinação, rampa e desnível",
    summary:
      "Relaciona altura, projeção, comprimento, percentual, grau e razão em um fluxo técnico guiado.",
    category: "calculadoras",
    tags: ["declividade", "rampa", "desnível", "obra"],
    firstWave: true,
    indexable: true,
    status: "available",
  },
  {
    id: "CAL-02",
    slug: "area-por-coordenadas",
    name: "Área por coordenadas",
    summary:
      "Organiza vértices para obter área, perímetro e orientação de um polígono técnico.",
    category: "calculadoras",
    tags: ["polígono", "área", "coordenadas"],
  },
  {
    id: "CAL-03",
    slug: "escala-de-desenho",
    name: "Escala de desenho",
    summary:
      "Relaciona medida real, medida no papel e escala para desenho e impressão.",
    category: "calculadoras",
    tags: ["escala", "plotagem", "desenho"],
  },
  {
    id: "CAL-04",
    slug: "curva-circular-simples",
    name: "Curva circular simples",
    summary:
      "Estrutura raio, tangente, desenvolvimento, corda e deflexão para estudos preliminares.",
    category: "calculadoras",
    tags: ["curva", "raio", "vias"],
  },
  {
    id: "CALC-01",
    slug: "calculadora-cientifica",
    name: "Calculadora Científica NEXACT",
    summary:
      "Calcula expressões em ALG ou RPN com trigonometria, logaritmos, combinatória, memória e histórico local.",
    category: "matematica",
    tags: [
      "calculadora científica",
      "trigonometria",
      "logaritmos",
      "expressões",
      "RPN",
      "combinatória",
    ],
    indexable: true,
    status: "available",
  },
  {
    id: "CALC-02",
    slug: "calculadora-grafica",
    name: "Calculadora Gráfica NEXACT",
    summary:
      "Plota até seis funções e calcula raízes, interseções, extremos, derivadas, tangentes, integrais e áreas localmente.",
    category: "matematica",
    tags: [
      "calculadora gráfica",
      "funções",
      "raízes",
      "derivada",
      "integral",
      "reta tangente",
    ],
    indexable: true,
    status: "available",
  },
  {
    id: "CON-01",
    slug: "conversor-unidades-engenharia",
    name: "Conversor de unidades de engenharia",
    summary:
      "Converte comprimento, área, volume, massa, pressão, vazão e ângulo com referências técnicas, unidade e precisão explícitas.",
    category: "conversores",
    tags: ["unidades", "comprimento", "área", "pressão"],
    firstWave: true,
    indexable: true,
    status: "available",
  },
  {
    id: "CON-02",
    slug: "angulos-decimal-dms-gons",
    name: "Ângulos decimal, DMS e gons",
    summary:
      "Converte ângulos entre graus decimais, graus-minutos-segundos e grados.",
    category: "conversores",
    tags: ["ângulo", "DMS", "gons"],
  },
  {
    id: "CON-03",
    slug: "coordenadas-geograficas-utm",
    name: "Coordenadas geográficas e UTM",
    summary:
      "Prepara transformação entre latitude/longitude e UTM com CRS e datum explícitos.",
    category: "conversores",
    tags: ["UTM", "latitude", "longitude", "datum"],
    executionMode: "hybrid",
  },
  {
    id: "CON-04",
    slug: "azimute-rumo",
    name: "Azimute e rumo",
    summary:
      "Converte direções entre azimute e notação por quadrantes para relatórios de campo.",
    category: "conversores",
    tags: ["azimute", "rumo", "quadrante"],
  },
  {
    id: "CAD-01",
    slug: "inspetor-dxf",
    name: "Inspetor DXF",
    summary:
      "Inspeciona localmente versão, unidades, limites, layers, blocos, entidades e alertas de um DXF ASCII.",
    category: "cad",
    tags: ["DXF", "layers", "blocos", "NexactCAD"],
    firstWave: true,
    indexable: true,
    status: "available",
  },
  {
    id: "CAD-02",
    slug: "extrator-blocos-atributos-dxf",
    name: "Extrator de blocos e atributos DXF",
    summary:
      "Preparará tabelas de blocos, contagens e atributos para orçamento e conferência.",
    category: "cad",
    tags: ["DXF", "blocos", "atributos", "CSV"],
    executionMode: "hybrid",
  },
  {
    id: "CAD-03",
    slug: "gerador-script-cad",
    name: "Gerador de script CAD",
    summary:
      "Transformará tabelas de pontos e ações em scripts CAD reproduzíveis e revisáveis.",
    category: "cad",
    tags: ["script", "automação", "pontos"],
  },
  {
    id: "CAD-04",
    slug: "auditor-layers",
    name: "Auditor de layers",
    summary:
      "Identificará padrões divergentes de nomes, cores, tipos e estados de layers em DXF.",
    category: "cad",
    tags: ["layers", "padrões", "qualidade"],
  },
  {
    id: "TOP-01",
    slug: "cogo-direta-inversa",
    name: "COGO direta e inversa",
    summary:
      "Estrutura coordenada por azimute e distância ou a relação geométrica entre dois pontos.",
    category: "topografia-geodesia",
    tags: ["COGO", "azimute", "distância", "coordenadas"],
    firstWave: true,
    indexable: true,
    status: "available",
  },
  {
    id: "TOP-02",
    slug: "poligonal-fechamento-bowditch",
    name: "Poligonal, fechamento e Bowditch",
    summary:
      "Organizará fechamento angular e linear e compensação preliminar de poligonais.",
    category: "topografia-geodesia",
    tags: ["poligonal", "Bowditch", "fechamento"],
  },
  {
    id: "TOP-03",
    slug: "cota-por-nivelamento",
    name: "Cota por nivelamento",
    summary:
      "Processará leituras de ré e vante, desníveis, fechamento e compensação de cotas.",
    category: "topografia-geodesia",
    tags: ["nivelamento", "cota", "ré", "vante"],
  },
  {
    id: "TOP-04",
    slug: "normalizador-pontos-csv-txt",
    name: "Normalizador de pontos CSV/TXT",
    summary:
      "Normaliza PNEZD, PENZD, NEZ e ENZ com mapeamento explícito, validação e exportação local segura.",
    category: "topografia-geodesia",
    tags: ["CSV", "TXT", "PNEZD", "pontos"],
    firstWave: true,
    indexable: true,
    status: "available",
  },
  {
    id: "CIV-01",
    slug: "volume-corte-aterro-secoes",
    name: "Volume de corte e aterro por seções",
    summary:
      "Integrará áreas médias entre estacas e resumirá volumes e balanço de terraplenagem.",
    category: "engenharia-civil",
    tags: ["corte", "aterro", "seções", "volume"],
  },
  {
    id: "CIV-02",
    slug: "quantitativo-concreto",
    name: "Quantitativo de concreto",
    summary:
      "Consolidará volumes e perdas de elementos usuais para estimativas preliminares de obra.",
    category: "engenharia-civil",
    tags: ["concreto", "volume", "orçamento"],
  },
  {
    id: "CIV-03",
    slug: "vazao-secao-tubo-manning",
    name: "Vazão e seção de tubo — Manning",
    summary:
      "Apoiará verificações preliminares de vazão, declividade, diâmetro e enchimento.",
    category: "engenharia-civil",
    tags: ["Manning", "vazão", "drenagem"],
  },
  {
    id: "CIV-04",
    slug: "traco-consumo",
    name: "Conversor de traço e consumo",
    summary:
      "Organizará proporções, volume de betonada e consumo estimado de materiais.",
    category: "engenharia-civil",
    tags: ["traço", "consumo", "materiais"],
  },
  {
    id: "STR-01",
    slug: "diagramas-esforco-cortante-momento-fletor",
    name: "Diagramas de esforço cortante e momento fletor",
    summary:
      "Calcula reações e diagramas V/M de vigas isostáticas sob carga concentrada ou distribuída uniforme.",
    category: "estruturas",
    tags: ["vigas", "esforço cortante", "momento fletor", "estruturas"],
    indexable: true,
    status: "available",
  },
  {
    id: "ELE-01",
    slug: "calculadora-grandezas-eletricas",
    name: "Calculadora de grandezas elétricas",
    summary:
      "Converte unidades elétricas e calcula relações fundamentais entre tensão, corrente, resistência e potência ativa.",
    category: "eletrica",
    tags: ["elétrica", "lei de Ohm", "potência", "unidades"],
    indexable: true,
    status: "available",
  },
  {
    id: "ELE-02",
    slug: "potencia-corrente-monofasica-trifasica",
    name: "Potência e corrente CA monofásica/trifásica",
    summary:
      "Calcula P, S, Q, fator de potência, ângulo e corrente em sistemas CA monofásicos ou trifásicos equilibrados.",
    category: "eletrica",
    tags: ["elétrica", "corrente alternada", "fator de potência", "trifásico"],
    indexable: true,
    status: "available",
  },
  {
    id: "ELE-03",
    slug: "queda-de-tensao",
    name: "Queda de tensão",
    summary:
      "Calcula queda em volts e percentual para circuitos CC, CA monofásicos e trifásicos equilibrados com material e temperatura explícitos.",
    category: "eletrica",
    tags: ["elétrica", "queda de tensão", "condutores", "cobre", "alumínio"],
    indexable: true,
    status: "available",
  },
  {
    id: "ELE-04",
    slug: "selecao-secao-condutores",
    name: "Seleção assistida de seção de condutores",
    summary:
      "Seleciona e compara seções candidatas por queda de tensão, distinguindo critérios verificados das verificações normativas pendentes.",
    category: "eletrica",
    tags: [
      "elétrica",
      "seção de condutores",
      "queda de tensão",
      "cabos",
      "dimensionamento assistido",
    ],
    indexable: true,
    status: "available",
  },
  {
    id: "FLU-01",
    slug: "vazao-velocidade-pressao",
    name: "Vazão, velocidade e pressão",
    summary:
      "Relaciona vazão, velocidade, geometria, vazão mássica, pressão e carga com propriedades e unidades explícitas.",
    category: "hidraulica-fluidos",
    tags: ["hidráulica", "vazão", "velocidade", "pressão", "carga hidráulica"],
    indexable: true,
    status: "available",
  },
  {
    id: "FLU-02",
    slug: "perda-de-carga-reynolds",
    name: "Reynolds e perda de carga",
    summary:
      "Calcula Reynolds, regime, fator de atrito de Darcy e perdas distribuídas e localizadas com propriedades e rugosidade explícitas.",
    category: "hidraulica-fluidos",
    tags: [
      "hidráulica",
      "Reynolds",
      "Darcy-Weisbach",
      "Colebrook-White",
      "perda de carga",
    ],
    indexable: true,
    status: "available",
  },
  {
    id: "FLU-03",
    slug: "tubulacoes-diametros-acessorios",
    name: "Tubulações, diâmetros e acessórios",
    summary:
      "Resolve dimensões reais de tubos e acessórios documentados para calcular continuidade, Reynolds e perdas sem confundir DN/NPS com diâmetro interno.",
    category: "hidraulica-fluidos",
    tags: [
      "hidráulica",
      "tubulações",
      "diâmetro interno",
      "Schedule",
      "SDR",
      "acessórios",
    ],
    indexable: true,
    status: "available",
  },
  {
    id: "FLU-04",
    slug: "bombas-ponto-operacao",
    name: "Bombas, curva do sistema e ponto de operação",
    summary:
      "Cruza a curva informada da bomba com o modelo hidráulico FLU-03 para localizar pontos de operação e estimar potência.",
    category: "hidraulica-fluidos",
    tags: [
      "hidráulica",
      "bombas",
      "curva do sistema",
      "ponto de operação",
      "potência hidráulica",
    ],
    indexable: true,
    status: "available",
  },
  {
    id: "ARQ-01",
    slug: "escada-preliminar",
    name: "Escada preliminar",
    summary:
      "Estruturará espelho, piso, degraus e desenvolvimento com hipóteses configuráveis.",
    category: "arquitetura-building",
    tags: ["escada", "degraus", "arquitetura"],
  },
  {
    id: "ARQ-02",
    slug: "programa-areas",
    name: "Programa de áreas",
    summary:
      "Consolidará ambientes, áreas úteis, circulação, áreas técnicas e totais do programa.",
    category: "arquitetura-building",
    tags: ["áreas", "ambientes", "programa"],
    access: "free-account-benefit",
  },
  {
    id: "ARQ-03",
    slug: "materiais-acabamento",
    name: "Estimador de materiais de acabamento",
    summary:
      "Estimará pisos, revestimentos, caixas, recortes e perdas de forma transparente.",
    category: "arquitetura-building",
    tags: ["acabamento", "pisos", "revestimentos"],
  },
  {
    id: "ARQ-04",
    slug: "iluminacao-lumens",
    name: "Iluminação preliminar por lúmens",
    summary:
      "Estimará fluxo luminoso e quantidade inicial de luminárias com hipóteses visíveis.",
    category: "arquitetura-building",
    tags: ["iluminação", "lúmens", "luminárias"],
  },
  {
    id: "ARQF-01",
    slug: "validador-csv-tecnico",
    name: "Validador de CSV técnico",
    summary:
      "Detectará encoding, delimitador, cabeçalho, tipos, duplicatas e linhas inválidas.",
    category: "arquivos-processamento",
    tags: ["CSV", "validação", "encoding"],
  },
  {
    id: "ARQF-02",
    slug: "geojson-kml-csv-geografico",
    name: "GeoJSON, KML e CSV geográfico",
    summary:
      "Converterá geometrias simples com CRS declarado e relatório explícito de perdas.",
    category: "arquivos-processamento",
    tags: ["GeoJSON", "KML", "CSV", "GIS"],
    executionMode: "hybrid",
  },
  {
    id: "ARQF-03",
    slug: "metadados-pdf-tecnico",
    name: "Metadados de PDF técnico",
    summary:
      "Listará páginas, formatos, orientação, fontes e metadados sem alterar o documento.",
    category: "arquivos-processamento",
    tags: ["PDF", "metadados", "documentação"],
  },
  {
    id: "ARQF-04",
    slug: "comparador-listas-quantitativos",
    name: "Comparador de listas e quantitativos",
    summary:
      "Comparará tabelas por chave e destacará adições, remoções e divergências de valores.",
    category: "arquivos-processamento",
    tags: ["comparação", "quantitativos", "tabelas"],
  },
];

const rawTools = toolDrafts.map(({ indexable = false, ...tool }) => ({
  access: "free-anonymous",
  executionMode: "client",
  featureFlag: `nxt.tool.${tool.slug}`,
  firstWave: false,
  status: "planned",
  ...tool,
  seo: {
    title: tool.name,
    description: tool.summary,
    indexable,
  },
  ...(tool.firstWave && !tool.status ? { status: "coming-soon" as const } : {}),
})) satisfies readonly ToolDefinition[];

export function validateToolRegistry(input: readonly unknown[]) {
  const parsed = input.map((tool) => toolDefinitionSchema.parse(tool));
  const ids = new Set<string>();
  const slugs = new Set<string>();

  for (const tool of parsed) {
    if (ids.has(tool.id)) throw new Error(`Duplicate NXT tool id: ${tool.id}`);
    if (slugs.has(tool.slug))
      throw new Error(`Duplicate NXT tool slug: ${tool.slug}`);
    ids.add(tool.id);
    slugs.add(tool.slug);
  }

  return parsed as readonly ToolDefinition[];
}

export const tools = validateToolRegistry(rawTools);

export function getToolBySlug(slug: string) {
  return tools.find((tool) => tool.slug === slug);
}

export function getToolsByCategory(category: string) {
  return tools.filter((tool) => tool.category === category);
}

export const firstWaveTools = tools.filter((tool) => tool.firstWave);
export const publishedTools = tools.filter(
  (tool) => tool.status === "available" && tool.seo.indexable,
);

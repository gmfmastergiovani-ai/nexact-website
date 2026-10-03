import type {
  Product,
  ProductDownload,
  ProductFaq,
  ProductPlan,
  ProductScreenshot,
  ProductUpdate,
  SupportedSystem,
} from "@/types/product";
import { supportedSystems } from "@/types/product";

const productCoverAssets = {
  agendaFacil: "/assets/apps/agenda-facil/mockups/agenda-facil-cover.webp",
  rotinaFacil: "/assets/apps/rotina-facil/mockups/rotina-facil-cover.webp",
  checklistFacil:
    "/assets/apps/checklist-facil/mockups/checklist-facil-cover.webp",
  inventarioFacil: "/assets/banners/products/banner-products.webp",
  obrasFacil: "/assets/banners/institutional/banner-institutional.webp",
  financeiroFacil: "/assets/banners/campaigns/banner-newsletter.webp",
} as const;

const defaultPlans: readonly ProductPlan[] = [
  {
    name: "Gratuito",
    priceLabel: "Para começar",
    description:
      "Estrutura inicial para conhecer o aplicativo, validar fluxos e organizar processos simples.",
    features: [
      "Uso essencial",
      "Interface responsiva",
      "Base preparada para evolução",
    ],
  },
  {
    name: "Premium",
    priceLabel: "Para crescer",
    description:
      "Plano visual preparado para recursos avançados, automações e maior capacidade operacional.",
    features: [
      "Recursos avançados",
      "Fluxos ampliados",
      "Prioridade de evolução",
    ],
    highlighted: true,
  },
  {
    name: "Empresarial",
    priceLabel: "Para operações",
    description:
      "Estrutura futura para equipes, governança, suporte dedicado e integração com ambientes corporativos.",
    features: ["Gestão por equipes", "Governança", "Suporte dedicado"],
  },
];

function createDownloads(availableSystems: readonly SupportedSystem[]) {
  return supportedSystems.map<ProductDownload>((system) => ({
    available: availableSystems.includes(system),
    label: system,
    note: availableSystems.includes(system)
      ? "Canal preparado para distribuição"
      : "Disponibilidade futura",
  }));
}

function createGallery(name: string): readonly ProductScreenshot[] {
  return [
    {
      alt: `Visão geral do ${name}`,
      caption: "Dashboard operacional",
    },
    {
      alt: `Fluxo principal do ${name}`,
      caption: "Fluxo de trabalho",
    },
    {
      alt: `Detalhes e registros do ${name}`,
      caption: "Detalhamento inteligente",
    },
  ];
}

const defaultFaq: readonly ProductFaq[] = [
  {
    question: "O aplicativo já possui download real?",
    answer:
      "Ainda não. A área de download está preparada visualmente para integração futura, sem distribuição funcional nesta etapa.",
  },
  {
    question: "Os planos já possuem cobrança?",
    answer:
      "Não. Os planos são apenas uma estrutura visual para preparar a evolução comercial da plataforma.",
  },
  {
    question: "Os dados são armazenados em banco de dados?",
    answer:
      "Nesta etapa, não. As informações do catálogo estão em arquivo local e poderão ser migradas futuramente para banco ou CMS.",
  },
];

function createUpdateHistory(
  version: string,
  title = "Base inicial do produto",
): readonly ProductUpdate[] {
  return [
    {
      version,
      title,
      date: "2026-07-09",
      description:
        "Estrutura de apresentação, catálogo, compatibilidade, planos e área de download preparada para evolução.",
    },
    {
      version: "0.1.0",
      title: "Conceito validado",
      date: "2026-06-20",
      description:
        "Definição do escopo inicial, público-alvo, recursos principais e posicionamento do aplicativo.",
    },
  ];
}

export const products: readonly Product[] = [
  {
    id: "prd_agenda_facil_001",
    slug: "agenda-facil",
    name: "Agenda Fácil",
    shortName: "Agenda",
    shortDescription:
      "Organize compromissos, rotinas, produtividade, relatórios e Assistente Fácil em um único app Android.",
    longDescription:
      "Agenda Fácil é o aplicativo Android da NEXACT para transformar compromissos, lembretes, prazos, atividades recorrentes, produtividade e indicadores em uma rotina visualmente organizada. Nesta fase, Rotina Fácil permanece como módulo interno do Agenda Fácil, ao lado de Relatórios e Assistente Fácil, sem distribuição independente.",
    category: "Fácil Life",
    icon: "message",
    coverImage: productCoverAssets.agendaFacil,
    gallery: createGallery("Agenda Fácil"),
    version: "1.0.0",
    status: "Disponível",
    supportedSystems: ["Android"],
    downloads: createDownloads(["Android"]),
    features: [
      "Agenda Fácil — compromissos e organização",
      "Rotina Fácil — atividades recorrentes e rotina diária",
      "Relatórios — produtividade, pendências, metas e indicadores",
      "Assistente Fácil — análises e sugestões",
      "Identificador Android mantido como com.nexact.facilapps",
    ],
    benefits: [
      "Reduz esquecimentos e atrasos",
      "Melhora a previsibilidade da rotina",
      "Facilita o planejamento pessoal e profissional",
      "Centraliza prazos importantes em uma experiência simples",
    ],
    plans: defaultPlans,
    tags: ["agenda", "compromissos", "rotina", "prazos", "organização"],
    order: 1,
    featured: true,
    popularity: 99,
    lastUpdated: "2026-07-09",
    workflow: [
      "Cadastre seus compromissos",
      "Organize rotinas recorrentes no módulo Rotina Fácil",
      "Acompanhe produtividade, pendências e metas em Relatórios",
      "Use o Assistente Fácil para análises e sugestões",
    ],
    useCases: [
      "Organização de compromissos profissionais",
      "Planejamento de atividades recorrentes",
      "Controle de prazos operacionais",
      "Agenda para prestadores de serviço",
    ],
    targetAudience: [
      "Profissionais autônomos",
      "Pequenas equipes",
      "Gestores operacionais",
      "Usuários que precisam organizar rotinas",
    ],
    updateHistory: createUpdateHistory("1.0.0", "Agenda Fácil estruturado"),
    faq: defaultFaq,
    relatedSlugs: ["checklist-facil", "inventario-facil", "obras-facil"],
  },
  {
    id: "prd_rotina_facil_001",
    slug: "rotina-facil",
    name: "Rotina Fácil",
    shortName: "Rotina",
    shortDescription:
      "Transforme hábitos, tarefas recorrentes e processos simples em rotinas digitais organizadas.",
    longDescription:
      "Rotina Fácil foi pensado para pessoas e equipes que precisam transformar repetição em consistência. O aplicativo organiza atividades recorrentes, ajuda a visualizar o que precisa ser feito e cria uma base para acompanhar evolução, disciplina operacional e produtividade sem excesso de complexidade.",
    category: "Fácil Life",
    icon: "refresh",
    coverImage: productCoverAssets.rotinaFacil,
    gallery: createGallery("Rotina Fácil"),
    version: "1.0.0",
    status: "Disponível",
    supportedSystems: ["Android", "iOS", "Web"],
    downloads: createDownloads(["Android", "iOS", "Web"]),
    features: [
      "Cadastro de rotinas recorrentes",
      "Organização por frequência e prioridade",
      "Acompanhamento visual de execução",
      "Base preparada para lembretes futuros",
      "Estrutura para evolução com indicadores",
    ],
    benefits: [
      "Cria consistência em atividades repetidas",
      "Reduz improviso no dia a dia",
      "Melhora foco e previsibilidade",
      "Ajuda a transformar intenção em execução",
    ],
    plans: defaultPlans,
    tags: ["rotina", "hábitos", "produtividade", "recorrência", "execução"],
    order: 2,
    featured: true,
    popularity: 97,
    lastUpdated: "2026-07-09",
    workflow: [
      "Defina a rotina",
      "Escolha frequência e prioridade",
      "Execute com acompanhamento visual",
      "Ajuste padrões conforme aprende",
    ],
    useCases: [
      "Rotinas pessoais e profissionais",
      "Processos administrativos simples",
      "Acompanhamento de atividades recorrentes",
      "Organização de equipes pequenas",
    ],
    targetAudience: [
      "Profissionais que buscam produtividade",
      "Equipes administrativas",
      "Pequenos negócios",
      "Usuários com rotinas recorrentes",
    ],
    updateHistory: createUpdateHistory("1.0.0", "Rotina Fácil estruturado"),
    faq: defaultFaq,
    relatedSlugs: ["agenda-facil", "checklist-facil", "inventario-facil"],
  },
  {
    id: "prd_checklist_facil_001",
    slug: "checklist-facil",
    name: "Checklist Fácil",
    shortName: "Checklist",
    shortDescription:
      "Padronize verificações, reduza falhas e acompanhe execuções com clareza e rastreabilidade.",
    longDescription:
      "Checklist Fácil é o aplicativo NEXACT para estruturar listas de verificação, protocolos operacionais e etapas críticas de execução. Ele foi pensado para empresas e profissionais que precisam garantir qualidade, padronização e registro confiável sem depender de papel, planilhas soltas ou comunicação informal.",
    category: "Fácil Pro",
    icon: "check",
    coverImage: productCoverAssets.checklistFacil,
    gallery: createGallery("Checklist Fácil"),
    version: "1.4.0",
    status: "Disponível",
    supportedSystems: ["Android", "iOS", "Web", "Windows"],
    downloads: createDownloads(["Android", "iOS", "Web", "Windows"]),
    features: [
      "Criação de checklists por processo",
      "Execução etapa a etapa",
      "Preparado para evidências e observações",
      "Histórico de execução",
      "Estrutura para auditoria futura",
    ],
    benefits: [
      "Reduz falhas operacionais",
      "Aumenta padronização de processos",
      "Facilita treinamento e execução",
      "Gera mais confiança sobre o que foi feito",
    ],
    plans: defaultPlans,
    tags: ["checklist", "qualidade", "padronização", "auditoria", "execução"],
    order: 3,
    featured: true,
    popularity: 98,
    lastUpdated: "2026-07-09",
    workflow: [
      "Crie o modelo de checklist",
      "Execute cada etapa com clareza",
      "Registre observações e evidências",
      "Acompanhe histórico e melhoria contínua",
    ],
    useCases: [
      "Checklists de qualidade",
      "Protocolos operacionais",
      "Rotinas de inspeção",
      "Padronização de atendimento",
    ],
    targetAudience: [
      "Empresas de serviços",
      "Equipes operacionais",
      "Profissionais de qualidade",
      "Gestores de processos",
    ],
    updateHistory: createUpdateHistory("1.4.0", "Checklist Fácil atualizado"),
    faq: defaultFaq,
    relatedSlugs: ["inventario-facil", "obras-facil", "rotina-facil"],
  },
  {
    id: "prd_inventario_facil_001",
    slug: "inventario-facil",
    name: "Inventário Fácil",
    shortName: "Inventário",
    shortDescription:
      "Controle itens, ativos e materiais com uma base visual preparada para inventários simples e confiáveis.",
    longDescription:
      "Inventário Fácil organiza itens, ativos, materiais e registros essenciais em uma experiência objetiva. O aplicativo foi planejado para reduzir perdas de informação, apoiar conferências periódicas e preparar empresas para uma gestão mais clara de seus recursos.",
    category: "Fácil Pro",
    icon: "layers",
    coverImage: productCoverAssets.inventarioFacil,
    gallery: createGallery("Inventário Fácil"),
    version: "0.8.0",
    status: "Preview",
    supportedSystems: ["Android", "iOS", "Web"],
    downloads: createDownloads(["Android", "iOS", "Web"]),
    features: [
      "Cadastro de itens e ativos",
      "Organização por categorias",
      "Preparado para conferências futuras",
      "Histórico visual de movimentações",
    ],
    benefits: [
      "Reduz perdas e divergências",
      "Facilita conferências periódicas",
      "Aumenta clareza sobre materiais e ativos",
      "Prepara a operação para controle em nuvem",
    ],
    plans: defaultPlans,
    tags: ["inventário", "ativos", "materiais", "controle", "gestão"],
    order: 4,
    featured: true,
    popularity: 91,
    lastUpdated: "2026-07-20",
    workflow: [
      "Cadastre itens",
      "Organize por categoria e local",
      "Atualize quantidades e status",
      "Acompanhe o histórico operacional",
    ],
    useCases: [
      "Controle de materiais",
      "Inventário de equipamentos",
      "Gestão de ativos simples",
      "Conferência de estoque operacional",
    ],
    targetAudience: [
      "Pequenas empresas",
      "Equipes administrativas",
      "Operações de campo",
      "Gestores de ativos",
    ],
    updateHistory: createUpdateHistory("0.8.0", "Preview comercial preparado"),
    faq: defaultFaq,
    relatedSlugs: ["checklist-facil", "obras-facil", "financeiro-facil"],
  },
  {
    id: "prd_obras_facil_001",
    slug: "obras-facil",
    name: "Obras Fácil",
    shortName: "Obras",
    shortDescription:
      "Organize etapas, registros e acompanhamento de obras em uma base simples e preparada para campo.",
    longDescription:
      "Obras Fácil centraliza informações essenciais de obras, frentes de trabalho, registros e acompanhamentos operacionais. A proposta é oferecer uma camada leve para controle de execução, evolução e histórico sem complexidade desnecessária.",
    category: "Fácil Pro",
    icon: "ruler",
    coverImage: productCoverAssets.obrasFacil,
    gallery: createGallery("Obras Fácil"),
    version: "0.4.0",
    status: "Planejado",
    supportedSystems: ["Web", "Windows", "macOS"],
    downloads: createDownloads(["Web"]),
    features: [
      "Cadastro de obras e frentes de trabalho",
      "Acompanhamento por etapas",
      "Registro de ocorrências",
      "Base preparada para evidências futuras",
    ],
    benefits: [
      "Aumenta previsibilidade operacional",
      "Reduz perda de contexto em campo",
      "Facilita acompanhamento de etapas",
      "Prepara relatórios futuros de execução",
    ],
    plans: defaultPlans,
    tags: ["obras", "construção civil", "campo", "etapas", "execução"],
    order: 5,
    featured: false,
    popularity: 86,
    lastUpdated: "2026-07-20",
    workflow: [
      "Cadastre a obra",
      "Defina etapas e responsáveis",
      "Registre evolução e ocorrências",
      "Acompanhe o histórico da execução",
    ],
    useCases: [
      "Acompanhamento de obras pequenas",
      "Controle de frentes de serviço",
      "Registro operacional de campo",
      "Organização de pendências técnicas",
    ],
    targetAudience: [
      "Construtoras",
      "Engenheiros",
      "Arquitetos",
      "Equipes de campo",
    ],
    updateHistory: createUpdateHistory("0.4.0", "Planejamento comercial"),
    faq: defaultFaq,
    relatedSlugs: ["checklist-facil", "inventario-facil", "financeiro-facil"],
  },
  {
    id: "prd_financeiro_facil_001",
    slug: "financeiro-facil",
    name: "Financeiro Fácil",
    shortName: "Financeiro",
    shortDescription:
      "Acompanhe entradas, saídas e visão financeira básica com simplicidade para pequenas operações.",
    longDescription:
      "Financeiro Fácil foi planejado para ajudar profissionais e empresas a organizar registros financeiros essenciais, acompanhar movimentações e preparar uma rotina mais clara de controle, sem transformar a operação em um sistema complexo.",
    category: "Fácil Pro",
    icon: "chart",
    coverImage: productCoverAssets.financeiroFacil,
    gallery: createGallery("Financeiro Fácil"),
    version: "0.3.0",
    status: "Planejado",
    supportedSystems: ["Web", "Windows", "macOS"],
    downloads: createDownloads(["Web"]),
    features: [
      "Registro de entradas e saídas",
      "Categorias financeiras",
      "Visão resumida de movimentações",
      "Base preparada para relatórios futuros",
    ],
    benefits: [
      "Melhora a organização financeira",
      "Reduz perda de registros importantes",
      "Apoia decisões com visão mais clara",
      "Prepara evolução para integrações futuras",
    ],
    plans: defaultPlans,
    tags: ["financeiro", "gestão", "controle", "entradas", "saídas"],
    order: 6,
    featured: false,
    popularity: 84,
    lastUpdated: "2026-07-20",
    workflow: [
      "Registre movimentações",
      "Classifique por categoria",
      "Acompanhe a visão resumida",
      "Evolua para relatórios e previsões",
    ],
    useCases: [
      "Controle financeiro simples",
      "Organização de caixa operacional",
      "Acompanhamento de despesas",
      "Planejamento financeiro básico",
    ],
    targetAudience: [
      "Profissionais autônomos",
      "Pequenas empresas",
      "Gestores administrativos",
      "Operações em crescimento",
    ],
    updateHistory: createUpdateHistory("0.3.0", "Planejamento comercial"),
    faq: defaultFaq,
    relatedSlugs: ["inventario-facil", "obras-facil", "checklist-facil"],
  },
] as const;

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getRelatedProducts(product: Product) {
  return product.relatedSlugs
    .map((slug) => getProductBySlug(slug))
    .filter((related): related is Product => Boolean(related));
}

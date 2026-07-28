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
  agendaFacil:
    "/assets/documents/brand-pack/brand-pack-hero-images-banners.png",
  rotinaFacil: "/assets/documents/brand-pack/brand-pack-ui-assets.png",
  checklistFacil: "/assets/documents/brand-pack/brand-pack-data-components.png",
  inspector: "/assets/documents/brand-pack/brand-pack-icons.png",
  planner:
    "/assets/documents/brand-pack/brand-pack-design-system-visual-patterns.png",
  projectFlow:
    "/assets/documents/brand-pack/brand-pack-advanced-components.png",
  taskControl: "/assets/documents/brand-pack/brand-pack-ui-assets.png",
  fieldNotes: "/assets/documents/brand-pack/brand-pack-illustrations.png",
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
      "Organize compromissos, rotinas e prazos em uma agenda simples, inteligente e preparada para equipes.",
    longDescription:
      "Agenda Fácil é o aplicativo NEXACT para transformar compromissos, lembretes, prazos e atividades recorrentes em uma rotina visualmente organizada. A proposta é reduzir esquecimentos, centralizar compromissos importantes e tornar o planejamento diário mais confiável para profissionais, equipes e pequenas operações.",
    category: "Agenda",
    icon: "message",
    coverImage: productCoverAssets.agendaFacil,
    gallery: createGallery("Agenda Fácil"),
    version: "1.0.0",
    status: "Disponível",
    supportedSystems: ["Android", "iOS", "Web"],
    downloads: createDownloads(["Android", "iOS", "Web"]),
    features: [
      "Agenda diária, semanal e mensal",
      "Organização por compromissos e prioridades",
      "Preparado para lembretes e notificações futuras",
      "Visual limpo para rápida leitura da rotina",
      "Estrutura pronta para sincronização futura",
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
      "Organize por data, prioridade e contexto",
      "Acompanhe a agenda do dia",
      "Evolua para rotinas mais previsíveis",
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
    relatedSlugs: ["rotina-facil", "planner", "task-control"],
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
    category: "Produtividade",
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
    relatedSlugs: ["agenda-facil", "checklist-facil", "planner"],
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
    category: "Checklist",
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
    relatedSlugs: ["inspector", "rotina-facil", "task-control"],
  },
  {
    id: "prd_inspector_001",
    slug: "inspector",
    name: "Inspector",
    shortName: "Inspector",
    shortDescription:
      "Inspeções digitais com evidências, histórico e rastreabilidade para operações de campo.",
    longDescription:
      "Inspector centraliza inspeções, registros, evidências e observações em um fluxo digital preparado para ambientes que exigem precisão e rastreabilidade.",
    category: "Inspeções",
    icon: "search",
    coverImage: productCoverAssets.inspector,
    gallery: createGallery("Inspector"),
    version: "0.9.2",
    status: "Beta",
    supportedSystems: ["Android", "iOS", "Web"],
    downloads: createDownloads(["Android", "iOS", "Web"]),
    features: [
      "Inspeções guiadas",
      "Registro de evidências",
      "Histórico organizado",
      "Status por inspeção",
    ],
    benefits: [
      "Mais rastreabilidade",
      "Menos perda de informação",
      "Melhor controle de campo",
      "Base para auditoria",
    ],
    plans: defaultPlans,
    tags: ["inspeções", "campo", "evidências", "auditoria"],
    order: 4,
    featured: true,
    popularity: 91,
    lastUpdated: "2026-07-02",
    workflow: [
      "Escolha o modelo",
      "Execute a inspeção",
      "Registre evidências",
      "Acompanhe o histórico",
    ],
    useCases: [
      "Vistorias técnicas",
      "Inspeções de qualidade",
      "Auditorias de campo",
      "Relatórios operacionais",
    ],
    targetAudience: [
      "Inspetores",
      "Engenheiros",
      "Auditores",
      "Equipes de campo",
    ],
    updateHistory: createUpdateHistory("0.9.2", "Beta público preparado"),
    faq: defaultFaq,
    relatedSlugs: ["checklist-facil", "project-flow", "field-notes"],
  },
  {
    id: "prd_planner_001",
    slug: "planner",
    name: "Planner",
    shortName: "Planner",
    shortDescription:
      "Planejamento visual para prioridades, prazos e trabalho em equipe.",
    longDescription:
      "Planner conecta objetivos, tarefas e responsáveis em uma experiência leve para organizar prioridades e acompanhar progresso.",
    category: "Produtividade",
    icon: "layers",
    coverImage: productCoverAssets.planner,
    gallery: createGallery("Planner"),
    version: "1.1.0",
    status: "Disponível",
    supportedSystems: ["Web", "Windows", "macOS"],
    downloads: createDownloads(["Web", "Windows", "macOS"]),
    features: [
      "Quadros de planejamento",
      "Priorização visual",
      "Responsáveis por etapa",
      "Visão de progresso",
    ],
    benefits: [
      "Mais clareza de prioridades",
      "Melhor alinhamento",
      "Planejamento mais rápido",
      "Menos dispersão",
    ],
    plans: defaultPlans,
    tags: ["planejamento", "prioridades", "equipe"],
    order: 5,
    featured: false,
    popularity: 95,
    lastUpdated: "2026-06-25",
    workflow: [
      "Crie objetivos",
      "Quebre em etapas",
      "Defina responsáveis",
      "Acompanhe progresso",
    ],
    useCases: [
      "Planejamento semanal",
      "Gestão de entregas",
      "Organização de equipes",
      "Priorização de demandas",
    ],
    targetAudience: [
      "Gestores",
      "Equipes administrativas",
      "Times de produto",
      "Profissionais autônomos",
    ],
    updateHistory: createUpdateHistory("1.1.0", "Planner atualizado"),
    faq: defaultFaq,
    relatedSlugs: ["agenda-facil", "rotina-facil", "project-flow"],
  },
  {
    id: "prd_project_flow_001",
    slug: "project-flow",
    name: "Project Flow",
    shortName: "Flow",
    shortDescription:
      "Fluxos de projetos com etapas, contexto e progresso visível.",
    longDescription:
      "Project Flow organiza entregas, dependências e marcos de projetos em uma visão preparada para operações multidisciplinares.",
    category: "Engenharia",
    icon: "ruler",
    coverImage: productCoverAssets.projectFlow,
    gallery: createGallery("Project Flow"),
    version: "0.6.0",
    status: "Em breve",
    supportedSystems: ["Web", "Windows"],
    downloads: createDownloads(["Web", "Windows"]),
    features: [
      "Etapas de projeto",
      "Dependências",
      "Marcos de entrega",
      "Visão operacional",
    ],
    benefits: [
      "Mais previsibilidade",
      "Menos desalinhamento",
      "Controle de etapas",
      "Histórico de decisões",
    ],
    plans: defaultPlans,
    tags: ["projetos", "engenharia", "entregas"],
    order: 6,
    featured: false,
    popularity: 84,
    lastUpdated: "2026-07-01",
    workflow: [
      "Estruture o projeto",
      "Defina etapas",
      "Acompanhe dependências",
      "Monitore entregas",
    ],
    useCases: [
      "Projetos de engenharia",
      "Implantações",
      "Obras e entregas técnicas",
      "Planejamento de escopo",
    ],
    targetAudience: [
      "Engenheiros",
      "Coordenadores",
      "Gestores de projeto",
      "Equipes técnicas",
    ],
    updateHistory: createUpdateHistory("0.6.0", "Conceito em desenvolvimento"),
    faq: defaultFaq,
    relatedSlugs: ["planner", "inspector", "task-control"],
  },
  {
    id: "prd_task_control_001",
    slug: "task-control",
    name: "Task Control",
    shortName: "Tasks",
    shortDescription:
      "Controle direto de tarefas, responsáveis e execução diária.",
    longDescription:
      "Task Control centraliza demandas operacionais e ajuda equipes a acompanhar responsáveis, status e execução sem criar complexidade desnecessária.",
    category: "Gestão",
    icon: "chart",
    coverImage: productCoverAssets.taskControl,
    gallery: createGallery("Task Control"),
    version: "0.8.4",
    status: "Beta",
    supportedSystems: ["Android", "Web", "Windows"],
    downloads: createDownloads(["Android", "Web", "Windows"]),
    features: [
      "Tarefas por responsável",
      "Status de execução",
      "Priorização",
      "Visão de pendências",
    ],
    benefits: [
      "Mais controle diário",
      "Menos tarefas perdidas",
      "Clareza de responsáveis",
      "Gestão simples",
    ],
    plans: defaultPlans,
    tags: ["tarefas", "controle", "responsáveis"],
    order: 7,
    featured: false,
    popularity: 88,
    lastUpdated: "2026-06-15",
    workflow: [
      "Cadastre demandas",
      "Defina responsáveis",
      "Acompanhe status",
      "Resolva pendências",
    ],
    useCases: [
      "Controle operacional",
      "Gestão de demandas",
      "Acompanhamento de equipe",
      "Rotinas administrativas",
    ],
    targetAudience: [
      "Gestores",
      "Equipes operacionais",
      "Administradores",
      "Pequenos negócios",
    ],
    updateHistory: createUpdateHistory("0.8.4", "Beta operacional"),
    faq: defaultFaq,
    relatedSlugs: ["rotina-facil", "planner", "agenda-facil"],
  },
  {
    id: "prd_field_notes_001",
    slug: "field-notes",
    name: "Field Notes",
    shortName: "Notes",
    shortDescription:
      "Notas de campo organizadas para registrar contexto onde ele acontece.",
    longDescription:
      "Field Notes permite capturar observações rápidas, registros de campo e contexto operacional em uma experiência leve e preparada para colaboração futura.",
    category: "Utilidades",
    icon: "message",
    coverImage: productCoverAssets.fieldNotes,
    gallery: createGallery("Field Notes"),
    version: "1.0.3",
    status: "Disponível",
    supportedSystems: ["Android", "iOS", "Web"],
    downloads: createDownloads(["Android", "iOS", "Web"]),
    features: [
      "Notas rápidas",
      "Organização por contexto",
      "Registro de campo",
      "Consulta simples",
    ],
    benefits: [
      "Menos perda de informação",
      "Mais contexto registrado",
      "Uso rápido em campo",
      "Base para relatórios",
    ],
    plans: defaultPlans,
    tags: ["campo", "notas", "registros"],
    order: 8,
    featured: false,
    popularity: 82,
    lastUpdated: "2026-05-30",
    workflow: [
      "Capture a nota",
      "Organize por contexto",
      "Consulte quando necessário",
      "Evolua para relatórios",
    ],
    useCases: [
      "Anotações de campo",
      "Registros técnicos",
      "Observações rápidas",
      "Acompanhamento informal",
    ],
    targetAudience: [
      "Equipes de campo",
      "Técnicos",
      "Engenheiros",
      "Consultores",
    ],
    updateHistory: createUpdateHistory("1.0.3", "Versão de apresentação"),
    faq: defaultFaq,
    relatedSlugs: ["inspector", "checklist-facil", "project-flow"],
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

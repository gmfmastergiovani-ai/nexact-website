import type {
  Company,
  DocumentationEntry,
  Download,
  Feedback,
  License,
  NexactApp,
  Notification,
  Plan,
  Subscription,
  User,
} from "@/server/domain";

const timestamp = "2026-07-10T00:00:00.000Z";

const base = {
  createdAt: timestamp,
  createdBy: null,
  status: "active",
  updatedAt: timestamp,
  updatedBy: null,
} as const;

export const mockCompanies: readonly Company[] = [
  {
    ...base,
    id: "company-nexact-demo",
    name: "NEXACT Demo Workspace",
    size: "small",
    slug: "nexact-demo-workspace",
  },
];

export const mockUsers: readonly User[] = [
  {
    ...base,
    id: "user-demo-owner",
    companyId: "company-nexact-demo",
    email: "giovanni@nexact.demo",
    emailVerifiedAt: timestamp,
    fullName: "Giovanni Oliveira",
    lastLoginAt: timestamp,
    roles: ["owner", "admin"],
    twoFactorEnabled: false,
  },
];

export const mockApps: readonly NexactApp[] = [
  {
    ...base,
    id: "app-agenda-facil",
    availability: "available",
    category: "agenda",
    description:
      "Aplicativo do Fácil Life para organização de agenda, compromissos, prazos e lembretes.",
    iconAssetId: "NXT-APP-000001",
    name: "Agenda Fácil",
    shortName: "Agenda",
    slug: "agenda-facil",
    supportedPlatforms: ["android", "ios", "web"],
    tags: ["agenda", "facil-life", "compromissos"],
    version: "1.0.0",
  },
  {
    ...base,
    id: "app-rotina-facil",
    availability: "available",
    category: "routine",
    description:
      "Aplicativo do Fácil Life para transformar atividades recorrentes em rotinas digitais acompanháveis.",
    iconAssetId: "NXT-APP-000002",
    name: "Rotina Fácil",
    shortName: "Rotina",
    slug: "rotina-facil",
    supportedPlatforms: ["android", "ios", "web"],
    tags: ["rotina", "facil-life", "recorrencia"],
    version: "1.0.0",
  },
  {
    ...base,
    id: "app-checklist-facil",
    availability: "available",
    category: "checklist",
    description:
      "Aplicativo do Fácil Pro para checklists digitais, execução padronizada e rastreabilidade.",
    iconAssetId: "NXT-APP-000005",
    name: "Checklist Fácil",
    shortName: "Checklist",
    slug: "checklist-facil",
    supportedPlatforms: ["web", "windows"],
    tags: ["checklist", "facil-pro", "qualidade"],
    version: "1.4.0",
  },
  {
    ...base,
    id: "app-inventario-facil",
    availability: "preview",
    category: "inventory",
    description:
      "Aplicativo do Fácil Pro para controle de itens, ativos, materiais e conferências operacionais.",
    iconAssetId: "NXT-APP-000003",
    name: "Inventário Fácil",
    shortName: "Inventário",
    slug: "inventario-facil",
    supportedPlatforms: ["android", "ios", "web"],
    tags: ["inventario", "facil-pro", "ativos"],
    version: "0.8.0",
  },
  {
    ...base,
    id: "app-obras-facil",
    availability: "planned",
    category: "construction",
    description:
      "Aplicativo do Fácil Pro para acompanhamento de obras, etapas, ocorrências e registros de campo.",
    iconAssetId: "NXT-APP-000004",
    name: "Obras Fácil",
    shortName: "Obras",
    slug: "obras-facil",
    supportedPlatforms: ["web"],
    tags: ["obras", "facil-pro", "campo"],
    version: "0.4.0",
  },
  {
    ...base,
    id: "app-financeiro-facil",
    availability: "planned",
    category: "finance",
    description:
      "Aplicativo do Fácil Pro para organização de entradas, saídas e visão financeira básica.",
    iconAssetId: "NXT-APP-000006",
    name: "Financeiro Fácil",
    shortName: "Financeiro",
    slug: "financeiro-facil",
    supportedPlatforms: ["web"],
    tags: ["financeiro", "facil-pro", "gestao"],
    version: "0.3.0",
  },
  {
    ...base,
    id: "app-nexactcad",
    availability: "preview",
    category: "engineering",
    description:
      "Produto profissional de CAD integrado à infraestrutura central da Plataforma NEXACT.",
    iconAssetId: null,
    name: "NexactCAD",
    shortName: "NexactCAD",
    slug: "nexactcad",
    supportedPlatforms: ["windows"],
    tags: ["nexactcad", "desktop", "licenciamento", "configuracao-remota"],
    version: "0.2.0",
  },
];

export const mockPlans: readonly Plan[] = [
  {
    ...base,
    id: "plan-free",
    appLimit: 1,
    description: "Plano inicial para validação e uso individual.",
    features: ["Acesso limitado", "Suporte comunitário"],
    name: "Gratuito",
    priceCents: 0,
    tier: "free",
  },
  {
    ...base,
    id: "plan-premium",
    appLimit: null,
    description: "Plano para profissionais e pequenas equipes.",
    features: ["Todos os apps", "Suporte prioritário", "Atualizações"],
    name: "Premium",
    priceCents: null,
    tier: "premium",
  },
];

export const mockLicenses: readonly License[] = [
  {
    ...base,
    id: "license-premium-demo",
    appId: "app-checklist-facil",
    companyId: "company-nexact-demo",
    deviceLimit: 5,
    expiresAt: "2026-12-31T23:59:59.000Z",
    licenseStatus: "trial",
    planId: "plan-premium",
    seats: 5,
    userId: "user-demo-owner",
  },
];

export const mockSubscriptions: readonly Subscription[] = [
  {
    ...base,
    id: "subscription-demo",
    companyId: "company-nexact-demo",
    currentPeriodEndsAt: "2026-12-31T23:59:59.000Z",
    externalProvider: "manual",
    externalSubscriptionId: null,
    planId: "plan-premium",
    subscriptionStatus: "trialing",
  },
];

export const mockFeedbacks: readonly Feedback[] = [
  {
    ...base,
    id: "feedback-demo-001",
    appId: "app-agenda-facil",
    architecture: "x64",
    attachments: [],
    authorId: "user-demo-owner",
    category: "suggestion",
    channel: "beta",
    description: "Adicionar lembretes inteligentes por prioridade.",
    language: "pt-BR",
    platform: "web",
    priority: "medium",
    productVersion: "1.0.0-beta",
    statusLabel: "in-review",
    title: "Lembretes inteligentes",
  },
];

export const mockDownloads: readonly Download[] = [
  {
    ...base,
    id: "download-checklist-web",
    appId: "app-checklist-facil",
    checksum: null,
    fileAssetId: null,
    platform: "web",
    releaseNotes: "Versão de demonstração preparada.",
    statusLabel: "prepared",
    version: "1.4.0",
  },
];

export const mockDocumentation: readonly DocumentationEntry[] = [
  {
    ...base,
    id: "doc-first-steps",
    appId: null,
    contentSource: null,
    excerpt: "Guia inicial preparado para publicação futura.",
    locale: "pt-BR",
    slug: "primeiros-passos",
    title: "Primeiros passos",
    type: "guide",
  },
];

export const mockNotifications: readonly Notification[] = [
  {
    ...base,
    id: "notification-demo",
    category: "system",
    message: "Infraestrutura mock do backend preparada.",
    readAt: null,
    title: "Ambiente preparado",
    userId: "user-demo-owner",
  },
];

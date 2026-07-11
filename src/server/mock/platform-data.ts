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
      "Aplicativo inteligente para organização de agenda, rotina e compromissos.",
    iconAssetId: "NXT-APP-000001",
    name: "Agenda Fácil",
    shortName: "Agenda",
    slug: "agenda-facil",
    supportedPlatforms: ["android", "ios", "web"],
    tags: ["agenda", "produtividade", "rotina"],
    version: "1.0.0",
  },
  {
    ...base,
    id: "app-checklist-facil",
    availability: "available",
    category: "checklist",
    description:
      "Checklists digitais para execução, inspeção e padronização de processos.",
    iconAssetId: "NXT-APP-000005",
    name: "Checklist Fácil",
    shortName: "Checklist",
    slug: "checklist-facil",
    supportedPlatforms: ["web", "windows"],
    tags: ["checklist", "inspeções", "qualidade"],
    version: "1.4.0",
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
    attachments: [],
    authorId: "user-demo-owner",
    description: "Adicionar lembretes inteligentes por prioridade.",
    priority: "medium",
    statusLabel: "triage",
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

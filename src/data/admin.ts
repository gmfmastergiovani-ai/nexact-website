import type { LandingIconName } from "@/data/landing";

export type AdminNavItem = {
  description: string;
  href: string;
  icon: LandingIconName;
  label: string;
  permission: string;
};

export type AdminMetric = {
  delta: string;
  icon: LandingIconName;
  label: string;
  tone: "brand" | "success" | "warning" | "danger";
  value: string;
};

export type AdminModule = {
  actions: readonly string[];
  description: string;
  href: string;
  icon: LandingIconName;
  kpis: readonly string[];
  label: string;
  permission: string;
  status: "Operacional" | "Preparado" | "Atenção";
};

export type AdminTableRow = {
  id: string;
  name: string;
  meta: string;
  owner: string;
  status: string;
};

export const adminProfile = {
  name: "Equipe NEXACT",
  email: "admin@nexact.demo",
  role: "Administrador",
  workspace: "NEXACT Operations",
} as const;

export const adminNavigation: readonly AdminNavItem[] = [
  {
    description: "Visão executiva",
    href: "/admin/dashboard",
    icon: "chart",
    label: "Dashboard",
    permission: "admin:read",
  },
  {
    description: "Contas e sessões",
    href: "/admin/users",
    icon: "message",
    label: "Usuários",
    permission: "admin:write",
  },
  {
    description: "Perfis e permissões",
    href: "/admin/roles",
    icon: "shield",
    label: "Perfis",
    permission: "admin:write",
  },
  {
    description: "Catálogo e versões",
    href: "/admin/apps",
    icon: "layers",
    label: "Aplicativos",
    permission: "apps:write",
  },
  {
    description: "Ativação e histórico",
    href: "/admin/licenses",
    icon: "check",
    label: "Licenças",
    permission: "licenses:write",
  },
  {
    description: "Preços e recursos",
    href: "/admin/plans",
    icon: "ruler",
    label: "Planos",
    permission: "admin:write",
  },
  {
    description: "Stripe, PIX e recorrência",
    href: "/admin/payments",
    icon: "bolt",
    label: "Pagamentos",
    permission: "admin:write",
  },
  {
    description: "Instaladores e releases",
    href: "/admin/downloads",
    icon: "refresh",
    label: "Downloads",
    permission: "apps:write",
  },
  {
    description: "Landing, banners e docs",
    href: "/admin/content",
    icon: "spark",
    label: "Conteúdo",
    permission: "admin:write",
  },
  {
    description: "Publicações",
    href: "/admin/blog",
    icon: "message",
    label: "Blog",
    permission: "admin:write",
  },
  {
    description: "FAQ e tutoriais",
    href: "/admin/help-center",
    icon: "search",
    label: "Help Center",
    permission: "admin:write",
  },
  {
    description: "Triagem beta",
    href: "/admin/feedback",
    icon: "message",
    label: "Feedback",
    permission: "feedback:read",
  },
  {
    description: "Push, e-mail e sistema",
    href: "/admin/notifications",
    icon: "refresh",
    label: "Notificações",
    permission: "admin:write",
  },
  {
    description: "Métricas e retenção",
    href: "/admin/analytics",
    icon: "chart",
    label: "Analytics",
    permission: "admin:read",
  },
  {
    description: "Eventos e erros",
    href: "/admin/logs",
    icon: "search",
    label: "Logs",
    permission: "admin:read",
  },
  {
    description: "Rastro administrativo",
    href: "/admin/audit",
    icon: "shield",
    label: "Auditoria",
    permission: "admin:read",
  },
  {
    description: "Assistente e automações",
    href: "/admin/ai",
    icon: "spark",
    label: "IA",
    permission: "admin:write",
  },
  {
    description: "Ambiente e flags",
    href: "/admin/settings",
    icon: "ruler",
    label: "Configurações",
    permission: "admin:write",
  },
] as const;

export const adminMetrics: readonly AdminMetric[] = [
  {
    delta: "+12% esta semana",
    icon: "message",
    label: "Usuários ativos",
    tone: "brand",
    value: "128",
  },
  {
    delta: "24 novos",
    icon: "spark",
    label: "Novos cadastros",
    tone: "success",
    value: "42",
  },
  {
    delta: "93% saudáveis",
    icon: "check",
    label: "Licenças ativas",
    tone: "success",
    value: "86",
  },
  {
    delta: "sandbox",
    icon: "chart",
    label: "Receita estimada",
    tone: "brand",
    value: "R$ 12,4k",
  },
  {
    delta: "+31 downloads",
    icon: "bolt",
    label: "Downloads",
    tone: "warning",
    value: "349",
  },
  {
    delta: "7 críticos",
    icon: "refresh",
    label: "Feedbacks",
    tone: "danger",
    value: "58",
  },
] as const;

export const adminModules: readonly AdminModule[] = adminNavigation
  .filter((item) => item.href !== "/admin/dashboard")
  .map((item) => ({
    actions: [
      "Pesquisar e filtrar registros",
      "Criar, editar e arquivar",
      "Auditar alterações críticas",
    ],
    description: item.description,
    href: item.href,
    icon: item.icon,
    kpis: ["Dados reais via API", "RBAC preparado", "Histórico auditável"],
    label: item.label,
    permission: item.permission,
    status:
      item.href.includes("payments") || item.href.includes("ai")
        ? "Preparado"
        : "Operacional",
  }));

export const adminRows: readonly AdminTableRow[] = [
  {
    id: "adm-001",
    meta: "Fácil Life · disponível",
    name: "Agenda Fácil",
    owner: "Ecossistema Fácil",
    status: "Operacional",
  },
  {
    id: "adm-002",
    meta: "Fácil Life · disponível",
    name: "Rotina Fácil",
    owner: "Ecossistema Fácil",
    status: "Operacional",
  },
  {
    id: "adm-003",
    meta: "Fácil Pro · disponível",
    name: "Checklist Fácil",
    owner: "Ecossistema Fácil",
    status: "Operacional",
  },
  {
    id: "adm-004",
    meta: "Fácil Pro · preview",
    name: "Inventário Fácil",
    owner: "Ecossistema Fácil",
    status: "Atenção",
  },
  {
    id: "adm-005",
    meta: "Sandbox · preparado",
    name: "Pagamentos",
    owner: "Financeiro",
    status: "Preparado",
  },
  {
    id: "adm-006",
    meta: "IA · classificação",
    name: "Feedback Intelligence",
    owner: "AI Ops",
    status: "Preparado",
  },
] as const;

export const adminEvents = [
  "LicenseActivated · Checklist Fácil · há 12 min",
  "FeedbackCreated · Agenda Fácil · há 28 min",
  "AppPreviewUpdated · Inventário Fácil · há 42 min",
  "UserCreated · Cliente Beta · há 1 h",
  "AppDownloaded · Checklist Fácil Web · há 2 h",
] as const;

export const adminPermissions = [
  ["Administrador", "Acesso total ao ecossistema, configurações e auditoria."],
  ["Cliente", "Acesso limitado aos próprios recursos e licenças."],
  ["Beta Tester", "Feedbacks, apps beta e histórico de participação."],
  ["Suporte", "Leitura operacional, feedbacks e atendimento."],
  ["Desenvolvedor", "Apps, downloads, logs técnicos e integrações."],
] as const;

export const aiCapabilities = [
  "Assistente Administrativo",
  "Sugestões Inteligentes",
  "Resumos automáticos",
  "Classificação de Feedbacks",
  "Pesquisa semântica",
  "Base de Conhecimento",
  "Automações futuras",
] as const;

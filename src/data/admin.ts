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
  meta: string;
  name: string;
  owner: string;
  status: string;
};

export const adminProfile = {
  name: "Equipe NEXACT",
  email: "admin@nexact.com.br",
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
    description: "Contas, sessões e NEXACT ID",
    href: "/admin/users",
    icon: "message",
    label: "Usuários",
    permission: "users:administer",
  },
  {
    description: "Empresas e workspaces",
    href: "/admin/organizations",
    icon: "layers",
    label: "Organizações",
    permission: "organizations:administer",
  },
  {
    description: "Perfis e permissões",
    href: "/admin/roles",
    icon: "shield",
    label: "Perfis",
    permission: "iam:administer",
  },
  {
    description: "Catálogo, versões e produtos",
    href: "/admin/products",
    icon: "layers",
    label: "Produtos",
    permission: "products:administer",
  },
  {
    description: "Catálogo legado e aplicativos",
    href: "/admin/apps",
    icon: "layers",
    label: "Aplicativos",
    permission: "products:administer",
  },
  {
    description: "Ativação, vigência e histórico",
    href: "/admin/licenses",
    icon: "check",
    label: "Licenças",
    permission: "licenses:administer",
  },
  {
    description: "Autorizações e máquinas",
    href: "/admin/devices",
    icon: "shield",
    label: "Dispositivos",
    permission: "devices:view",
  },
  {
    description: "Preços e recursos",
    href: "/admin/plans",
    icon: "ruler",
    label: "Planos",
    permission: "catalog:administer",
  },
  {
    description: "Stripe, PIX e recorrência",
    href: "/admin/payments",
    icon: "bolt",
    label: "Pagamentos",
    permission: "licenses:administer",
  },
  {
    description: "Instaladores e releases",
    href: "/admin/downloads",
    icon: "refresh",
    label: "Downloads",
    permission: "downloads:administer",
  },
  {
    description: "Versões, canais e publicação",
    href: "/admin/releases",
    icon: "refresh",
    label: "Releases",
    permission: "releases:administer",
  },
  {
    description: "Landing, banners e docs",
    href: "/admin/content",
    icon: "spark",
    label: "Conteúdo",
    permission: "content:publish",
  },
  {
    description: "Publicações",
    href: "/admin/blog",
    icon: "message",
    label: "Blog",
    permission: "content:publish",
  },
  {
    description: "FAQ e tutoriais",
    href: "/admin/help-center",
    icon: "search",
    label: "Help Center",
    permission: "content:publish",
  },
  {
    description: "Triagem beta",
    href: "/admin/feedback",
    icon: "message",
    label: "Feedback",
    permission: "feedback:read",
  },
  {
    description: "Interest List e Pilot Batch 01",
    href: "/admin/founders",
    icon: "spark",
    label: "Founders",
    permission: "admin:write",
  },
  {
    description: "Push, e-mail e sistema",
    href: "/admin/notifications",
    icon: "refresh",
    label: "Notificações",
    permission: "notifications:administer",
  },
  {
    description: "Métricas e retenção",
    href: "/admin/analytics",
    icon: "chart",
    label: "Analytics",
    permission: "analytics:view",
  },
  {
    description: "Opt-in, diagnóstico e crashes",
    href: "/admin/telemetry",
    icon: "chart",
    label: "Telemetria",
    permission: "telemetry:view",
  },
  {
    description: "Eventos e erros",
    href: "/admin/logs",
    icon: "search",
    label: "Logs",
    permission: "audit:view",
  },
  {
    description: "Rastro administrativo",
    href: "/admin/audit",
    icon: "shield",
    label: "Auditoria",
    permission: "audit:view",
  },
  {
    description: "Assistente e automações",
    href: "/admin/ai",
    icon: "spark",
    label: "IA",
    permission: "ai:administer",
  },
  {
    description: "Ambiente e flags",
    href: "/admin/settings",
    icon: "ruler",
    label: "Configurações",
    permission: "settings:configure",
  },
] as const;

export const adminMetrics: readonly AdminMetric[] = [
  {
    delta: "via /api/admin/overview",
    icon: "message",
    label: "Usuários cadastrados",
    tone: "brand",
    value: "0",
  },
  {
    delta: "ativos no banco central",
    icon: "spark",
    label: "Usuários ativos",
    tone: "success",
    value: "0",
  },
  {
    delta: "catálogo NEXACT",
    icon: "chart",
    label: "Produtos cadastrados",
    tone: "brand",
    value: "0",
  },
  {
    delta: "por tipo e status",
    icon: "check",
    label: "Licenças",
    tone: "success",
    value: "0",
  },
  {
    delta: "autorizados",
    icon: "bolt",
    label: "Dispositivos ativos",
    tone: "warning",
    value: "0",
  },
  {
    delta: "triagem beta",
    icon: "refresh",
    label: "Feedbacks",
    tone: "danger",
    value: "0",
  },
] as const;

export const adminModules: readonly AdminModule[] = adminNavigation
  .filter((item) => item.href !== "/admin/dashboard")
  .map((item) => ({
    actions: [
      "Pesquisar e filtrar registros",
      "Executar operações essenciais por API",
      "Registrar alterações críticas em auditoria",
    ],
    description: item.description,
    href: item.href,
    icon: item.icon,
    kpis: [
      "Dados via APIs centrais",
      "RBAC administrativo",
      "Histórico auditável",
    ],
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
    meta: "NEXACT ID · autenticação",
    name: "Usuários",
    owner: "Platform Core",
    status: "Operacional",
  },
  {
    id: "adm-002",
    meta: "Licenças · validação server-side",
    name: "Licenciamento",
    owner: "Licensing Core",
    status: "Operacional",
  },
  {
    id: "adm-003",
    meta: "Dispositivos · NexactCAD",
    name: "Dispositivos",
    owner: "Device Core",
    status: "Operacional",
  },
  {
    id: "adm-004",
    meta: "Produtos · ecossistema",
    name: "Produtos",
    owner: "NEXACT Platform",
    status: "Operacional",
  },
] as const;

export const adminEvents = [
  "AdminOverviewRequested · API administrativa",
  "LicenseValidated · Licensing Core",
  "DeviceRegistered · Device Core",
  "UserAuthenticated · NEXACT ID",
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

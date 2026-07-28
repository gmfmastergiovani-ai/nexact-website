import type { LandingIconName } from "@/data/landing";

export type ClientNavItem = {
  description: string;
  href: string;
  icon: LandingIconName;
  label: string;
};

export type ClientApp = {
  id: string;
  icon: LandingIconName;
  lastUpdated: string;
  license: string;
  name: string;
  slug: string;
  status: "Ativo" | "Beta" | "Em breve";
  version: string;
};

export type ClientLicense = {
  devices: string;
  history: readonly string[];
  id: string;
  plan: "Gratuito" | "Premium" | "Empresarial";
  status: "Ativa" | "Avaliação" | "Pendente";
  validUntil: string;
};

export type ClientDownload = {
  app: string;
  platform: "Android" | "iOS" | "Windows" | "macOS" | "Linux" | "Web";
  status: "Disponível" | "Preparado" | "Em breve";
  version: string;
};

export type ClientNotification = {
  category: "Sistema" | "Atualizações" | "Aplicativos" | "Feedback" | "Conta";
  description: string;
  id: string;
  read: boolean;
  title: string;
};

export type ClientFeedback = {
  app: string;
  id: string;
  status: "Recebido" | "Em análise" | "Respondido";
  title: string;
  updatedAt: string;
};

export const clientProfile = {
  name: "Giovanni Oliveira",
  email: "giovanni@nexact.demo",
  company: "NEXACT Demo Workspace",
  role: "Administrador da conta",
  plan: "Premium",
  security: "2FA preparado",
} as const;

export const clientNavigation: readonly ClientNavItem[] = [
  {
    href: "/cliente/dashboard",
    label: "Dashboard",
    description: "Visão geral da conta",
    icon: "chart",
  },
  {
    href: "/cliente/perfil",
    label: "Meu Perfil",
    description: "Dados pessoais e preferências",
    icon: "message",
  },
  {
    href: "/cliente/conta",
    label: "Minha Conta",
    description: "Acesso, sessão e segurança",
    icon: "shield",
  },
  {
    href: "/cliente/apps",
    label: "Meus Aplicativos",
    description: "Apps disponíveis",
    icon: "layers",
  },
  {
    href: "/cliente/licencas",
    label: "Minhas Licenças",
    description: "Planos e validade",
    icon: "check",
  },
  {
    href: "/cliente/downloads",
    label: "Downloads",
    description: "Instaladores e web apps",
    icon: "bolt",
  },
  {
    href: "/cliente/feedback",
    label: "Feedback Beta",
    description: "Histórico e respostas",
    icon: "spark",
  },
  {
    href: "/cliente/notificacoes",
    label: "Notificações",
    description: "Centro de comunicação",
    icon: "refresh",
  },
  {
    href: "/cliente/documentacao",
    label: "Documentação",
    description: "Guias e referências",
    icon: "ruler",
  },
  {
    href: "/cliente/ajuda",
    label: "Central de Ajuda",
    description: "FAQ, tutoriais e suporte",
    icon: "search",
  },
  {
    href: "/cliente/configuracoes",
    label: "Configurações",
    description: "Tema, idioma e privacidade",
    icon: "refresh",
  },
] as const;

export const clientApps: readonly ClientApp[] = [
  {
    id: "app-agenda-facil",
    name: "Agenda Fácil",
    slug: "agenda-facil",
    icon: "message",
    version: "1.0.0",
    status: "Ativo",
    license: "Premium",
    lastUpdated: "2026-07-09",
  },
  {
    id: "app-rotina-facil",
    name: "Rotina Fácil",
    slug: "rotina-facil",
    icon: "refresh",
    version: "1.0.0",
    status: "Ativo",
    license: "Premium",
    lastUpdated: "2026-07-09",
  },
  {
    id: "app-checklist-facil",
    name: "Checklist Fácil",
    slug: "checklist-facil",
    icon: "check",
    version: "1.4.0",
    status: "Ativo",
    license: "Premium",
    lastUpdated: "2026-07-09",
  },
  {
    id: "app-inventario-facil",
    name: "Inventário Fácil",
    slug: "inventario-facil",
    icon: "layers",
    version: "0.8.0",
    status: "Beta",
    license: "Beta",
    lastUpdated: "2026-07-20",
  },
  {
    id: "app-obras-facil",
    name: "Obras Fácil",
    slug: "obras-facil",
    icon: "ruler",
    version: "0.4.0",
    status: "Em breve",
    license: "Planejado",
    lastUpdated: "2026-07-20",
  },
  {
    id: "app-financeiro-facil",
    name: "Financeiro Fácil",
    slug: "financeiro-facil",
    icon: "chart",
    version: "0.3.0",
    status: "Em breve",
    license: "Planejado",
    lastUpdated: "2026-07-20",
  },
] as const;

export const clientLicenses: readonly ClientLicense[] = [
  {
    id: "lic-free",
    plan: "Gratuito",
    status: "Ativa",
    validUntil: "Sem expiração",
    devices: "1 dispositivo",
    history: ["Criada para acesso inicial", "Preparada para upgrade futuro"],
  },
  {
    id: "lic-premium",
    plan: "Premium",
    status: "Avaliação",
    validUntil: "2026-12-31",
    devices: "Até 5 dispositivos",
    history: ["Avaliação liberada", "Apps principais vinculados"],
  },
  {
    id: "lic-enterprise",
    plan: "Empresarial",
    status: "Pendente",
    validUntil: "Sob consulta",
    devices: "Dispositivos gerenciados",
    history: ["Estrutura preparada", "Contrato futuro necessário"],
  },
] as const;

export const clientDownloads: readonly ClientDownload[] = [
  {
    app: "Agenda Fácil",
    platform: "Android",
    status: "Preparado",
    version: "1.0.0",
  },
  {
    app: "Agenda Fácil",
    platform: "iOS",
    status: "Preparado",
    version: "1.0.0",
  },
  {
    app: "Checklist Fácil",
    platform: "Web",
    status: "Disponível",
    version: "1.4.0",
  },
  {
    app: "Checklist Fácil",
    platform: "Windows",
    status: "Preparado",
    version: "1.4.0",
  },
  {
    app: "Inventário Fácil",
    platform: "macOS",
    status: "Em breve",
    version: "0.8.0",
  },
  {
    app: "Obras Fácil",
    platform: "Linux",
    status: "Em breve",
    version: "0.4.0",
  },
] as const;

export const clientNotifications: readonly ClientNotification[] = [
  {
    id: "ntf-system-001",
    category: "Sistema",
    title: "Portal do Cliente preparado",
    description: "A área autenticada está estruturada com dados simulados.",
    read: false,
  },
  {
    id: "ntf-update-001",
    category: "Atualizações",
    title: "Checklist Fácil v1.4.0",
    description: "Nova apresentação de versão disponível no catálogo.",
    read: false,
  },
  {
    id: "ntf-app-001",
    category: "Aplicativos",
    title: "Inventário Fácil em Preview",
    description: "Aplicativo preparado para acompanhamento e evolução futura.",
    read: true,
  },
  {
    id: "ntf-feedback-001",
    category: "Feedback",
    title: "Feedback recebido",
    description: "Seu histórico beta está pronto para integração real.",
    read: true,
  },
  {
    id: "ntf-account-001",
    category: "Conta",
    title: "Segurança preparada",
    description:
      "2FA e sessão persistente estão modelados para backend futuro.",
    read: true,
  },
] as const;

export const clientFeedbacks: readonly ClientFeedback[] = [
  {
    id: "fb-001",
    app: "Agenda Fácil",
    title: "Sugestão de lembretes inteligentes",
    status: "Em análise",
    updatedAt: "2026-07-08",
  },
  {
    id: "fb-002",
    app: "Checklist Fácil",
    title: "Campo para observações por etapa",
    status: "Respondido",
    updatedAt: "2026-07-05",
  },
  {
    id: "fb-003",
    app: "Rotina Fácil",
    title: "Visualização semanal simplificada",
    status: "Recebido",
    updatedAt: "2026-07-02",
  },
] as const;

export const authArchitecture = [
  "Login por e-mail e senha",
  "Cadastro de nova conta",
  "Recuperação de senha",
  "Confirmação de e-mail",
  "Autenticação em duas etapas",
  "Sessão persistente",
  "Controle de acesso por perfil",
] as const;

export const helpTopics = [
  "Primeiros passos",
  "Instalação e downloads",
  "Licenças e planos",
  "Segurança da conta",
  "Feedback Beta",
  "Documentação de aplicativos",
] as const;

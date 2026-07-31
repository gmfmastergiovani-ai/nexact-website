export type Phase2ModuleStatus = "existing" | "prepared" | "future";

export type Phase2ModuleId =
  | "backend"
  | "apis"
  | "database"
  | "identity"
  | "admin"
  | "products"
  | "licensing"
  | "devices"
  | "downloads"
  | "updates"
  | "feedback"
  | "telemetry";

export type Phase2Module = {
  id: Phase2ModuleId;
  name: string;
  status: Phase2ModuleStatus;
  purpose: string;
  initialConsumer: "NexactCAD" | "NEXACT Platform";
  existingAnchors: readonly string[];
  futureCapabilities: readonly string[];
  publicExperienceImpact: "none";
};

export const phase2Boundaries = {
  preservePublicRoutes: true,
  preserveSeo: true,
  preserveNavigation: true,
  backendCanGrowIndependently: true,
  initialProductConsumer: "NexactCAD",
  sharedEcosystemTarget: "Todos os produtos atuais e futuros da NEXACT",
} as const;

export const phase2Modules: readonly Phase2Module[] = [
  {
    id: "backend",
    name: "Backend compartilhado",
    status: "existing",
    purpose:
      "Centralizar domínios, serviços, repositories, eventos, segurança e observabilidade da plataforma.",
    initialConsumer: "NEXACT Platform",
    existingAnchors: ["src/server", "src/server/services", "src/server/domain"],
    futureCapabilities: [
      "workers assíncronos",
      "filas de eventos",
      "jobs agendados",
      "integrações por produto",
    ],
    publicExperienceImpact: "none",
  },
  {
    id: "apis",
    name: "APIs da Plataforma",
    status: "existing",
    purpose:
      "Organizar endpoints REST por domínio, preservando a separação entre rotas públicas, autenticadas, admin e internas.",
    initialConsumer: "NexactCAD",
    existingAnchors: ["src/app/api/v1", "src/app/api/health"],
    futureCapabilities: [
      "versionamento v2",
      "webhooks",
      "rate limit por produto",
      "contratos OpenAPI",
    ],
    publicExperienceImpact: "none",
  },
  {
    id: "database",
    name: "Banco de Dados Central",
    status: "existing",
    purpose:
      "Sustentar usuários, produtos, licenças, feedbacks, downloads, auditoria e módulos futuros com PostgreSQL, Supabase e Prisma.",
    initialConsumer: "NEXACT Platform",
    existingAnchors: ["prisma/schema.prisma", "src/server/database"],
    futureCapabilities: [
      "migrations evolutivas",
      "multiempresa",
      "auditoria avançada",
      "retenção por domínio",
    ],
    publicExperienceImpact: "none",
  },
  {
    id: "identity",
    name: "NEXACT ID",
    status: "prepared",
    purpose:
      "Preparar identidade única para autenticação, sessão persistente, preferências, dispositivos e acesso aos produtos.",
    initialConsumer: "NexactCAD",
    existingAnchors: ["src/server/auth", "src/server/supabase"],
    futureCapabilities: [
      "login real por produto",
      "OAuth",
      "2FA",
      "controle de sessões",
    ],
    publicExperienceImpact: "none",
  },
  {
    id: "admin",
    name: "NEXACT Admin",
    status: "existing",
    purpose:
      "Manter a área administrativa como superfície de operação para usuários, produtos, licenças, feedback, downloads e auditoria.",
    initialConsumer: "NEXACT Platform",
    existingAnchors: ["src/app/admin", "src/components/admin"],
    futureCapabilities: [
      "CRUDs reais",
      "permissões granulares",
      "painéis por produto",
      "aprovação de releases",
    ],
    publicExperienceImpact: "none",
  },
  {
    id: "products",
    name: "Produtos do Ecossistema",
    status: "existing",
    purpose:
      "Gerenciar catálogo, metadados, versões, disponibilidade e relacionamento entre produtos atuais e futuros.",
    initialConsumer: "NexactCAD",
    existingAnchors: ["src/data/products.ts", "src/server/domain/app.ts"],
    futureCapabilities: [
      "catálogo dinâmico",
      "perfis por produto",
      "feature flags",
      "telemetria por aplicativo",
    ],
    publicExperienceImpact: "none",
  },
  {
    id: "licensing",
    name: "Licenciamento",
    status: "existing",
    purpose:
      "Preparar planos, licenças, assinaturas, ativações e revogações por usuário, empresa, produto e dispositivo.",
    initialConsumer: "NexactCAD",
    existingAnchors: [
      "src/server/domain/license.ts",
      "src/server/domain/plan.ts",
    ],
    futureCapabilities: [
      "ativação online",
      "licenças por dispositivo",
      "renovação",
      "limites por plano",
    ],
    publicExperienceImpact: "none",
  },
  {
    id: "devices",
    name: "Gerenciamento de Dispositivos",
    status: "prepared",
    purpose:
      "Registrar dispositivos autorizados para acesso, licenciamento, downloads, atualizações e auditoria.",
    initialConsumer: "NexactCAD",
    existingAnchors: ["src/server/domain/device.ts"],
    futureCapabilities: [
      "fingerprint seguro",
      "ativação e revogação",
      "limites por licença",
      "histórico de acesso",
    ],
    publicExperienceImpact: "none",
  },
  {
    id: "downloads",
    name: "Downloads e Instaladores",
    status: "prepared",
    purpose:
      "Preparar distribuição segura de instaladores, pacotes, checksums, plataformas e canais de publicação.",
    initialConsumer: "NexactCAD",
    existingAnchors: ["src/server/domain/installer.ts", "src/server/storage"],
    futureCapabilities: [
      "links assinados",
      "controle por licença",
      "checksums",
      "histórico de downloads",
    ],
    publicExperienceImpact: "none",
  },
  {
    id: "updates",
    name: "Atualizações",
    status: "prepared",
    purpose:
      "Preparar releases, canais, versões mínimas, changelog e controle de rollout por produto.",
    initialConsumer: "NexactCAD",
    existingAnchors: ["src/server/domain/update.ts"],
    futureCapabilities: [
      "stable/beta/preview",
      "rollout gradual",
      "manifest de atualização",
      "compatibilidade por versão",
    ],
    publicExperienceImpact: "none",
  },
  {
    id: "feedback",
    name: "Feedback",
    status: "existing",
    purpose:
      "Centralizar feedbacks públicos, beta, internos e vinculados a produtos, versões e dispositivos.",
    initialConsumer: "NexactCAD",
    existingAnchors: [
      "src/server/domain/feedback.ts",
      "src/app/api/v1/feedbacks",
    ],
    futureCapabilities: [
      "anexos",
      "triagem admin",
      "classificação por IA",
      "relacionamento com releases",
    ],
    publicExperienceImpact: "none",
  },
  {
    id: "telemetry",
    name: "Telemetria e Diagnóstico",
    status: "existing",
    purpose:
      "Receber sinais técnicos opt-in, relatórios diagnósticos manuais, métricas de desempenho e falhas agregadas sem coletar arquivos ou dados pessoais desnecessários.",
    initialConsumer: "NexactCAD",
    existingAnchors: [
      "src/server/telemetry",
      "src/app/api/v1/telemetry",
      "src/app/admin/telemetry",
    ],
    futureCapabilities: [
      "persistência histórica por produto",
      "correlação com releases",
      "alertas automáticos",
      "dashboards por versão e canal",
    ],
    publicExperienceImpact: "none",
  },
] as const;

export function getPhase2Module(id: Phase2ModuleId) {
  return phase2Modules.find((module) => module.id === id);
}

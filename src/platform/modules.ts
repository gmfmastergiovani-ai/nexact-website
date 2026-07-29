export type PlatformLayer =
  | "institutional-site"
  | "platform-core"
  | "backend"
  | "api"
  | "service"
  | "administration"
  | "shared-resource";

export type PlatformModuleStatus = "active" | "prepared" | "future";

export type PlatformModuleId =
  | "institutional"
  | "platform"
  | "backend"
  | "apis"
  | "services"
  | "admin"
  | "identity"
  | "database"
  | "licensing"
  | "devices"
  | "downloads"
  | "updates"
  | "feedback"
  | "products"
  | "shared";

export type PlatformModuleManifestItem = {
  id: PlatformModuleId;
  layer: PlatformLayer;
  name: string;
  owns: readonly string[];
  status: PlatformModuleStatus;
  summary: string;
};

export const platformModuleManifest: readonly PlatformModuleManifestItem[] = [
  {
    id: "institutional",
    layer: "institutional-site",
    name: "Site Institucional",
    owns: ["src/app", "src/components/marketing", "src/components/products"],
    status: "active",
    summary:
      "Experiência pública, SEO, landing page, catálogo e conteúdo institucional.",
  },
  {
    id: "platform",
    layer: "platform-core",
    name: "Plataforma",
    owns: ["src/platform", "src/modules"],
    status: "active",
    summary:
      "Contratos centrais, manifesto de módulos, governança e limites arquiteturais.",
  },
  {
    id: "backend",
    layer: "backend",
    name: "Backend",
    owns: ["src/server"],
    status: "active",
    summary:
      "Domínios, repositories, serviços, segurança, storage, observabilidade e banco.",
  },
  {
    id: "apis",
    layer: "api",
    name: "APIs",
    owns: ["src/app/api"],
    status: "active",
    summary:
      "Handlers REST versionados para consumo pela plataforma e produtos.",
  },
  {
    id: "services",
    layer: "service",
    name: "Serviços",
    owns: ["src/server/services"],
    status: "active",
    summary:
      "Camada de aplicação por domínio, preparada para troca de persistência.",
  },
  {
    id: "admin",
    layer: "administration",
    name: "NEXACT Admin",
    owns: ["src/app/admin", "src/components/admin", "src/server/admin"],
    status: "active",
    summary: "Painel administrativo, permissões e operação interna.",
  },
  {
    id: "identity",
    layer: "platform-core",
    name: "NEXACT ID",
    owns: ["src/server/auth", "src/server/supabase"],
    status: "prepared",
    summary: "Identidade única, autenticação, sessão e acesso aos produtos.",
  },
  {
    id: "database",
    layer: "backend",
    name: "Banco de Dados Central",
    owns: ["prisma", "src/server/database"],
    status: "active",
    summary: "Prisma, PostgreSQL, Supabase, migrations e seeds.",
  },
  {
    id: "licensing",
    layer: "platform-core",
    name: "Licenciamento",
    owns: ["src/server/domain/license.ts", "src/server/domain/subscription.ts"],
    status: "prepared",
    summary: "Planos, licenças, assinaturas, ativações e revogações.",
  },
  {
    id: "devices",
    layer: "platform-core",
    name: "Gerenciamento de Dispositivos",
    owns: ["src/server/domain/device.ts"],
    status: "prepared",
    summary: "Dispositivos autorizados, confiança, ativação e auditoria.",
  },
  {
    id: "downloads",
    layer: "platform-core",
    name: "Downloads",
    owns: ["src/server/domain/download.ts", "src/server/domain/installer.ts"],
    status: "prepared",
    summary: "Downloads, instaladores, checksums e distribuição segura.",
  },
  {
    id: "updates",
    layer: "platform-core",
    name: "Atualizações",
    owns: ["src/server/domain/update.ts"],
    status: "prepared",
    summary: "Releases, canais, changelog, rollout e compatibilidade.",
  },
  {
    id: "feedback",
    layer: "platform-core",
    name: "Feedback",
    owns: ["src/server/domain/feedback.ts", "src/app/api/v1/feedbacks"],
    status: "active",
    summary: "Feedback público, beta, administrativo e vinculado a produtos.",
  },
  {
    id: "products",
    layer: "platform-core",
    name: "Produtos",
    owns: ["src/data/products.ts", "src/server/domain/app.ts"],
    status: "active",
    summary: "Catálogo, metadados, status, versões e produtos futuros.",
  },
  {
    id: "shared",
    layer: "shared-resource",
    name: "Recursos Compartilhados",
    owns: ["src/lib", "src/types", "src/config", "public/assets"],
    status: "active",
    summary:
      "Utilitários, tipagens comuns, assets, Design System e configurações globais.",
  },
] as const;

export const getPlatformModule = (id: PlatformModuleId) =>
  platformModuleManifest.find((module) => module.id === id);

export const getPlatformModulesByLayer = (layer: PlatformLayer) =>
  platformModuleManifest.filter((module) => module.layer === layer);

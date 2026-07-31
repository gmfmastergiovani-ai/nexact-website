export type DeveloperEndpoint = {
  body?: string;
  category:
    | "Administração"
    | "Dispositivos"
    | "Downloads"
    | "Feedback"
    | "Licenciamento"
    | "NEXACT ID"
    | "Observabilidade"
    | "Organizações"
    | "Produtos"
    | "Releases"
    | "Usuários";
  description: string;
  errorExample: string;
  method: "DELETE" | "GET" | "PATCH" | "POST";
  parameters: readonly string[];
  response: string;
  statusCodes: readonly string[];
  successExample: string;
  url: string;
};

export type DeveloperGuide = {
  description: string;
  href: string;
  steps: readonly string[];
  title: string;
};

export type DeveloperArchitectureItem = {
  description: string;
  items: readonly string[];
  title: string;
};

export const developerPortalMeta = {
  currentVersion: "v1.1",
  description:
    "Documentação técnica oficial da Plataforma NEXACT para integrações, APIs, arquitetura, autenticação, licenciamento e operação.",
  latestUpdatedAt: "2026-07-31",
  title: "Portal do Desenvolvedor NEXACT",
} as const;

export const developerDocVersions = [
  {
    compatibility:
      "SDK NEXACT v1, Feature Flags, Configuração Remota e Sync v1",
    label: "v1.1",
    latest: true,
    notes:
      "SDK oficial, cache offline e configuração remota publicados para integração dos produtos.",
    releasedAt: "2026-07-31",
  },
  {
    compatibility: "Next.js 16, Prisma 7, PostgreSQL/Supabase, NEXACT ID v1",
    label: "v1",
    latest: false,
    notes:
      "Versão oficial inicial do Portal do Desenvolvedor, cobrindo APIs centrais e módulos da Fase 2.",
    releasedAt: "2026-07-30",
  },
  {
    compatibility: "Documentação institucional e arquitetura pública",
    label: "v0",
    latest: false,
    notes:
      "Documentação técnica dispersa em arquivos Markdown antes da consolidação no portal.",
    releasedAt: "2026-07-01",
  },
] as const;

export const developerGuides: readonly DeveloperGuide[] = [
  {
    description:
      "Integração recomendada de produtos por meio do SDK oficial da plataforma.",
    href: "/desenvolvedores/sdk",
    steps: [
      "Inicialize NexactSdk com produto, versão e canal.",
      "Forneça armazenamento e segredo do cofre da plataforma.",
      "Consuma os módulos públicos em vez de chamar endpoints diretamente.",
      "Inicie sincronização em segundo plano e encerre com destroy().",
    ],
    title: "SDK NEXACT",
  },
  {
    description:
      "Sequência recomendada para consumir a plataforma com segurança.",
    href: "/desenvolvedores/guias#primeiros-passos",
    steps: [
      "Obtenha credenciais NEXACT ID.",
      "Use HTTPS e Authorization: Bearer <token>.",
      "Consulte /api/v1 para descobrir módulos disponíveis.",
      "Use /api/v1/openapi.json como contrato técnico.",
      "Registre request id em integrações críticas.",
    ],
    title: "Primeiros passos",
  },
  {
    description: "Fluxo de login, refresh token, logout e sessão persistente.",
    href: "/desenvolvedores/guias#autenticacao",
    steps: [
      "Crie uma conta por /api/v1/nexact-id/register.",
      "Autentique por /api/v1/nexact-id/login.",
      "Renove sessão por /api/v1/nexact-id/session/refresh.",
      "Liste sessões por /api/v1/nexact-id/sessions.",
      "Revogue sessões no logout ou em dispositivos suspeitos.",
    ],
    title: "Fluxo de autenticação",
  },
  {
    description:
      "Como produtos validam planos, recursos, validade e limites de uso.",
    href: "/desenvolvedores/guias#licenciamento",
    steps: [
      "Associe usuário, produto e dispositivo.",
      "Consulte /api/v1/licensing/validate antes de liberar recurso.",
      "Respeite status ACTIVE, TRIAL, EXPIRED, REVOKED e SUSPENDED.",
      "Use assinatura server-side da decisão quando disponível.",
    ],
    title: "Fluxo de licenciamento",
  },
  {
    description:
      "Registro, atualização e revogação de máquinas autorizadas por conta.",
    href: "/desenvolvedores/guias#dispositivos",
    steps: [
      "Gere identificador único do dispositivo no cliente.",
      "Registre em /api/v1/devices.",
      "Atualize último acesso e versão do aplicativo.",
      "Revogue autorização em caso de troca ou risco.",
    ],
    title: "Gerenciamento de dispositivos",
  },
  {
    description:
      "Como releases e downloads devem ser consultados por produtos desktop.",
    href: "/desenvolvedores/guias#atualizacoes",
    steps: [
      "Consulte /api/v1/updates/check.",
      "Use canal Stable, Beta, Preview ou Development.",
      "Leia release notes antes de exibir atualização.",
      "Baixe instaladores pela Central de Downloads.",
    ],
    title: "Fluxo de atualização",
  },
  {
    description:
      "Processo administrativo para publicação, auditoria e operação segura.",
    href: "/desenvolvedores/guias#administrativo",
    steps: [
      "Autentique como perfil administrativo.",
      "Valide IAM/RBAC server-side.",
      "Use APIs /api/admin/* para mutações.",
      "Registre auditoria em alterações críticas.",
    ],
    title: "Fluxo administrativo",
  },
];

export const developerArchitecture: readonly DeveloperArchitectureItem[] = [
  {
    description:
      "A Plataforma NEXACT funciona como núcleo central para identidade, licenciamento, downloads, releases, feedback e administração.",
    items: [
      "Website institucional",
      "NEXACT Admin",
      "Portal do Cliente",
      "APIs Centrais",
      "Banco Central PostgreSQL/Supabase",
      "Serviços de domínio",
    ],
    title: "Visão geral",
  },
  {
    description:
      "Cada módulo possui serviços próprios, rotas versionadas e contratos reutilizáveis para múltiplos produtos.",
    items: [
      "NEXACT ID",
      "IAM/RBAC",
      "Licenciamento",
      "Dispositivos",
      "Downloads e Releases",
      "Observabilidade",
    ],
    title: "Componentes principais",
  },
  {
    description:
      "Autenticação é centralizada no NEXACT ID e autorização é resolvida por IAM/RBAC com papéis, escopos e permissões.",
    items: [
      "JWT",
      "Refresh Token",
      "Sessão persistente",
      "Papéis administrativos",
      "Permissões granulares",
      "Auditoria de decisões críticas",
    ],
    title: "Autenticação e autorização",
  },
  {
    description:
      "O modelo de dados é normalizado, modular e preparado para produtos atuais e futuros.",
    items: [
      "Usuários e organizações",
      "Produtos, planos e licenças",
      "Dispositivos",
      "Feedbacks",
      "Downloads e releases",
      "Logs, métricas e auditoria",
    ],
    title: "Modelo de dados",
  },
];

export const developerApiEndpoints: readonly DeveloperEndpoint[] = [
  {
    body: "{ email, password, fullName }",
    category: "NEXACT ID",
    description: "Cria uma conta NEXACT ID.",
    errorExample: '{ "ok": false, "error": { "code": "CONFLICT" } }',
    method: "POST",
    parameters: ["Nenhum parâmetro de URL."],
    response: "Usuário, sessão e tokens.",
    statusCodes: ["200", "400", "409", "429"],
    successExample: '{ "ok": true, "data": { "user": {}, "tokens": {} } }',
    url: "/api/v1/nexact-id/register",
  },
  {
    body: "{ email, password }",
    category: "NEXACT ID",
    description: "Autentica usuário por e-mail e senha.",
    errorExample: '{ "ok": false, "error": { "code": "UNAUTHORIZED" } }',
    method: "POST",
    parameters: ["Nenhum parâmetro de URL."],
    response: "Perfil autenticado, sessão e par de tokens.",
    statusCodes: ["200", "400", "401", "429"],
    successExample: '{ "ok": true, "data": { "tokenType": "Bearer" } }',
    url: "/api/v1/nexact-id/login",
  },
  {
    body: "{ refreshToken }",
    category: "NEXACT ID",
    description: "Renova uma sessão ativa.",
    errorExample: '{ "ok": false, "error": { "code": "UNAUTHORIZED" } }',
    method: "POST",
    parameters: ["Refresh token válido."],
    response: "Novo access token e refresh token.",
    statusCodes: ["200", "401"],
    successExample: '{ "ok": true, "data": { "tokens": {} } }',
    url: "/api/v1/nexact-id/session/refresh",
  },
  {
    category: "Usuários",
    description: "Lista usuários autorizados para o consumidor atual.",
    errorExample: '{ "ok": false, "error": { "code": "FORBIDDEN" } }',
    method: "GET",
    parameters: ["page", "limit", "q", "sort", "order"],
    response: "Lista paginada de usuários.",
    statusCodes: ["200", "401", "403"],
    successExample: '{ "ok": true, "data": [] }',
    url: "/api/v1/users",
  },
  {
    category: "Organizações",
    description: "Lista organizações/workspaces disponíveis.",
    errorExample: '{ "ok": false, "error": { "code": "UNAUTHORIZED" } }',
    method: "GET",
    parameters: ["page", "limit", "q"],
    response: "Lista de organizações.",
    statusCodes: ["200", "401"],
    successExample: '{ "ok": true, "data": [] }',
    url: "/api/v1/organizations",
  },
  {
    category: "Produtos",
    description: "Lista produtos, aplicativos e serviços oficiais.",
    errorExample: '{ "ok": false, "error": { "code": "VALIDATION_ERROR" } }',
    method: "GET",
    parameters: ["page", "limit", "q", "category", "status"],
    response: "Catálogo central de produtos.",
    statusCodes: ["200", "400"],
    successExample: '{ "ok": true, "data": [] }',
    url: "/api/v1/products",
  },
  {
    category: "Licenciamento",
    description: "Valida licença, plano, produto, dispositivo e recursos.",
    errorExample: '{ "ok": false, "error": { "code": "FORBIDDEN" } }',
    method: "POST",
    parameters: ["Authorization: Bearer <token>"],
    response: "Decisão de licenciamento e recursos liberados.",
    statusCodes: ["200", "400", "401", "403"],
    successExample: '{ "ok": true, "data": { "allowed": true } }',
    url: "/api/v1/licensing/validate",
  },
  {
    body: "{ deviceFingerprint, friendlyName, os, appVersion }",
    category: "Dispositivos",
    description: "Registra dispositivo autorizado na conta.",
    errorExample: '{ "ok": false, "error": { "code": "CONFLICT" } }',
    method: "POST",
    parameters: ["Authorization: Bearer <token>"],
    response: "Dispositivo registrado ou atualizado.",
    statusCodes: ["200", "400", "401", "409"],
    successExample: '{ "ok": true, "data": { "activationStatus": "ACTIVE" } }',
    url: "/api/v1/devices",
  },
  {
    category: "Downloads",
    description: "Lista instaladores, atualizações e materiais oficiais.",
    errorExample: '{ "ok": false, "error": { "code": "VALIDATION_ERROR" } }',
    method: "GET",
    parameters: ["product", "platform", "channel", "access", "q"],
    response: "Catálogo de downloads.",
    statusCodes: ["200", "400"],
    successExample: '{ "ok": true, "data": { "recommended": [] } }',
    url: "/api/v1/downloads",
  },
  {
    category: "Releases",
    description: "Lista releases, canais e release notes.",
    errorExample: '{ "ok": false, "error": { "code": "NOT_FOUND" } }',
    method: "GET",
    parameters: ["product", "platform", "channel"],
    response: "Releases disponíveis.",
    statusCodes: ["200", "404"],
    successExample: '{ "ok": true, "data": [] }',
    url: "/api/v1/distribution/releases",
  },
  {
    body: "{ productSlug, appVersion, platform, channel, title, message }",
    category: "Feedback",
    description: "Recebe feedbacks, bugs e sugestões dos produtos.",
    errorExample: '{ "ok": false, "error": { "code": "VALIDATION_ERROR" } }',
    method: "POST",
    parameters: ["Authorization opcional."],
    response: "Feedback registrado.",
    statusCodes: ["200", "400"],
    successExample: '{ "ok": true, "data": { "status": "NEW" } }',
    url: "/api/v1/feedbacks",
  },
  {
    category: "Administração",
    description: "Visão executiva e operacional do NEXACT Admin.",
    errorExample: '{ "ok": false, "error": { "code": "FORBIDDEN" } }',
    method: "GET",
    parameters: ["Authorization: Bearer <token admin>"],
    response: "Indicadores administrativos.",
    statusCodes: ["200", "401", "403"],
    successExample: '{ "ok": true, "data": { "metrics": [] } }',
    url: "/api/admin/overview",
  },
  {
    category: "Observabilidade",
    description: "Dashboard de saúde, métricas, logs e alertas.",
    errorExample: '{ "ok": false, "error": { "code": "FORBIDDEN" } }',
    method: "GET",
    parameters: ["Authorization: Bearer <token admin>"],
    response: "Estado operacional da plataforma.",
    statusCodes: ["200", "401", "403"],
    successExample: '{ "ok": true, "data": { "health": {} } }',
    url: "/api/admin/observability",
  },
] as const;

export const developerChangelog = [
  {
    date: "2026-07-31",
    entries: [
      "SDK interno oficial publicado com 12 módulos.",
      "Feature Flags e Configuração Remota integradas.",
      "Sincronização inteligente e cache offline integrados.",
    ],
    version: "v1.1.0",
  },
  {
    date: "2026-07-30",
    entries: [
      "Portal do Desenvolvedor criado.",
      "Documentação das APIs centrais consolidada.",
      "Índice de guias, arquitetura e versionamento publicado.",
    ],
    version: "v1.0.0",
  },
  {
    date: "2026-07-29",
    entries: [
      "IAM/RBAC documentado.",
      "Observabilidade adicionada ao contrato de APIs.",
      "OpenAPI central expandido.",
    ],
    version: "v0.9.0",
  },
] as const;

export const developerSearchIndex = [
  ...developerGuides.map((guide) => ({
    category: "Guia",
    description: guide.description,
    href: guide.href,
    title: guide.title,
  })),
  ...developerArchitecture.map((item) => ({
    category: "Arquitetura",
    description: item.description,
    href: "/desenvolvedores/arquitetura",
    title: item.title,
  })),
  ...developerApiEndpoints.map((endpoint) => ({
    category: endpoint.category,
    description: `${endpoint.method} ${endpoint.url} — ${endpoint.description}`,
    href: "/desenvolvedores/api",
    title: endpoint.url,
  })),
] as const;

export function searchDeveloperContent(query?: string | null) {
  if (!query) return developerSearchIndex;

  const normalized = query.toLowerCase();

  return developerSearchIndex.filter((item) =>
    [item.category, item.description, item.href, item.title]
      .join(" ")
      .toLowerCase()
      .includes(normalized),
  );
}

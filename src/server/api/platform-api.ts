import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import type { ServiceResult } from "@/server/services/service-result";

export const platformApiVersion = "v1";

export type PlatformApiModule = {
  description: string;
  endpoints: readonly string[];
  key: string;
  owner: "NEXACT Admin" | "NEXACT ID" | "Platform Core";
  status: "operational" | "prepared";
};

export type ApiListQuery = {
  filters: Record<string, string>;
  limit: number;
  order: "asc" | "desc";
  page: number;
  search: string | null;
  sort: string | null;
};

export const centralApiModules: readonly PlatformApiModule[] = [
  {
    description: "Cadastro, login, sessões, refresh token e recuperação.",
    endpoints: [
      "/api/v1/nexact-id",
      "/api/v1/nexact-id/register",
      "/api/v1/nexact-id/login",
      "/api/v1/nexact-id/session/refresh",
    ],
    key: "authentication",
    owner: "NEXACT ID",
    status: "operational",
  },
  {
    description: "Contas, perfis e preferências do ecossistema.",
    endpoints: ["/api/v1/users", "/api/v1/users/{id}", "/api/admin/users"],
    key: "users",
    owner: "Platform Core",
    status: "operational",
  },
  {
    description:
      "Organizações, empresas, workspaces, equipes, membros e convites.",
    endpoints: [
      "/api/v1/organizations",
      "/api/v1/companies",
      "/api/v1/organizations/invitations/accept",
      "/api/v1/organizations/invitations/decline",
      "/api/admin/organizations",
      "/api/admin/organizations/teams",
      "/api/admin/organizations/invitations",
      "/api/admin/organizations/members/{id}",
    ],
    key: "organizations",
    owner: "Platform Core",
    status: "operational",
  },
  {
    description:
      "Produtos, aplicativos, serviços, módulos, recursos, pacotes e catálogo oficial.",
    endpoints: [
      "/api/v1/products",
      "/api/v1/apps",
      "/api/admin/products",
      "/api/admin/catalog/features",
      "/api/admin/catalog/packages",
    ],
    key: "products",
    owner: "Platform Core",
    status: "operational",
  },
  {
    description:
      "Planos, benefícios, recursos por plano, licenças, validação e limites de uso.",
    endpoints: [
      "/api/v1/plans",
      "/api/v1/licensing/licenses",
      "/api/v1/licensing/validate",
      "/api/v1/licenses",
      "/api/admin/plans",
      "/api/admin/licenses",
      "/api/admin/catalog/plan-features",
    ],
    key: "licensing",
    owner: "Platform Core",
    status: "operational",
  },
  {
    description: "Registro, consulta e revogação de dispositivos.",
    endpoints: ["/api/v1/devices", "/api/v1/devices/{id}"],
    key: "devices",
    owner: "Platform Core",
    status: "operational",
  },
  {
    description:
      "Central oficial de downloads, instaladores, atualizações, histórico, release notes e grants de acesso.",
    endpoints: [
      "/api/v1/downloads",
      "/api/v1/downloads/latest",
      "/api/v1/downloads/history",
      "/api/v1/downloads/{id}",
      "/api/v1/distribution",
      "/api/v1/distribution/releases",
      "/api/v1/distribution/installers",
      "/api/admin/downloads",
    ],
    key: "downloads",
    owner: "Platform Core",
    status: "operational",
  },
  {
    description: "Verificação de versões, canais e manifestos assinados.",
    endpoints: ["/api/v1/updates/check"],
    key: "updates",
    owner: "Platform Core",
    status: "operational",
  },
  {
    description:
      "Feedbacks, bugs, sugestões, origem técnica, triagem, histórico e observações internas.",
    endpoints: [
      "/api/v1/feedback",
      "/api/v1/feedbacks",
      "/api/v1/founders/interest",
      "/api/admin/founders/interests",
      "/api/admin/founders/interests/{id}/invite",
      "/api/admin/founders/interests/{id}/convert",
      "/api/admin/founders/interests/{id}/archive",
      "/api/admin/feedback",
      "/api/admin/feedback/{id}/history",
    ],
    key: "feedback",
    owner: "Platform Core",
    status: "operational",
  },
  {
    description: "Feature flags, preferências e parâmetros globais.",
    endpoints: [
      "/api/v1/configurations",
      "/api/v1/settings",
      "/api/v1/runtime-config",
    ],
    key: "configurations",
    owner: "Platform Core",
    status: "operational",
  },
  {
    description:
      "Sincronização incremental, fila offline, cursores, versões e conflitos.",
    endpoints: ["/api/v1/sync"],
    key: "synchronization",
    owner: "Platform Core",
    status: "operational",
  },
  {
    description: "Eventos críticos e rastreabilidade administrativa.",
    endpoints: ["/api/v1/audit", "/api/admin/overview"],
    key: "audit",
    owner: "NEXACT Admin",
    status: "prepared",
  },
  {
    description:
      "IAM/RBAC central com papéis, permissões, escopos, herança, políticas e auditoria.",
    endpoints: [
      "/api/admin/iam/roles",
      "/api/admin/iam/permissions",
      "/api/admin/iam/assignments",
      "/api/admin/iam/role-permissions",
      "/api/admin/iam/bootstrap",
    ],
    key: "iam",
    owner: "NEXACT Admin",
    status: "operational",
  },
  {
    description:
      "Monitoramento, logs, auditoria, métricas, saúde operacional e alertas.",
    endpoints: [
      "/api/health",
      "/api/admin/observability",
      "/api/admin/observability/logs",
      "/api/admin/observability/audit",
      "/api/admin/observability/metrics",
      "/api/admin/observability/alerts",
    ],
    key: "observability",
    owner: "Platform Core",
    status: "operational",
  },
  {
    description:
      "Telemetria opt-in, consentimento, eventos técnicos, relatórios diagnósticos e métricas agregadas.",
    endpoints: [
      "/api/v1/telemetry/consent",
      "/api/v1/telemetry/events",
      "/api/v1/telemetry/reports",
      "/api/admin/telemetry",
    ],
    key: "telemetry",
    owner: "Platform Core",
    status: "operational",
  },
  {
    description:
      "Portal do Desenvolvedor, documentação técnica, guias, arquitetura, versionamento e referência de APIs.",
    endpoints: [
      "/desenvolvedores",
      "/desenvolvedores/api",
      "/desenvolvedores/guias",
      "/desenvolvedores/arquitetura",
      "/api/v1/developer-portal",
    ],
    key: "developer-portal",
    owner: "Platform Core",
    status: "operational",
  },
] as const;

export const parseApiListQuery = (request: NextRequest): ApiListQuery => {
  const searchParams = request.nextUrl.searchParams;
  const page = Math.max(Number(searchParams.get("page") ?? 1), 1);
  const limit = Math.min(
    Math.max(Number(searchParams.get("limit") ?? 50), 1),
    100,
  );
  const filters: Record<string, string> = {};

  searchParams.forEach((value, key) => {
    if (key.startsWith("filter[")) {
      filters[key.replace(/^filter\[(.+)\]$/, "$1")] = value;
    }
  });

  return {
    filters,
    limit,
    order: searchParams.get("order") === "asc" ? "asc" : "desc",
    page,
    search: searchParams.get("q") || searchParams.get("search"),
    sort: searchParams.get("sort"),
  };
};

export const platformApiMeta = (
  request?: NextRequest,
  meta: Record<string, unknown> = {},
) => ({
  apiVersion: platformApiVersion,
  generatedAt: new Date().toISOString(),
  requestId:
    request?.headers.get("x-request-id") ??
    request?.headers.get("x-vercel-id") ??
    crypto.randomUUID(),
  ...meta,
});

export const platformApiOk = <T>(
  data: T,
  init?: ResponseInit & {
    meta?: Record<string, unknown>;
    request?: NextRequest;
  },
) => {
  const { meta, request, ...responseInit } = init ?? {};

  return NextResponse.json(
    {
      data,
      meta: platformApiMeta(request, meta),
      ok: true,
    },
    responseInit,
  );
};

export const platformApiFromServiceResult = <T>(
  result: ServiceResult<T>,
  init?: ResponseInit & {
    meta?: Record<string, unknown>;
    request?: NextRequest;
  },
) => {
  if (result.ok) return platformApiOk(result.data, init);

  const statusByCode = {
    CONFLICT: 409,
    FORBIDDEN: 403,
    INTERNAL_ERROR: 500,
    NOT_FOUND: 404,
    RATE_LIMITED: 429,
    UNAUTHORIZED: 401,
    VALIDATION_ERROR: 400,
  } satisfies Record<typeof result.error.code, number>;

  const { meta, request, ...responseInit } = init ?? {};

  return NextResponse.json(
    {
      error: result.error,
      meta: platformApiMeta(request, meta),
      ok: false,
    },
    { ...responseInit, status: statusByCode[result.error.code] },
  );
};

export const platformApiListMeta = (
  query: ApiListQuery,
  total?: number | null,
) => ({
  pagination: {
    limit: query.limit,
    page: query.page,
    total: total ?? null,
  },
  query,
});

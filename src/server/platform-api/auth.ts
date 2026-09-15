import type { NextRequest } from "next/server";

import { serviceError, serviceOk } from "@/server/services/service-result";

const DEFAULT_PLATFORM_API_BASE_URL =
  "https://platform-api-pilot.up.railway.app";
const DEFAULT_PLATFORM_API_FOUNDERS_IDENTITY_PATH = "/v1/founders/me";
const DEFAULT_PLATFORM_API_CURRENT_USER_PATH = "/v1/users/me";

type PlatformApiAuthPayload = {
  data?: unknown;
  error?: { code?: string; detail?: string; message?: string; title?: string };
  user?: unknown;
};

export type PlatformAdminActor = {
  authEndpoint: string;
  email: null | string;
  externalId: string;
  grants: string[];
  localActorId: null;
  name: null | string;
  permissions: string[];
  roles: string[];
};

export const normalizeBearerToken = (value: string) =>
  value.replace(/^Bearer\s+/i, "").trim();

const getBearerToken = (request: NextRequest) => {
  const authorization = request.headers.get("authorization");
  if (!authorization?.match(/^Bearer\s+/i)) return null;

  return normalizeBearerToken(authorization);
};

const getPlatformApiBaseUrl = () =>
  (process.env.PLATFORM_API_BASE_URL ?? DEFAULT_PLATFORM_API_BASE_URL).replace(
    /\/+$/,
    "",
  );

const getFoundersIdentityUrl = () =>
  new URL(
    process.env.PLATFORM_API_ADMIN_FOUNDERS_IDENTITY_PATH ??
      DEFAULT_PLATFORM_API_FOUNDERS_IDENTITY_PATH,
    getPlatformApiBaseUrl(),
  );

const getCurrentUserUrl = () =>
  new URL(
    process.env.PLATFORM_API_CURRENT_USER_PATH ??
      DEFAULT_PLATFORM_API_CURRENT_USER_PATH,
    getPlatformApiBaseUrl(),
  );

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

const asString = (value: unknown): null | string =>
  typeof value === "string" && value.trim() ? value.trim() : null;

const asStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => {
      if (typeof item === "string") return item;
      const record = asRecord(item);
      return (
        asString(record.slug) ??
        asString(record.key) ??
        asString(record.name) ??
        asString(record.role) ??
        asString(record.grant)
      );
    })
    .filter((item): item is string => Boolean(item))
    .map((item) => item.toLowerCase());
};

const decodeJwtPayload = (token: string): Record<string, unknown> => {
  const [, payload] = token.split(".");
  if (!payload) return {};

  try {
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      normalized.length + ((4 - (normalized.length % 4)) % 4),
      "=",
    );

    return asRecord(JSON.parse(Buffer.from(padded, "base64").toString("utf8")));
  } catch {
    return {};
  }
};

const permissionKeys = new Set([
  "access",
  "claim",
  "claims",
  "grant",
  "grants",
  "permission",
  "permissions",
  "role",
  "roles",
  "scope",
  "scopes",
]);

const normalizeKey = (key: string) => key.toLowerCase().replace(/[_-]/g, "");

const isPermissionKey = (key: string) => {
  const normalizedKey = normalizeKey(key);

  return (
    permissionKeys.has(normalizedKey) ||
    normalizedKey.endsWith("grant") ||
    normalizedKey.endsWith("grants") ||
    normalizedKey.endsWith("permission") ||
    normalizedKey.endsWith("permissions") ||
    normalizedKey.endsWith("role") ||
    normalizedKey.endsWith("roles") ||
    normalizedKey.endsWith("scope") ||
    normalizedKey.endsWith("scopes")
  );
};

const collectPermissionValues = (
  value: unknown,
  options: { activeKey?: null | string; depth?: number } = {},
): string[] => {
  const depth = options.depth ?? 0;
  if (depth > 8) return [];

  if (typeof value === "string") {
    return options.activeKey && isPermissionKey(options.activeKey)
      ? value
          .split(/[,\s]+/)
          .map((item) => item.trim().toLowerCase())
          .filter(Boolean)
      : [];
  }

  if (Array.isArray(value)) {
    return value.flatMap((item) =>
      collectPermissionValues(item, {
        activeKey: options.activeKey,
        depth: depth + 1,
      }),
    );
  }

  const record = asRecord(value);

  return Object.entries(record).flatMap(([key, item]) => {
    const activeKey = options.activeKey ?? (isPermissionKey(key) ? key : null);

    return collectPermissionValues(item, {
      activeKey,
      depth: depth + 1,
    });
  });
};

const collectActor = (
  payload: PlatformApiAuthPayload,
  tokenClaims: Record<string, unknown> = {},
  authEndpoint = "",
): PlatformAdminActor => {
  const envelope = asRecord(payload);
  const data = asRecord(envelope.data ?? envelope.user ?? payload);
  const user = asRecord(data.user ?? data.account ?? data.profile ?? data);

  const roles = [
    ...asStringArray(user.roles),
    ...asStringArray(data.roles),
    ...(asString(user.role) ? [asString(user.role)!.toLowerCase()] : []),
    ...(asString(data.role) ? [asString(data.role)!.toLowerCase()] : []),
  ];
  const grants = [
    ...asStringArray(user.grants),
    ...asStringArray(data.grants),
    ...asStringArray(user.permissions),
    ...asStringArray(data.permissions),
  ];
  const permissions = [
    ...asStringArray(user.permissions),
    ...asStringArray(data.permissions),
  ];
  const claimAccess = collectPermissionValues(tokenClaims);
  const payloadAccess = collectPermissionValues(payload);

  return {
    authEndpoint,
    email: asString(user.email) ?? asString(data.email),
    externalId:
      asString(user.id) ??
      asString(user.userId) ??
      asString(user.nexactId) ??
      asString(data.id) ??
      asString(data.userId) ??
      "platform-api-user",
    grants: Array.from(new Set([...grants, ...claimAccess, ...payloadAccess])),
    localActorId: null,
    name:
      asString(user.fullName) ??
      asString(user.name) ??
      asString(data.fullName) ??
      asString(data.name),
    permissions: Array.from(new Set([...permissions, ...claimAccess])),
    roles: Array.from(new Set([...roles, ...claimAccess])),
  };
};

export const platformApiAuthInternals = {
  collectActor,
  collectPermissionValues,
  decodeJwtPayload,
};

const hasAny = (values: string[], allowed: readonly string[]) =>
  values.some((value) => allowed.includes(value.toLowerCase()));

const readAccess = [
  "admin",
  "owner",
  "super-admin",
  "support",
  "developer",
  "admission",
  "founder:owner",
  "founder:admission",
  "founders:owner",
  "founders:admission",
  "admin:read",
  "founders:read",
] as const;

const writeAccess = [
  "admin",
  "owner",
  "super-admin",
  "developer",
  "admission",
  "founder:owner",
  "founder:admission",
  "founders:owner",
  "founders:admission",
  "admin:write",
  "founders:write",
  "founders:admission",
] as const;

const isExpiredMessage = (message: string) =>
  /expir|expired|jwt expired|token expired/i.test(message);

const sanitizeAccessTrace = (
  access: string[],
  allowed: readonly string[],
  authEndpoint: string,
) => ({
  authEndpoint,
  authenticated: true,
  decision: "deny",
  matchedAccess: access.filter((value) => allowed.includes(value)),
  normalizedFoundersAccess: access.filter((value) =>
    /^(admin|owner|admission|founder|founders|founding)/i.test(value),
  ),
  reasonCode: "MISSING_FOUNDER_GRANT",
});

async function fetchPlatformIdentity(
  url: URL,
  token: string,
  request: NextRequest,
) {
  return fetch(url, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${normalizeBearerToken(token)}`,
      Accept: "application/json",
      "User-Agent": "NEXACT-Website-Admin/1.0",
      ...(request.headers.get("x-request-id")
        ? { "X-Request-ID": request.headers.get("x-request-id")! }
        : {}),
    },
  });
}

async function authenticate(request: NextRequest) {
  const token = getBearerToken(request);
  if (!token) return serviceError("UNAUTHORIZED", "Token ausente.");

  const foundersIdentityUrl = getFoundersIdentityUrl();
  let response = await fetchPlatformIdentity(
    foundersIdentityUrl,
    token,
    request,
  );

  if (response.status === 404) {
    response = await fetchPlatformIdentity(getCurrentUserUrl(), token, request);
  }
  const authEndpoint = response.url ? new URL(response.url).pathname : "";

  const payload = (await response
    .json()
    .catch(() => ({}))) as PlatformApiAuthPayload;
  if (!response.ok) {
    const message =
      payload.error?.message ??
      payload.error?.detail ??
      payload.error?.title ??
      (response.status === 401
        ? "Token de acesso inválido."
        : "Falha na integração com a Platform API.");

    return serviceError(
      response.status === 401
        ? "UNAUTHORIZED"
        : response.status === 403
          ? "FORBIDDEN"
          : "INTERNAL_ERROR",
      isExpiredMessage(message)
        ? "Token de acesso expirado. Autentique-se novamente."
        : response.status === 401
          ? "Token de acesso inválido."
          : response.status === 403
            ? "Conta autenticada, mas sem permissão para acessar o NEXACT Founders."
            : `Erro de integração com a Platform API (${response.status}).`,
      {
        platformApiStatus: response.status,
        platformApiTitle: payload.error?.title ?? null,
      },
    );
  }

  return serviceOk(
    collectActor(payload, decodeJwtPayload(token), authEndpoint),
  );
}

export const platformApiAuthService = {
  async requireAdminRead(request: NextRequest) {
    const actor = await authenticate(request);
    if (!actor.ok) return actor;

    const access = [
      ...actor.data.roles,
      ...actor.data.grants,
      ...actor.data.permissions,
    ];

    return hasAny(access, readAccess)
      ? actor
      : serviceError(
          "FORBIDDEN",
          "Conta autenticada, mas sem permissão para acessar o NEXACT Founders.",
          sanitizeAccessTrace(access, readAccess, actor.data.authEndpoint),
        );
  },

  async requireAdminWrite(request: NextRequest) {
    const actor = await authenticate(request);
    if (!actor.ok) return actor;

    const access = [
      ...actor.data.roles,
      ...actor.data.grants,
      ...actor.data.permissions,
    ];

    return hasAny(access, writeAccess)
      ? actor
      : serviceError(
          "FORBIDDEN",
          "Ação administrativa permitida apenas para operadores autorizados.",
          sanitizeAccessTrace(access, writeAccess, actor.data.authEndpoint),
        );
  },
};

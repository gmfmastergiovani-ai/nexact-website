import { createHash } from "node:crypto";

import type { NextRequest } from "next/server";

import { serviceError, serviceOk } from "@/server/services/service-result";

const DEFAULT_PLATFORM_API_BASE_URL =
  "https://platform-api-pilot.up.railway.app";
const DEFAULT_PLATFORM_API_ADMIN_FOUNDERS_OPERATOR_PATH =
  "/v1/admin/founders/operator";
const DEFAULT_PLATFORM_API_ADMIN_FOUNDERS_MEMBERSHIP_RESOLUTION_PATH =
  "/v1/admin/founders/membership-resolution";

type FounderOperatorGrant = "admission" | "owner" | "review" | "sensitive";

type PlatformFounderOperatorPayload = {
  authenticated?: boolean;
  data?: unknown;
  error?: { code?: string; detail?: string; message?: string; title?: string };
  founder_membership?: unknown;
  founder_operator_grants?: unknown;
  permissions?: unknown;
  user_id?: unknown;
};

type FounderMembershipResolutionPayload = {
  data?: unknown;
  results?: unknown;
};

export type PlatformAdminActor = {
  accessToken: string;
  authEndpoint: string;
  email: null;
  externalId: string;
  externalIdHash: null | string;
  founderMembership: unknown;
  grants: FounderOperatorGrant[];
  localActorId: null;
  name: null;
  permissions: Record<FounderOperatorGrant, boolean>;
  roles: string[];
};

export type PlatformFounderMembershipResolution = {
  email: string;
  founderMembership: Array<{
    founderSince: string;
    id: string;
    ordinal: number;
    state: string;
  }>;
  isFounder: boolean;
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

const getFoundersOperatorUrl = () =>
  new URL(
    process.env.PLATFORM_API_ADMIN_FOUNDERS_OPERATOR_PATH ??
      DEFAULT_PLATFORM_API_ADMIN_FOUNDERS_OPERATOR_PATH,
    getPlatformApiBaseUrl(),
  );

const getFoundersMembershipResolutionUrl = () =>
  new URL(
    process.env.PLATFORM_API_ADMIN_FOUNDERS_MEMBERSHIP_RESOLUTION_PATH ??
      DEFAULT_PLATFORM_API_ADMIN_FOUNDERS_MEMBERSHIP_RESOLUTION_PATH,
    getPlatformApiBaseUrl(),
  );

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

const asString = (value: unknown): null | string =>
  typeof value === "string" && value.trim() ? value.trim() : null;

const hashIdentifier = (value: unknown) => {
  const text = asString(value);
  if (!text) return null;

  return createHash("sha256").update(text).digest("hex").slice(0, 12);
};

const grantNames: FounderOperatorGrant[] = [
  "owner",
  "admission",
  "review",
  "sensitive",
];

const normalizeGrant = (value: unknown): FounderOperatorGrant | null => {
  if (typeof value !== "string") return null;

  const normalized = value.trim().toLowerCase();

  return grantNames.includes(normalized as FounderOperatorGrant)
    ? (normalized as FounderOperatorGrant)
    : null;
};

const normalizeGrantList = (value: unknown): FounderOperatorGrant[] => {
  if (!Array.isArray(value)) return [];

  return Array.from(
    new Set(
      value
        .map((item) => normalizeGrant(item))
        .filter((item): item is FounderOperatorGrant => Boolean(item)),
    ),
  );
};

const normalizePermissions = (value: unknown) => {
  const record = asRecord(value);

  return {
    admission: record.admission === true,
    owner: record.owner === true,
    review: record.review === true,
    sensitive: record.sensitive === true,
  } satisfies Record<FounderOperatorGrant, boolean>;
};

const collectActor = (
  payload: PlatformFounderOperatorPayload,
  authEndpoint: string,
  accessToken = "",
): PlatformAdminActor => {
  const envelope = asRecord(payload);
  const data = asRecord(envelope.data ?? payload);
  const permissions = normalizePermissions(
    data.permissions ?? envelope.permissions,
  );
  const grants = Array.from(
    new Set([
      ...normalizeGrantList(
        data.founder_operator_grants ?? envelope.founder_operator_grants,
      ),
      ...grantNames.filter((grant) => permissions[grant]),
    ]),
  );

  const externalIdHash = hashIdentifier(data.user_id ?? envelope.user_id);

  return {
    accessToken,
    authEndpoint,
    email: null,
    externalId: externalIdHash ? `platform:${externalIdHash}` : "platform",
    externalIdHash,
    founderMembership:
      data.founder_membership ?? envelope.founder_membership ?? [],
    grants,
    localActorId: null,
    name: null,
    permissions: {
      admission: grants.includes("admission") || permissions.admission,
      owner: grants.includes("owner") || permissions.owner,
      review: grants.includes("review") || permissions.review,
      sensitive: grants.includes("sensitive") || permissions.sensitive,
    },
    roles: [],
  };
};

export const platformApiAuthInternals = {
  collectActor,
  normalizeGrantList,
  normalizePermissions,
};

const readAccess: FounderOperatorGrant[] = ["owner", "admission", "review"];
const writeAccess: FounderOperatorGrant[] = ["owner", "admission"];

const hasAny = (
  permissions: Record<FounderOperatorGrant, boolean>,
  allowed: readonly FounderOperatorGrant[],
) => allowed.some((grant) => permissions[grant]);

const isExpiredMessage = (message: string) =>
  /expir|expired|jwt expired|token expired/i.test(message);

const sanitizeAccessTrace = (
  actor: PlatformAdminActor,
  allowed: readonly FounderOperatorGrant[],
) => ({
  authEndpoint: actor.authEndpoint,
  authenticated: true,
  decision: "deny",
  grantedFounderOperatorAccess: actor.grants,
  matchedAccess: actor.grants.filter((grant) => allowed.includes(grant)),
  reasonCode: "MISSING_FOUNDER_OPERATOR_GRANT",
  requiredAnyOf: allowed,
  userRefHash: actor.externalIdHash,
});

async function fetchPlatformOperator(
  url: URL,
  token: string,
  request: NextRequest,
) {
  return fetch(url, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${normalizeBearerToken(token)}`,
      "User-Agent": "NEXACT-Website-Admin/1.0",
      ...(request.headers.get("x-request-id")
        ? { "X-Request-ID": request.headers.get("x-request-id")! }
        : {}),
    },
  });
}

const membershipObject = (value: unknown) => {
  const record = asRecord(value);
  const id = asString(record.id);
  const state = asString(record.state);
  const founderSince = asString(record.founder_since ?? record.founderSince);
  const ordinal =
    typeof record.ordinal === "number" && Number.isFinite(record.ordinal)
      ? record.ordinal
      : null;

  return id && state && founderSince && ordinal
    ? { founderSince, id, ordinal, state }
    : null;
};

const collectMembershipResolutions = (
  payload: FounderMembershipResolutionPayload,
): PlatformFounderMembershipResolution[] => {
  const envelope = asRecord(payload);
  const data = asRecord(envelope.data ?? payload);
  const results = Array.isArray(data.results ?? envelope.results)
    ? ((data.results ?? envelope.results) as unknown[])
    : [];

  return results.flatMap((item) => {
    const record = asRecord(item);
    const email = asString(record.email);
    if (!email) return [];

    const memberships = Array.isArray(
      record.founder_membership ?? record.founderMembership,
    )
      ? ((record.founder_membership ?? record.founderMembership) as unknown[])
          .map(membershipObject)
          .filter(
            (membership): membership is NonNullable<
              ReturnType<typeof membershipObject>
            > => Boolean(membership),
          )
      : [];

    return [
      {
        email: email.toLowerCase(),
        founderMembership: memberships,
        isFounder: record.is_founder === true || record.isFounder === true,
      },
    ];
  });
};

async function authenticate(request: NextRequest) {
  const token = getBearerToken(request);
  if (!token) return serviceError("UNAUTHORIZED", "Token ausente.");

  const foundersOperatorUrl = getFoundersOperatorUrl();
  const response = await fetchPlatformOperator(
    foundersOperatorUrl,
    token,
    request,
  );
  const authEndpoint = response.url ? new URL(response.url).pathname : "";

  const payload = (await response
    .json()
    .catch(() => ({}))) as PlatformFounderOperatorPayload;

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
          ? "Autenticação necessária ou token inválido."
          : response.status === 403
            ? "Conta autenticada, mas sem permissão para acessar o NEXACT Founders."
            : `Erro operacional na autorização Founder da Platform API (${response.status}).`,
      {
        authEndpoint,
        platformApiStatus: response.status,
        platformApiTitle: payload.error?.title ?? null,
        reasonCode:
          response.status === 403
            ? "PLATFORM_API_FOUNDER_OPERATOR_DENIED"
            : "PLATFORM_API_FOUNDER_OPERATOR_ERROR",
      },
    );
  }

  return serviceOk(collectActor(payload, authEndpoint, token));
}

export const platformApiAuthService = {
  async requireAdminRead(request: NextRequest) {
    const actor = await authenticate(request);
    if (!actor.ok) return actor;

    return hasAny(actor.data.permissions, readAccess)
      ? actor
      : serviceError(
          "FORBIDDEN",
          "Conta autenticada, mas sem permissão para acessar o NEXACT Founders.",
          sanitizeAccessTrace(actor.data, readAccess),
        );
  },

  async requireAdminWrite(request: NextRequest) {
    const actor = await authenticate(request);
    if (!actor.ok) return actor;

    return hasAny(actor.data.permissions, writeAccess)
      ? actor
      : serviceError(
          "FORBIDDEN",
          "Ação administrativa permitida apenas para operadores autorizados.",
          sanitizeAccessTrace(actor.data, writeAccess),
        );
  },

  async resolveFounderMembershipsByEmail(
    actor: PlatformAdminActor,
    emails: string[],
  ) {
    const normalizedEmails = Array.from(
      new Set(
        emails
          .map((email) => email.trim().toLowerCase())
          .filter((email) => email.length > 0),
      ),
    );
    if (!normalizedEmails.length) {
      return serviceOk([] as PlatformFounderMembershipResolution[]);
    }

    const response = await fetch(getFoundersMembershipResolutionUrl(), {
      body: JSON.stringify({ emails: normalizedEmails }),
      cache: "no-store",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${normalizeBearerToken(actor.accessToken)}`,
        "Content-Type": "application/json",
        "User-Agent": "NEXACT-Website-Admin/1.0",
      },
      method: "POST",
    });
    const payload = (await response
      .json()
      .catch(() => ({}))) as FounderMembershipResolutionPayload;

    if (!response.ok) {
      return serviceError(
        response.status === 401
          ? "UNAUTHORIZED"
          : response.status === 403
            ? "FORBIDDEN"
            : "INTERNAL_ERROR",
        response.status === 403
          ? "Conta autenticada, mas sem permissão para resolver Founder Membership."
          : "Não foi possível consultar a identidade Founder na Platform API.",
        {
          platformApiStatus: response.status,
          reasonCode: "PLATFORM_API_FOUNDER_MEMBERSHIP_RESOLUTION_ERROR",
        },
      );
    }

    return serviceOk(collectMembershipResolutions(payload));
  },
};

import { createHash, createHmac, randomBytes, randomUUID } from "node:crypto";

import type { NexactIdJwtPayload, NexactIdTokenType } from "./types";

const ACCESS_TOKEN_TTL_SECONDS = Number(
  process.env.NEXACT_ID_ACCESS_TOKEN_TTL_SECONDS ?? 60 * 15,
);
const REFRESH_TOKEN_TTL_SECONDS = Number(
  process.env.NEXACT_ID_REFRESH_TOKEN_TTL_SECONDS ?? 60 * 60 * 24 * 30,
);
const PASSWORD_RESET_TTL_SECONDS = Number(
  process.env.NEXACT_ID_PASSWORD_RESET_TTL_SECONDS ?? 60 * 30,
);
const EMAIL_VERIFICATION_TTL_SECONDS = Number(
  process.env.NEXACT_ID_EMAIL_VERIFICATION_TTL_SECONDS ?? 60 * 60 * 24,
);

const base64UrlEncode = (value: string | Buffer) =>
  Buffer.from(value).toString("base64url");

const base64UrlDecode = (value: string) =>
  Buffer.from(value, "base64url").toString("utf8");

const getJwtSecret = () => {
  const secret = process.env.NEXACT_ID_JWT_SECRET;

  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("NEXACT_ID_JWT_SECRET não configurado.");
  }

  return "nexact-id-development-secret-change-me";
};

export const tokenTtl = {
  accessTokenSeconds: ACCESS_TOKEN_TTL_SECONDS,
  emailVerificationSeconds: EMAIL_VERIFICATION_TTL_SECONDS,
  passwordResetSeconds: PASSWORD_RESET_TTL_SECONDS,
  refreshTokenSeconds: REFRESH_TOKEN_TTL_SECONDS,
} as const;

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function createOpaqueToken() {
  return randomBytes(48).toString("base64url");
}

export function createTokenExpiration(ttlSeconds: number) {
  return new Date(Date.now() + ttlSeconds * 1000);
}

export function createJwt(input: {
  email: string;
  nexactId: string;
  role: string;
  sessionId: string;
  type: NexactIdTokenType;
  userId: string;
}) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const ttl =
    input.type === "access"
      ? ACCESS_TOKEN_TTL_SECONDS
      : REFRESH_TOKEN_TTL_SECONDS;

  const header = {
    alg: "HS256",
    typ: "JWT",
  };

  const payload: NexactIdJwtPayload = {
    email: input.email,
    exp: issuedAt + ttl,
    iat: issuedAt,
    jti: randomUUID(),
    nexactId: input.nexactId,
    role: input.role,
    sessionId: input.sessionId,
    sub: input.userId,
    type: input.type,
  };

  const unsignedToken = `${base64UrlEncode(JSON.stringify(header))}.${base64UrlEncode(
    JSON.stringify(payload),
  )}`;
  const signature = createHmac("sha256", getJwtSecret())
    .update(unsignedToken)
    .digest("base64url");

  return {
    expiresInSeconds: ttl,
    payload,
    token: `${unsignedToken}.${signature}`,
  };
}

export function verifyJwt(token: string, expectedType?: NexactIdTokenType) {
  const [encodedHeader, encodedPayload, signature] = token.split(".");
  if (!encodedHeader || !encodedPayload || !signature) return null;

  const unsignedToken = `${encodedHeader}.${encodedPayload}`;
  const expectedSignature = createHmac("sha256", getJwtSecret())
    .update(unsignedToken)
    .digest("base64url");

  if (signature !== expectedSignature) return null;

  try {
    const payload = JSON.parse(
      base64UrlDecode(encodedPayload),
    ) as NexactIdJwtPayload;
    const now = Math.floor(Date.now() / 1000);

    if (payload.exp <= now) return null;
    if (expectedType && payload.type !== expectedType) return null;

    return payload;
  } catch {
    return null;
  }
}

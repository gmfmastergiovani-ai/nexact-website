import { createHmac } from "node:crypto";

const getLicenseSecret = () =>
  process.env.LICENSE_SIGNING_SECRET ??
  process.env.NEXACT_ID_JWT_SECRET ??
  (process.env.NODE_ENV === "production"
    ? (() => {
        throw new Error(
          "LICENSE_SIGNING_SECRET ou NEXACT_ID_JWT_SECRET não configurado.",
        );
      })()
    : "nexact-license-development-secret-change-me");

export function stableStringify(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(",")}]`;
  }

  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(
        ([key, nestedValue]) =>
          `${JSON.stringify(key)}:${stableStringify(nestedValue)}`,
      )
      .join(",")}}`;
  }

  return JSON.stringify(value);
}

export function signLicensePayload(payload: unknown) {
  return createHmac("sha256", getLicenseSecret())
    .update(stableStringify(payload))
    .digest("base64url");
}

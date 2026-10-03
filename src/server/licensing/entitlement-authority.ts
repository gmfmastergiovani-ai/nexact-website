import {
  createHash,
  createPrivateKey,
  createPublicKey,
  randomUUID,
  sign,
  type KeyObject,
} from "node:crypto";

import {
  capabilitiesForCatalog,
  earlyAccessCapabilities,
  isKnownEntitlementCapability,
  NEXACTCAD_EARLY_ACCESS_PLAN_SLUG,
  NEXACTCAD_ENTITLEMENT_AUDIENCE,
  NEXACTCAD_PRODUCT_ID,
  NEXACTCAD_SNAPSHOT_PRODUCT,
  type EntitlementCatalogVersion,
} from "./capability-catalog";
import { stableStringify } from "./signing";
import type { LicenseValidationDecision } from "./types";
import type { EntitlementWatermarkValue } from "./entitlement-watermark";

const policyVersion = "nexactcad-early-access-policy-1";
const trustVersion = "nca-entitlement-trust-1";
const issuer = "https://www.nexact.com.br";
const snapshotLifetimeMs = 24 * 60 * 60 * 1_000;
const productionKeyCreatedAt = "2026-09-06T02:24:20.731Z";

export type EntitlementDecisionReason =
  | LicenseValidationDecision["reason"]
  | "CATALOG_INCOMPLETE"
  | "DEVICE_NOT_BOUND"
  | "INELIGIBLE_PLAN"
  | "INVALID_PRODUCT"
  | "UNKNOWN_CAPABILITY";

export type ProductionEntitlementBundle = {
  capabilityCatalogVersion: EntitlementCatalogVersion;
  productId: typeof NEXACTCAD_PRODUCT_ID;
  policy: {
    channel: "early-access";
    graceDurationMs: number;
    maximumClockSkewMs: number;
    policyVersion: string;
    reconnectRequiredAfterMs: number;
    revocationOverridesGrace: true;
    riskClass: "elevated";
    schemaVersion: "1.0";
    trustMaterialVersion: string;
  };
  reason: EntitlementDecisionReason;
  snapshot: Record<string, unknown>;
  status: "denied" | "granted";
  trust: {
    materials: readonly {
      algorithm: "Ed25519";
      keyId: string;
      publicKey: string;
      validFrom: string;
    }[];
    version: string;
  };
  watermark: {
    lastTrustedAt: string;
    revocationEpoch: number;
    sequence: number;
  };
};

export type EntitlementAuthorityConfiguration = {
  keyId: string;
  privateKey: KeyObject;
};

type ResolvedAuthorityConfiguration = EntitlementAuthorityConfiguration & {
  publicKey: KeyObject;
};

const resolveAuthorityConfiguration = (
  configuration: EntitlementAuthorityConfiguration,
): ResolvedAuthorityConfiguration => {
  const privatePem = configuration.privateKey
    .export({ format: "pem", type: "pkcs8" })
    .toString();
  const publicKey = createPublicKey(privatePem);
  const fingerprint = createHash("sha256")
    .update(publicKey.export({ format: "der", type: "spki" }))
    .digest("hex");
  const derivedKeyId = `sha256:${fingerprint}`;
  if (configuration.keyId !== derivedKeyId) {
    throw new Error(
      "NEXACT_ENTITLEMENT_KEY_ID não corresponde à chave privada configurada.",
    );
  }
  return { ...configuration, publicKey };
};

const authorityConfiguration = (): EntitlementAuthorityConfiguration => {
  const encoded = process.env.NEXACT_ENTITLEMENT_PRIVATE_KEY_BASE64;
  const keyId = process.env.NEXACT_ENTITLEMENT_KEY_ID;
  if (!encoded || !keyId) {
    throw new Error(
      "NEXACT_ENTITLEMENT_PRIVATE_KEY_BASE64 e NEXACT_ENTITLEMENT_KEY_ID são obrigatórios.",
    );
  }
  return {
    keyId,
    privateKey: createPrivateKey({
      format: "der",
      key: Buffer.from(encoded, "base64"),
      type: "pkcs8",
    }),
  };
};

const monotonicValue = (value: string | null | undefined) => {
  const parsed = value ? Date.parse(value) : 0;
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : 0;
};

const entitlementReason = (
  decision: LicenseValidationDecision,
  requestedDeviceFingerprint: string,
): EntitlementDecisionReason | null => {
  if (!decision.allowed) return decision.reason;
  if (
    !decision.license ||
    decision.license.app.slug !== NEXACTCAD_SNAPSHOT_PRODUCT
  )
    return "INVALID_PRODUCT";
  if (decision.license.plan.slug !== NEXACTCAD_EARLY_ACCESS_PLAN_SLUG)
    return "INELIGIBLE_PLAN";
  if (
    !decision.device ||
    decision.device.fingerprint.length === 0 ||
    decision.device.fingerprint !== requestedDeviceFingerprint
  )
    return "DEVICE_NOT_BOUND";
  if (
    decision.license.features.some(
      (item) => !isKnownEntitlementCapability(item),
    )
  )
    return "UNKNOWN_CAPABILITY";
  const granted = new Set(decision.license.features);
  if (earlyAccessCapabilities.some((item) => !granted.has(item)))
    return "CATALOG_INCOMPLETE";
  return null;
};

export function issueProductionEntitlement(
  decision: LicenseValidationDecision,
  subject: string,
  deviceFingerprint: string,
  capabilityCatalogVersion: EntitlementCatalogVersion,
  configuration: EntitlementAuthorityConfiguration = authorityConfiguration(),
  now = new Date(),
  authoritativeWatermark?: EntitlementWatermarkValue,
): ProductionEntitlementBundle {
  const resolved = resolveAuthorityConfiguration(configuration);
  const publicKey = resolved.publicKey
    .export({ format: "pem", type: "spki" })
    .toString();
  const checkedAt = decision.checkedAt;
  const sequence =
    authoritativeWatermark?.sequence ??
    monotonicValue(decision.license?.updatedAt ?? checkedAt);
  const revocationEpoch =
    authoritativeWatermark?.revocationEpoch ??
    monotonicValue(decision.license?.revokedAt);
  const watermark = authoritativeWatermark ?? {
    lastTrustedAt: checkedAt,
    revocationEpoch,
    sequence,
  };
  const policy = {
    channel: "early-access",
    graceDurationMs: 72 * 60 * 60 * 1_000,
    maximumClockSkewMs: 5 * 60 * 1_000,
    policyVersion,
    reconnectRequiredAfterMs: 24 * 60 * 60 * 1_000,
    revocationOverridesGrace: true,
    riskClass: "elevated",
    schemaVersion: "1.0",
    trustMaterialVersion: trustVersion,
  } as const;
  const trust = {
    materials: [
      {
        algorithm: "Ed25519" as const,
        keyId: resolved.keyId,
        publicKey,
        validFrom: productionKeyCreatedAt,
      },
    ],
    version: trustVersion,
  };
  const deniedReason = entitlementReason(decision, deviceFingerprint);
  const capabilities = deniedReason
    ? []
    : [...capabilitiesForCatalog(capabilityCatalogVersion)];
  const validUntil = decision.license?.validUntil
    ? Date.parse(decision.license.validUntil)
    : Number.POSITIVE_INFINITY;
  const expiresAt = new Date(
    deniedReason
      ? now.getTime() + snapshotLifetimeMs
      : Math.min(
          now.getTime() + snapshotLifetimeMs,
          Number.isFinite(validUntil) ? validUntil : Number.POSITIVE_INFINITY,
        ),
  ).toISOString();
  const unsigned = {
    algorithm: "Ed25519" as const,
    audience: NEXACTCAD_ENTITLEMENT_AUDIENCE,
    capabilities,
    device: deviceFingerprint,
    expiresAt,
    issuedAt: now.toISOString(),
    issuer,
    keyId: resolved.keyId,
    notBefore: new Date(
      now.getTime() - policy.maximumClockSkewMs,
    ).toISOString(),
    policyVersion,
    product: NEXACTCAD_SNAPSHOT_PRODUCT,
    revocationEpoch,
    schemaVersion: "1.0" as const,
    sequence,
    snapshotId: randomUUID(),
    subject,
  };
  const signature = sign(
    null,
    Buffer.from(stableStringify(unsigned), "utf8"),
    resolved.privateKey,
  ).toString("base64");
  return {
    capabilityCatalogVersion,
    policy,
    productId: NEXACTCAD_PRODUCT_ID,
    reason: deniedReason ?? decision.reason,
    snapshot: { ...unsigned, signature },
    status: deniedReason ? "denied" : "granted",
    trust,
    watermark,
  };
}

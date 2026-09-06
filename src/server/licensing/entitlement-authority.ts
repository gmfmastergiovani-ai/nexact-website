import {
  createHash,
  createPrivateKey,
  createPublicKey,
  randomUUID,
  sign,
  type KeyObject,
} from "node:crypto";

import type { LicenseValidationDecision } from "./types";
import { stableStringify } from "./signing";

const canonicalCapability =
  /^(?:cad|architecture)\.[a-z0-9]+(?:[.-][a-z0-9]+)*$/;
const policyVersion = "nca-architecture-policy-1";
const trustVersion = "nca-entitlement-trust-1";
const issuer = "https://www.nexact.com.br";
const snapshotLifetimeMs = 24 * 60 * 60 * 1_000;
const productionKeyCreatedAt = "2026-09-06T02:24:20.731Z";

export type ProductionEntitlementBundle = {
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
  status: "denied" | "granted";
  reason: LicenseValidationDecision["reason"] | "ENTITLEMENT_NOT_GRANTED";
  snapshot?: Record<string, unknown>;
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

type AuthorityConfiguration = {
  keyId: string;
  privateKey: KeyObject;
};

type ResolvedAuthorityConfiguration = AuthorityConfiguration & {
  publicKey: KeyObject;
};

const resolveAuthorityConfiguration = (
  configuration: AuthorityConfiguration,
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

const authorityConfiguration = (): AuthorityConfiguration => {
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

export function issueProductionEntitlement(
  decision: LicenseValidationDecision,
  subject: string,
  deviceFingerprint: string,
  configuration: AuthorityConfiguration = authorityConfiguration(),
  now = new Date(),
): ProductionEntitlementBundle {
  const resolved = resolveAuthorityConfiguration(configuration);
  const publicKey = resolved.publicKey
    .export({ format: "pem", type: "spki" })
    .toString();
  const checkedAt = decision.checkedAt;
  const sequence = monotonicValue(decision.license?.updatedAt ?? checkedAt);
  const revocationEpoch = monotonicValue(decision.license?.revokedAt);
  const watermark = { lastTrustedAt: checkedAt, revocationEpoch, sequence };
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
  const license = decision.allowed ? decision.license : null;
  const architectureCapabilities = license
    ? Array.from(
        new Set(
          license.features
            .filter(
              (capability) =>
                capability.length <= 80 && canonicalCapability.test(capability),
            )
            .filter((capability) => capability.startsWith("architecture.")),
        ),
      ).sort()
    : [];
  const granted = architectureCapabilities.length === 36;
  const capabilities = granted ? architectureCapabilities : [];
  const expiresAt = new Date(
    Math.min(
      now.getTime() + snapshotLifetimeMs,
      license?.validUntil
        ? Date.parse(license.validUntil)
        : Number.POSITIVE_INFINITY,
    ),
  ).toISOString();
  const unsigned = {
    algorithm: "Ed25519" as const,
    audience: "nexactcad-desktop" as const,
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
    product: "nexactcad" as const,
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
    policy,
    reason:
      granted || !decision.allowed
        ? decision.reason
        : "ENTITLEMENT_NOT_GRANTED",
    snapshot: { ...unsigned, signature },
    status: granted ? "granted" : "denied",
    trust,
    watermark,
  };
}

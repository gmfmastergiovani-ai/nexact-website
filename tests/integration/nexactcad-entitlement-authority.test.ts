import { createHash, generateKeyPairSync, verify } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import {
  ARCHITECTURE_CATALOG_VERSION,
  architectureCapabilities,
  EARLY_ACCESS_CATALOG_VERSION,
  earlyAccessCapabilities,
  issueProductionEntitlement,
  NEXACTCAD_EARLY_ACCESS_COHORT,
  NEXACTCAD_ENTITLEMENT_AUDIENCE,
  NEXACTCAD_PRODUCT_ID,
  NEXACTCAD_SNAPSHOT_PRODUCT,
  TOPOGRAPHY_CATALOG_VERSION,
  topographyCapabilities,
} from "@/server/licensing";
import { acquireEntitlementSchema } from "@/server/licensing/schemas";
import { stableStringify } from "@/server/licensing/signing";
import type { LicenseValidationDecision } from "@/server/licensing/types";

const keys = generateKeyPairSync("ed25519");
const testFingerprint = createHash("sha256")
  .update(keys.publicKey.export({ format: "der", type: "spki" }))
  .digest("hex");
const authority = {
  keyId: `sha256:${testFingerprint}`,
  privateKey: keys.privateKey,
};
const checkedAt = "2026-09-30T12:00:00.000Z";

const decision = (
  changes: Partial<LicenseValidationDecision> = {},
): LicenseValidationDecision => ({
  allowed: true,
  checkedAt,
  device: {
    fingerprint: "device-production-1",
    id: "device-1",
    name: "Windows workstation",
    platform: "WINDOWS",
  },
  license: {
    activatedAt: "2026-09-01T00:00:00.000Z",
    app: { id: "app-1", name: "NexactCAD", slug: "nexactcad" },
    deviceLimit: 2,
    devicesInUse: 1,
    features: [...earlyAccessCapabilities],
    graceUntil: null,
    id: "license-1",
    plan: {
      id: "plan-1",
      name: "NexactCAD Early Access",
      slug: "nexactcad-early-access",
    },
    revokedAt: null,
    seats: 1,
    signature: "legacy-commercial-decision-signature",
    source: "ADMIN_EARLY_ACCESS",
    status: "ACTIVE",
    suspendedAt: null,
    type: "BETA",
    updatedAt: "2026-09-30T11:59:00.000Z",
    userId: "user-1",
    validFrom: "2026-09-01T00:00:00.000Z",
    validUntil: "2027-09-01T00:00:00.000Z",
  },
  reason: "VALID",
  signature: "legacy-validation-signature",
  ...changes,
});

const verifyBundle = (snapshot: Record<string, unknown>) => {
  const { signature, ...unsigned } = snapshot;
  return verify(
    null,
    Buffer.from(stableStringify(unsigned), "utf8"),
    keys.publicKey,
    Buffer.from(signature as string, "base64"),
  );
};

describe("NXT-LIC-EA-01 entitlement authority", () => {
  it("keeps the audited product, audience, cohort and catalog identities", () => {
    expect(NEXACTCAD_PRODUCT_ID).toBe("nexactcad.desktop");
    expect(NEXACTCAD_SNAPSHOT_PRODUCT).toBe("nexactcad");
    expect(NEXACTCAD_ENTITLEMENT_AUDIENCE).toBe("nexactcad-desktop");
    expect(NEXACTCAD_EARLY_ACCESS_COHORT).toBe("NEXACTCAD_EARLY_ACCESS");
    expect(architectureCapabilities).toHaveLength(36);
    expect(topographyCapabilities).toHaveLength(51);
    expect(earlyAccessCapabilities).toHaveLength(87);
    expect(
      earlyAccessCapabilities.some((capability) =>
        /push|pull|b-rep|csg|3d/i.test(capability),
      ),
    ).toBe(false);
  });

  it("provisions the cohort plan with the complete canonical catalog", () => {
    const migration = readFileSync(
      join(
        process.cwd(),
        "prisma/migrations/000015_nexactcad_early_access_entitlement/migration.sql",
      ),
      "utf8",
    );
    expect(migration).toContain("NEXACTCAD_EARLY_ACCESS");
    for (const capability of earlyAccessCapabilities) {
      expect(migration).toContain(`'${capability}'`);
    }
  });

  it.each([
    [ARCHITECTURE_CATALOG_VERSION, architectureCapabilities, 36],
    [TOPOGRAPHY_CATALOG_VERSION, topographyCapabilities, 51],
    [EARLY_ACCESS_CATALOG_VERSION, earlyAccessCapabilities, 87],
  ] as const)(
    "issues a device-bound Ed25519 snapshot for catalog %s",
    (catalogVersion, expectedCapabilities, count) => {
      const bundle = issueProductionEntitlement(
        decision(),
        "user-1",
        "device-production-1",
        catalogVersion,
        authority,
        new Date(checkedAt),
      );
      expect(bundle).toMatchObject({
        capabilityCatalogVersion: catalogVersion,
        productId: "nexactcad.desktop",
        status: "granted",
      });
      expect(bundle.snapshot).toMatchObject({
        algorithm: "Ed25519",
        audience: "nexactcad-desktop",
        device: "device-production-1",
        product: "nexactcad",
        subject: "user-1",
      });
      expect(bundle.snapshot.capabilities).toEqual(expectedCapabilities);
      expect(bundle.snapshot.capabilities).toHaveLength(count);
      expect(verifyBundle(bundle.snapshot)).toBe(true);
    },
  );

  it("fails closed for an ineligible plan", () => {
    const bundle = issueProductionEntitlement(
      decision({
        license: {
          ...decision().license!,
          plan: { id: "premium", name: "Premium", slug: "premium" },
        },
      }),
      "user-1",
      "device-production-1",
      ARCHITECTURE_CATALOG_VERSION,
      authority,
      new Date(checkedAt),
    );
    expect(bundle).toMatchObject({
      reason: "INELIGIBLE_PLAN",
      status: "denied",
    });
    expect(bundle.snapshot.capabilities).toEqual([]);
    expect(verifyBundle(bundle.snapshot)).toBe(true);
  });

  it("fails closed for an unknown or incomplete capability catalog", () => {
    const unknown = issueProductionEntitlement(
      decision({
        license: {
          ...decision().license!,
          features: [...earlyAccessCapabilities, "architecture.push-pull"],
        },
      }),
      "user-1",
      "device-production-1",
      EARLY_ACCESS_CATALOG_VERSION,
      authority,
      new Date(checkedAt),
    );
    expect(unknown).toMatchObject({
      reason: "UNKNOWN_CAPABILITY",
      status: "denied",
    });

    const incomplete = issueProductionEntitlement(
      decision({
        license: {
          ...decision().license!,
          features: earlyAccessCapabilities.slice(1),
        },
      }),
      "user-1",
      "device-production-1",
      EARLY_ACCESS_CATALOG_VERSION,
      authority,
      new Date(checkedAt),
    );
    expect(incomplete).toMatchObject({
      reason: "CATALOG_INCOMPLETE",
      status: "denied",
    });
  });

  it("fails closed when the requested device is not the authenticated binding", () => {
    const bundle = issueProductionEntitlement(
      decision(),
      "user-1",
      "different-device",
      ARCHITECTURE_CATALOG_VERSION,
      authority,
      new Date(checkedAt),
    );
    expect(bundle).toMatchObject({
      reason: "DEVICE_NOT_BOUND",
      status: "denied",
    });
    expect(bundle.snapshot.capabilities).toEqual([]);
  });

  it("refreshes revocation into a signed empty snapshot and monotonic watermark", () => {
    const bundle = issueProductionEntitlement(
      decision({
        allowed: false,
        license: {
          ...decision().license!,
          revokedAt: "2026-09-30T11:58:00.000Z",
          status: "REVOKED",
          updatedAt: "2026-09-30T11:59:30.000Z",
        },
        reason: "REVOKED",
      }),
      "user-1",
      "device-production-1",
      ARCHITECTURE_CATALOG_VERSION,
      authority,
      new Date(checkedAt),
    );
    expect(bundle).toMatchObject({
      reason: "REVOKED",
      status: "denied",
      watermark: {
        revocationEpoch: Date.parse("2026-09-30T11:58:00.000Z"),
        sequence: Date.parse("2026-09-30T11:59:30.000Z"),
      },
    });
    expect(bundle.snapshot.capabilities).toEqual([]);
    expect(verifyBundle(bundle.snapshot)).toBe(true);
  });

  it("signs the reconciled namespace watermark instead of resetting on replacement", () => {
    const bundle = issueProductionEntitlement(
      decision(),
      "user-1",
      "device-production-1",
      EARLY_ACCESS_CATALOG_VERSION,
      authority,
      new Date(checkedAt),
      {
        lastTrustedAt: checkedAt,
        revocationEpoch: 1788669427217,
        sequence: 1790886362598,
      },
    );
    expect(bundle.watermark).toEqual({
      lastTrustedAt: checkedAt,
      revocationEpoch: 1788669427217,
      sequence: 1790886362598,
    });
    expect(bundle.snapshot).toMatchObject({
      revocationEpoch: 1788669427217,
      sequence: 1790886362598,
    });
    expect(verifyBundle(bundle.snapshot)).toBe(true);
  });

  it("bounds expiry by the license and exposes the offline/reconnect policy", () => {
    const validUntil = "2026-09-30T18:00:00.000Z";
    const bundle = issueProductionEntitlement(
      decision({
        license: { ...decision().license!, validUntil },
      }),
      "user-1",
      "device-production-1",
      ARCHITECTURE_CATALOG_VERSION,
      authority,
      new Date(checkedAt),
    );
    expect(bundle.snapshot.expiresAt).toBe(validUntil);
    expect(bundle.policy).toMatchObject({
      graceDurationMs: 72 * 60 * 60 * 1_000,
      reconnectRequiredAfterMs: 24 * 60 * 60 * 1_000,
      revocationOverridesGrace: true,
    });
  });

  it("fails closed when key custody is absent or mismatched", () => {
    const previousPrivate = process.env.NEXACT_ENTITLEMENT_PRIVATE_KEY_BASE64;
    const previousKeyId = process.env.NEXACT_ENTITLEMENT_KEY_ID;
    delete process.env.NEXACT_ENTITLEMENT_PRIVATE_KEY_BASE64;
    delete process.env.NEXACT_ENTITLEMENT_KEY_ID;
    try {
      expect(() =>
        issueProductionEntitlement(
          decision(),
          "user-1",
          "device-production-1",
          ARCHITECTURE_CATALOG_VERSION,
        ),
      ).toThrow("obrigatórios");
    } finally {
      if (previousPrivate)
        process.env.NEXACT_ENTITLEMENT_PRIVATE_KEY_BASE64 = previousPrivate;
      if (previousKeyId) process.env.NEXACT_ENTITLEMENT_KEY_ID = previousKeyId;
    }
    expect(() =>
      issueProductionEntitlement(
        decision(),
        "user-1",
        "device-production-1",
        ARCHITECTURE_CATALOG_VERSION,
        { keyId: "sha256:wrong", privateKey: keys.privateKey },
      ),
    ).toThrow("não corresponde");
  });

  it("rejects malformed, product-mismatched and audience-mismatched requests", () => {
    const valid = {
      appSlug: "nexactcad",
      audience: "nexactcad-desktop",
      capabilityCatalogVersion: "nca-15.1",
      clientVersion: "0.4.0+74",
      currentRevocationEpoch: 0,
      currentSequence: 0,
      deviceFingerprint: "device-production-1",
      productId: "nexactcad.desktop",
    };
    expect(acquireEntitlementSchema.safeParse(valid).success).toBe(true);
    expect(
      acquireEntitlementSchema.safeParse({ ...valid, productId: "parallel-id" })
        .success,
    ).toBe(false);
    expect(
      acquireEntitlementSchema.safeParse({ ...valid, audience: "browser" })
        .success,
    ).toBe(false);
    expect(
      acquireEntitlementSchema.safeParse({
        ...valid,
        deviceFingerprint: "<invalid>",
      }).success,
    ).toBe(false);
  });
});

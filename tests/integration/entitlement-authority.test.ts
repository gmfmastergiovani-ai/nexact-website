import { createHash, generateKeyPairSync, verify } from "node:crypto";
import { describe, expect, it } from "vitest";

import { issueProductionEntitlement } from "@/server/licensing/entitlement-authority";
import { stableStringify } from "@/server/licensing/signing";
import type { LicenseValidationDecision } from "@/server/licensing/types";
import {
  acquireEntitlementSchema,
  createSelfServiceLicenseSchema,
} from "@/server/licensing/schemas";
import { checkRateLimit } from "@/server/middleware/rate-limit";

const keys = generateKeyPairSync("ed25519");
const testFingerprint = createHash("sha256")
  .update(keys.publicKey.export({ format: "der", type: "spki" }))
  .digest("hex");
const authority = {
  keyId: `sha256:${testFingerprint}`,
  privateKey: keys.privateKey,
};
const checkedAt = "2026-09-02T12:00:00.000Z";
const architectureCapabilities = [
  "architecture.wall.create",
  "architecture.wall.edit",
  "architecture.door.create",
  "architecture.door.edit",
  "architecture.window.create",
  "architecture.window.edit",
  "architecture.room.create",
  "architecture.room.edit",
  "architecture.column.create",
  "architecture.column.edit",
  "architecture.stair.create",
  "architecture.stair.edit",
  "architecture.ramp.create",
  "architecture.ramp.edit",
  "architecture.roof.create",
  "architecture.roof.edit",
  "architecture.floor.create",
  "architecture.floor.edit",
  "architecture.ceiling.create",
  "architecture.ceiling.edit",
  "architecture.documentation.dimension.create",
  "architecture.documentation.dimension.edit",
  "architecture.documentation.tag.create",
  "architecture.documentation.tag.edit",
  "architecture.documentation.levelmark.create",
  "architecture.documentation.levelmark.edit",
  "architecture.section.create",
  "architecture.section.edit",
  "architecture.elevation.create",
  "architecture.elevation.edit",
  "architecture.schedule.create",
  "architecture.schedule.edit",
  "architecture.schedule.export",
  "architecture.style.manage",
  "architecture.template.create",
  "architecture.template.use",
] as const;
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
    features: [...architectureCapabilities],
    graceUntil: null,
    id: "license-1",
    plan: { id: "plan-1", name: "Architecture EA", slug: "premium" },
    revokedAt: null,
    seats: 1,
    signature: "legacy-commercial-decision-signature",
    source: "COMMERCIAL",
    status: "ACTIVE",
    suspendedAt: null,
    type: "ANNUAL",
    updatedAt: "2026-09-02T11:59:00.000Z",
    userId: "user-1",
    validFrom: "2026-09-01T00:00:00.000Z",
    validUntil: "2027-09-01T00:00:00.000Z",
  },
  reason: "VALID",
  signature: "legacy-validation-signature",
  ...changes,
});

describe("production entitlement authority", () => {
  it("issues the canonical 36-capability device-bound Ed25519 snapshot", () => {
    const bundle = issueProductionEntitlement(
      decision(),
      "user-1",
      "device-production-1",
      authority,
      new Date(checkedAt),
    );
    expect(bundle.status).toBe("granted");
    expect(bundle.snapshot?.capabilities).toEqual(
      [...architectureCapabilities].sort(),
    );
    expect(bundle.snapshot?.device).toBe("device-production-1");
    expect(bundle.snapshot?.subject).toBe("user-1");
    expect(bundle.trust.materials).toHaveLength(1);
    const { signature, ...unsigned } = bundle.snapshot as Record<
      string,
      unknown
    >;
    expect(
      verify(
        null,
        Buffer.from(stableStringify(unsigned), "utf8"),
        keys.publicKey,
        Buffer.from(signature as string, "base64"),
      ),
    ).toBe(true);
  });

  it("returns a monotonic denial watermark without a grant", () => {
    const revoked = decision({
      allowed: false,
      license: {
        ...decision().license!,
        revokedAt: "2026-09-02T11:58:00.000Z",
        status: "REVOKED",
        updatedAt: "2026-09-02T11:59:30.000Z",
      },
      reason: "REVOKED",
    });
    const bundle = issueProductionEntitlement(
      revoked,
      "user-1",
      "device-production-1",
      authority,
      new Date(checkedAt),
    );
    expect(bundle).toMatchObject({
      reason: "REVOKED",
      status: "denied",
      watermark: {
        revocationEpoch: Date.parse("2026-09-02T11:58:00.000Z"),
        sequence: Date.parse("2026-09-02T11:59:30.000Z"),
      },
    });
    expect(bundle.snapshot?.capabilities).toEqual([]);
    const { signature, ...unsigned } = bundle.snapshot as Record<
      string,
      unknown
    >;
    expect(
      verify(
        null,
        Buffer.from(stableStringify(unsigned), "utf8"),
        keys.publicKey,
        Buffer.from(signature as string, "base64"),
      ),
    ).toBe(true);
  });

  it("returns a signed empty denial when an active license lacks the complete Architecture catalog", () => {
    const withoutArchitecture = decision({
      license: { ...decision().license!, features: ["cad.draw.line"] },
    });
    const bundle = issueProductionEntitlement(
      withoutArchitecture,
      "user-1",
      "device-production-1",
      authority,
      new Date(checkedAt),
    );
    expect(bundle).toMatchObject({
      reason: "ENTITLEMENT_NOT_GRANTED",
      status: "denied",
    });
    expect(bundle.snapshot?.capabilities).toEqual([]);
  });

  it("fails closed when production key custody is not configured", () => {
    const previousPrivate = process.env.NEXACT_ENTITLEMENT_PRIVATE_KEY_BASE64;
    const previousKeyId = process.env.NEXACT_ENTITLEMENT_KEY_ID;
    delete process.env.NEXACT_ENTITLEMENT_PRIVATE_KEY_BASE64;
    delete process.env.NEXACT_ENTITLEMENT_KEY_ID;
    try {
      expect(() =>
        issueProductionEntitlement(decision(), "user-1", "device-production-1"),
      ).toThrow("obrigatórios");
    } finally {
      if (previousPrivate)
        process.env.NEXACT_ENTITLEMENT_PRIVATE_KEY_BASE64 = previousPrivate;
      if (previousKeyId) process.env.NEXACT_ENTITLEMENT_KEY_ID = previousKeyId;
    }
  });

  it("fails closed when keyId does not match the configured private key", () => {
    expect(() =>
      issueProductionEntitlement(decision(), "user-1", "device-production-1", {
        keyId: "sha256:wrong",
        privateKey: keys.privateKey,
      }),
    ).toThrow("não corresponde");
  });

  it("validates bounded production request context", () => {
    const valid = {
      appSlug: "nexactcad",
      audience: "nexactcad-desktop",
      capabilityCatalogVersion: "nca-15.1",
      clientVersion: "0.4.0+72",
      currentRevocationEpoch: 0,
      currentSequence: 0,
      deviceFingerprint: "device-production-1",
    };
    expect(acquireEntitlementSchema.safeParse(valid).success).toBe(true);
    expect(
      acquireEntitlementSchema.safeParse({
        ...valid,
        deviceFingerprint: "<invalid>",
      }).success,
    ).toBe(false);
    expect(
      acquireEntitlementSchema.safeParse({
        ...valid,
        clientVersion: "x".repeat(65),
      }).success,
    ).toBe(false);
  });

  it("does not accept caller-selected features in the self-service license contract", () => {
    const parsed = createSelfServiceLicenseSchema.parse({
      appSlug: "nexactcad",
      features: [...architectureCapabilities],
      planSlug: "free",
      source: "FORGED",
      userId: "other-user",
    });
    expect(parsed).not.toHaveProperty("features");
    expect(parsed).not.toHaveProperty("source");
    expect(parsed).not.toHaveProperty("userId");
  });

  it("enforces the reused signing-endpoint rate-limit boundary", () => {
    const key = `entitlement-test-${Date.now()}`;
    for (let index = 0; index < 30; index += 1)
      expect(checkRateLimit(key, 30, 60).allowed).toBe(true);
    expect(checkRateLimit(key, 30, 60).allowed).toBe(false);
  });
});

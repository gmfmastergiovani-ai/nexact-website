import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import {
  classifyWatermarkConflict,
  mergeEntitlementWatermarks,
} from "@/server/licensing";

const watermark = (sequence: number, revocationEpoch: number) => ({
  lastTrustedAt: new Date(Math.max(sequence, revocationEpoch)).toISOString(),
  revocationEpoch,
  sequence,
});

describe("NXT-LIC-WM-01 watermark reconciliation", () => {
  it("preserves both monotonic dimensions across plan replacement", () => {
    expect(
      mergeEntitlementWatermarks(
        watermark(1788693407870, 1788669427217),
        watermark(1790886362598, 0),
      ),
    ).toMatchObject({
      revocationEpoch: 1788669427217,
      sequence: 1790886362598,
    });
  });

  it.each([
    [10, 3, 9, 3, "CLIENT_SEQUENCE_AHEAD"],
    [9, 4, 9, 3, "CLIENT_REVOCATION_EPOCH_AHEAD"],
    [10, 4, 9, 3, "BOTH_AHEAD"],
    [9, 3, 9, 3, null],
    [8, 2, 9, 3, null],
  ] as const)(
    "classifies client sequence=%s revocation=%s exactly",
    (
      clientSequence,
      clientRevocation,
      authoritySequence,
      authorityRevocation,
      expected,
    ) => {
      expect(
        classifyWatermarkConflict(
          { revocationEpoch: clientRevocation, sequence: clientSequence },
          { revocationEpoch: authorityRevocation, sequence: authoritySequence },
        ),
      ).toBe(expected);
    },
  );

  it("uses an atomic database high-water operation scoped by subject/product/audience", () => {
    const migration = readFileSync(
      join(
        process.cwd(),
        "prisma/migrations/000016_entitlement_watermark_authority/migration.sql",
      ),
      "utf8",
    );
    const authority = readFileSync(
      join(process.cwd(), "src/server/licensing/entitlement-watermark.ts"),
      "utf8",
    );
    expect(migration).toContain(
      '"EntitlementWatermark_subjectId_productId_audience_key"',
    );
    expect(authority).toContain(
      'ON CONFLICT ("subjectId", "productId", "audience")',
    );
    expect(authority).toContain("GREATEST");
    expect(authority).toContain("userId: null");
    expect(authority).not.toContain("currentSequence");
    expect(authority).not.toContain("currentRevocationEpoch");
  });

  it("reconciles production only from canonical license history", () => {
    const script = readFileSync(
      join(process.cwd(), "scripts/nxt-watermark-reconcile.mjs"),
      "utf8",
    );
    expect(script).toContain("CANONICAL_LICENSE_HISTORY");
    expect(script).toContain("ENTITLEMENT_WATERMARK_RECONCILIATION");
    expect(script).not.toContain("--sequence");
    expect(script).not.toContain("--revocation-epoch");
  });

  it("isolates individual licenses from other users in the same company", () => {
    const authority = readFileSync(
      join(process.cwd(), "src/server/licensing/entitlement-watermark.ts"),
      "utf8",
    );
    const licensingService = readFileSync(
      join(process.cwd(), "src/server/licensing/licensing-service.ts"),
      "utf8",
    );
    const reconciliation = readFileSync(
      join(process.cwd(), "scripts/nxt-watermark-reconcile.mjs"),
      "utf8",
    );
    expect(authority).toContain("companyId: subject.companyId, userId: null");
    expect(licensingService).toContain(
      'companyId: user.companyId ?? "__none__", userId: null',
    );
    expect(reconciliation).toContain("companyId: user.companyId, userId: null");
  });
});

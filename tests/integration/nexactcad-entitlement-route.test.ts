import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authenticated: true,
  issue: vi.fn(),
  reconcile: vi.fn(),
  validateAccess: vi.fn(),
}));

vi.mock("@/server/database/prisma", () => ({
  isDatabaseConfigured: () => true,
}));

vi.mock("@/server/middleware/rate-limit", () => ({
  checkRateLimit: () => ({ allowed: true }),
}));

vi.mock("@/server/nexact-id/route-handlers", () => ({
  nexactIdResponse: (result: {
    data?: unknown;
    error?: { code: string; message: string };
    ok: boolean;
  }) => {
    const status = result.ok
      ? 200
      : ({
          CONFLICT: 409,
          FORBIDDEN: 403,
          INTERNAL_ERROR: 500,
          RATE_LIMITED: 429,
          UNAUTHORIZED: 401,
          VALIDATION_ERROR: 400,
        }[result.error?.code ?? "INTERNAL_ERROR"] ?? 500);
    return Response.json(result, { status });
  },
  requireNexactIdUser: () =>
    mocks.authenticated
      ? Promise.resolve({
          data: { companyId: "company-1", id: "user-1" },
          ok: true,
        })
      : Promise.resolve({
          error: { code: "UNAUTHORIZED", message: "Token inválido." },
          ok: false,
        }),
}));

vi.mock("@/server/licensing", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/server/licensing")>();
  return {
    ...actual,
    issueProductionEntitlement: mocks.issue,
    licensingService: { validateAccess: mocks.validateAccess },
    reconcileEntitlementWatermark: mocks.reconcile,
  };
});

import { POST } from "@/app/api/v1/licensing/entitlement/route";

const validBody = {
  appSlug: "nexactcad",
  audience: "nexactcad-desktop",
  capabilityCatalogVersion: "nca-15.1",
  clientVersion: "0.4.0+74",
  currentRevocationEpoch: 0,
  currentSequence: 0,
  deviceFingerprint: "device-production-1",
  productId: "nexactcad.desktop",
};

const request = (body: string, authorization = "Bearer valid") =>
  new NextRequest("https://www.nexact.com.br/api/v1/licensing/entitlement", {
    body,
    headers: {
      authorization,
      "content-type": "application/json",
    },
    method: "POST",
  });

describe("POST /api/v1/licensing/entitlement", () => {
  beforeEach(() => {
    mocks.authenticated = true;
    mocks.validateAccess.mockReset();
    mocks.issue.mockReset();
    mocks.reconcile.mockReset();
    mocks.validateAccess.mockResolvedValue({
      data: { allowed: true, checkedAt: "2026-09-30T12:00:00.000Z" },
      ok: true,
    });
    mocks.issue.mockReturnValue({
      capabilityCatalogVersion: "nca-15.1",
      policy: {},
      productId: "nexactcad.desktop",
      reason: "VALID",
      snapshot: { keyId: "sha256:test", signature: "signed" },
      status: "granted",
      trust: {},
      watermark: {
        lastTrustedAt: "2026-09-30T12:00:00.000Z",
        revocationEpoch: 0,
        sequence: 1,
      },
    });
    mocks.reconcile.mockResolvedValue({
      lastTrustedAt: "2026-09-30T12:00:00.000Z",
      revocationEpoch: 0,
      sequence: 1,
    });
  });

  const expectJson = (response: Response) => {
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  };

  it("returns JSON 401 for an anonymous or invalid session", async () => {
    mocks.authenticated = false;
    const response = await POST(request(JSON.stringify(validBody), ""));
    expect(response.status).toBe(401);
    expectJson(response);
    await expect(response.json()).resolves.toMatchObject({
      error: { code: "UNAUTHORIZED" },
      ok: false,
    });
  });

  it("returns JSON 400 for malformed JSON", async () => {
    const response = await POST(request("{"));
    expect(response.status).toBe(400);
    expectJson(response);
    await expect(response.json()).resolves.toMatchObject({
      error: { code: "VALIDATION_ERROR", message: "JSON inválido." },
      ok: false,
    });
  });

  it.each([
    ["productId", "other.desktop"],
    ["appSlug", "other"],
    ["audience", "browser"],
  ])("returns JSON 400 for invalid %s", async (field, value) => {
    const response = await POST(
      request(JSON.stringify({ ...validBody, [field]: value })),
    );
    expect(response.status).toBe(400);
    expectJson(response);
    expect(mocks.validateAccess).not.toHaveBeenCalled();
  });

  it("returns JSON 500 when validation or signing fails", async () => {
    mocks.validateAccess.mockRejectedValue(new Error("database unavailable"));
    const response = await POST(request(JSON.stringify(validBody)));
    expect(response.status).toBe(500);
    expectJson(response);
    await expect(response.json()).resolves.toMatchObject({
      error: { code: "INTERNAL_ERROR" },
      ok: false,
    });
  });

  it("returns the structured grant without exposing credentials", async () => {
    const response = await POST(request(JSON.stringify(validBody)));
    expect(response.status).toBe(200);
    expectJson(response);
    const payload = await response.json();
    expect(payload).toMatchObject({
      data: {
        capabilityCatalogVersion: "nca-15.1",
        productId: "nexactcad.desktop",
        status: "granted",
      },
      ok: true,
    });
    expect(JSON.stringify(payload)).not.toMatch(/Bearer valid|private/i);
    expect(mocks.issue).toHaveBeenCalledWith(
      expect.anything(),
      "user-1",
      "device-production-1",
      "nca-15.1",
      undefined,
      expect.any(Date),
      expect.objectContaining({ sequence: 1 }),
    );
  });

  it.each([
    [2, 0, "CLIENT_SEQUENCE_AHEAD"],
    [0, 2, "CLIENT_REVOCATION_EPOCH_AHEAD"],
    [2, 2, "BOTH_AHEAD"],
  ])(
    "rejects an unverified client watermark without advancing authority",
    async (currentSequence, currentRevocationEpoch, dimension) => {
      const response = await POST(
        request(
          JSON.stringify({
            ...validBody,
            currentRevocationEpoch,
            currentSequence,
          }),
        ),
      );
      expect(response.status).toBe(409);
      await expect(response.json()).resolves.toMatchObject({
        error: {
          code: "CONFLICT",
          details: {
            authorityRevocationEpoch: 0,
            authoritySequence: 1,
            dimension,
          },
        },
        ok: false,
      });
      expect(mocks.issue).not.toHaveBeenCalled();
    },
  );

  it("accepts a client equal to the reconciled historical authority", async () => {
    mocks.reconcile.mockResolvedValue({
      lastTrustedAt: "2026-09-30T12:00:00.000Z",
      revocationEpoch: 7,
      sequence: 9,
    });
    const response = await POST(
      request(
        JSON.stringify({
          ...validBody,
          currentRevocationEpoch: 7,
          currentSequence: 9,
        }),
      ),
    );
    expect(response.status).toBe(200);
    expect(mocks.issue).toHaveBeenCalledOnce();
  });
});

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  normalizeBearerToken,
  platformApiAuthInternals,
  platformApiAuthService,
} from "@/server/platform-api";

const root = process.cwd();

const encodeJwtPart = (value: unknown) =>
  Buffer.from(JSON.stringify(value)).toString("base64url").replace(/=+$/g, "");

const unsignedTestJwt = (payload: unknown) =>
  `${encodeJwtPart({ alg: "none", typ: "JWT" })}.${encodeJwtPart(payload)}.`;

async function source(path: string) {
  return readFile(resolve(root, path), "utf8");
}

describe("BUGFIX — Admin Founders Platform API auth", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const requestWithToken = (token?: string) =>
    new NextRequest("https://www.nexact.com.br/api/admin/founders/interests", {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

  it("normaliza token cru ou Authorization Bearer completo", () => {
    expect(normalizeBearerToken("abc.def.ghi")).toBe("abc.def.ghi");
    expect(normalizeBearerToken("Bearer abc.def.ghi")).toBe("abc.def.ghi");
    expect(normalizeBearerToken("bearer abc.def.ghi ")).toBe("abc.def.ghi");
  });

  it("reconhece grants owner/admission em claims JWT validadas pela Platform API", () => {
    const claims = platformApiAuthInternals.decodeJwtPayload(
      unsignedTestJwt({
        email: "giovani@nexact.com.br",
        founder: {
          grants: ["owner", "admission"],
        },
        status: "ACTIVE",
      }),
    );

    const actor = platformApiAuthInternals.collectActor(
      {
        data: {
          user: {
            email: "giovani@nexact.com.br",
            id: "platform-user-giovani",
          },
        },
      },
      claims,
    );

    expect(actor.grants).toEqual(
      expect.arrayContaining(["owner", "admission"]),
    );
  });

  it("reconhece grants de identidade aninhados retornados pela Platform API", () => {
    const actor = platformApiAuthInternals.collectActor({
      data: {
        identity: {
          status: "ACTIVE",
        },
        memberships: [
          {
            founderGrants: ["owner", "admission"],
          },
        ],
        user: {
          email: "giovani@nexact.com.br",
          id: "platform-user-giovani",
        },
      },
    });

    expect(actor.grants).toEqual(
      expect.arrayContaining(["owner", "admission"]),
    );
  });

  it("permite Interest List para conta ACTIVE com grants owner/admission", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({
        data: {
          identity: { status: "ACTIVE" },
          user: {
            email: "giovani@nexact.com.br",
            id: "platform-user-giovani",
          },
        },
      }),
    );

    const result = await platformApiAuthService.requireAdminRead(
      requestWithToken(
        unsignedTestJwt({
          founder: { grants: ["owner", "admission"] },
          status: "ACTIVE",
        }),
      ),
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.grants).toEqual(
        expect.arrayContaining(["owner", "admission"]),
      );
    }
  });

  it("nega Interest List para conta autenticada sem grant homologado", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({
        data: {
          identity: { status: "ACTIVE" },
          user: {
            email: "user@nexact.com.br",
            id: "platform-user-without-founder-grant",
          },
        },
      }),
    );

    const result = await platformApiAuthService.requireAdminRead(
      requestWithToken("a.b.c"),
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("FORBIDDEN");
    }
  });

  it("nega Interest List sem token", async () => {
    const result =
      await platformApiAuthService.requireAdminRead(requestWithToken());

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("UNAUTHORIZED");
      expect(result.error.message).toBe("Token ausente.");
    }
  });

  it("delegates Admin Founders authentication to Platform API instead of validating JWT locally", async () => {
    const [auth, listRoute, inviteRoute, convertRoute] = await Promise.all([
      source("src/server/platform-api/auth.ts"),
      source("src/app/api/admin/founders/interests/route.ts"),
      source("src/app/api/admin/founders/interests/[id]/invite/route.ts"),
      source("src/app/api/admin/founders/interests/[id]/convert/route.ts"),
    ]);

    expect(auth).toContain("https://platform-api-pilot.up.railway.app");
    expect(auth).toContain("/v1/founders/me");
    expect(auth).toContain("/v1/users/me");
    expect(auth).toContain(
      "Token de acesso expirado. Autentique-se novamente.",
    );
    expect(auth).toContain(
      "Conta autenticada, mas sem permissão para acessar o NEXACT Founders.",
    );
    expect(auth).not.toContain("console.log");
    expect(auth).not.toContain("console.error");
    expect(`${listRoute}\n${inviteRoute}\n${convertRoute}`).toContain(
      "platformApiAuthService",
    );
    expect(`${listRoute}\n${inviteRoute}\n${convertRoute}`).not.toContain(
      "nexactIdService.getAuthenticatedUser",
    );
    expect(`${listRoute}\n${inviteRoute}\n${convertRoute}`).not.toContain(
      "runNexactIdAction",
    );
    expect(`${listRoute}\n${inviteRoute}\n${convertRoute}`).not.toContain(
      "@/server/nexact-id",
    );
  });

  it("documents that Platform API is the operational authentication authority", async () => {
    const docs = await source("docs/NEXACT-FOUNDERS-PILOT-BATCH-01.md");

    expect(docs).toContain("Platform API/Railway");
    expect(docs).toContain(
      "O Website/Vercel não deve validar localmente tokens emitidos pela Platform API",
    );
  });
});

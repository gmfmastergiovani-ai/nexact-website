import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { normalizeBearerToken } from "@/server/platform-api";

const root = process.cwd();

async function source(path: string) {
  return readFile(resolve(root, path), "utf8");
}

describe("BUGFIX — Admin Founders Platform API auth", () => {
  it("normaliza token cru ou Authorization Bearer completo", () => {
    expect(normalizeBearerToken("abc.def.ghi")).toBe("abc.def.ghi");
    expect(normalizeBearerToken("Bearer abc.def.ghi")).toBe("abc.def.ghi");
    expect(normalizeBearerToken("bearer abc.def.ghi ")).toBe("abc.def.ghi");
  });

  it("delegates Admin Founders authentication to Platform API instead of validating JWT locally", async () => {
    const [auth, listRoute, inviteRoute, convertRoute] = await Promise.all([
      source("src/server/platform-api/auth.ts"),
      source("src/app/api/admin/founders/interests/route.ts"),
      source("src/app/api/admin/founders/interests/[id]/invite/route.ts"),
      source("src/app/api/admin/founders/interests/[id]/convert/route.ts"),
    ]);

    expect(auth).toContain("https://platform-api-pilot.up.railway.app");
    expect(auth).toContain("/v1/users/me");
    expect(auth).toContain(
      "Token de acesso expirado. Autentique-se novamente.",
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

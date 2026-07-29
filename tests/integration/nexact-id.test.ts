import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { hashPassword, verifyPassword } from "@/server/nexact-id/password";
import { createJwt, tokenTtl, verifyJwt } from "@/server/nexact-id/tokens";

describe("NEXACT ID", () => {
  it("hashes and verifies passwords without storing plaintext", async () => {
    const password = "Senha123";
    const passwordHash = await hashPassword(password);

    expect(passwordHash).not.toContain(password);
    expect(await verifyPassword(password, passwordHash)).toBe(true);
    expect(await verifyPassword("SenhaErrada123", passwordHash)).toBe(false);
  });

  it("creates and validates signed access tokens", () => {
    const token = createJwt({
      email: "usuario@nexact.com.br",
      nexactId: "nxt_test",
      role: "CLIENT",
      sessionId: "session_test",
      type: "access",
      userId: "user_test",
    });

    const payload = verifyJwt(token.token, "access");

    expect(token.expiresInSeconds).toBe(tokenTtl.accessTokenSeconds);
    expect(payload?.email).toBe("usuario@nexact.com.br");
    expect(payload?.sessionId).toBe("session_test");
    expect(verifyJwt(`${token.token}tampered`, "access")).toBeNull();
  });

  it("documents the official API contract for NEXACT ID", () => {
    const docs = readFileSync(join(process.cwd(), "docs/NEXACT-ID.md"), {
      encoding: "utf8",
    });
    const apiReference = readFileSync(
      join(process.cwd(), "docs/api/NEXACT-ID-ENDPOINTS.md"),
      { encoding: "utf8" },
    );

    for (const endpoint of [
      "/api/v1/nexact-id/register",
      "/api/v1/nexact-id/login",
      "/api/v1/nexact-id/logout",
      "/api/v1/nexact-id/session/refresh",
      "/api/v1/nexact-id/sessions",
    ]) {
      expect(docs).toContain(endpoint);
      expect(apiReference).toContain(endpoint);
    }

    expect(docs).toContain("NexactCAD");
    expect(apiReference).toContain("https://nexact.com.br/api/v1/nexact-id");
  });
});

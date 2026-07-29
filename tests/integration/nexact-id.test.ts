import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { hashPassword, verifyPassword } from "@/server/nexact-id/password";
import { createJwt, tokenTtl, verifyJwt } from "@/server/nexact-id/tokens";
import {
  createEmailVerificationTemplate,
  createPasswordResetTemplate,
  transactionalEmailService,
} from "@/server/email";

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

  it("creates transactional email templates for account verification and password reset", () => {
    const verification = createEmailVerificationTemplate({
      fullName: "Usuário NEXACT",
      token: "verify_token",
    });
    const reset = createPasswordResetTemplate({
      fullName: "Usuário NEXACT",
      token: "reset_token",
    });

    expect(verification.subject).toContain("Confirme");
    expect(verification.html).toContain("verify_token");
    expect(reset.subject).toContain("senha");
    expect(reset.text).toContain("reset_token");
  });

  it("keeps transactional email safe when no provider key is configured", async () => {
    const previousKey = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;

    const delivery = await transactionalEmailService.send({
      html: "<p>Teste</p>",
      idempotencyKey: "test-email-disabled",
      subject: "Teste",
      text: "Teste",
      to: "usuario@nexact.com.br",
    });

    if (previousKey) {
      process.env.RESEND_API_KEY = previousKey;
    } else {
      delete process.env.RESEND_API_KEY;
    }

    expect(delivery.status).toBe("disabled");
    expect(delivery.provider).toBe("disabled");
  });
});

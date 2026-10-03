import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("NXT-ADMIN-BOOT-01 canonical completion runner", () => {
  const runner = read("scripts/nxt-admin-boot-complete.mjs");
  const prompt = read("scripts/nxt-admin-boot-complete.ps1");

  it("authenticates normally and uses the canonical administrative API", () => {
    expect(runner).toContain('"/api/v1/nexact-id/login"');
    expect(runner).toContain('"/api/admin/licenses"');
    expect(runner).toContain('"/api/v1/licensing/validate"');
    expect(runner).toContain('"/api/v1/licensing/entitlement"');
    expect(runner).toContain('authentication.user.role === "ADMIN"');
  });

  it("uses the exact Early Access assignment contract", () => {
    expect(runner).toContain('const PLAN_SLUG = "nexactcad-early-access"');
    expect(runner).toContain('const SOURCE = "ADMIN_EARLY_ACCESS"');
    expect(runner).toContain('const PRODUCT_ID = "nexactcad.desktop"');
    expect(runner).toContain('const AUDIENCE = "nexactcad-desktop"');
  });

  it("verifies the signed snapshot and canonical catalog", () => {
    expect(runner).toContain("createPublicKey");
    expect(runner).toContain("signatureVerified: true");
    expect(runner).toContain("CAPABILITY_CATALOG_MISMATCH");
    expect(runner).toContain("FORBIDDEN_CAPABILITY_PRESENT");
  });

  it("keeps the password and tokens out of source, output and storage", () => {
    expect(prompt).toContain("Read-Host");
    expect(prompt).toContain("-AsSecureString");
    expect(prompt).toContain("ZeroFreeBSTR");
    expect(runner).not.toContain("console.log(accessToken)");
    expect(runner).not.toContain("writeFile");
    expect(runner).not.toContain("admin@nexact.com.br");
  });

  it("logs out the temporary authenticated session", () => {
    expect(runner).toContain('"/api/v1/nexact-id/logout"');
    expect(runner).toContain("accessToken = undefined");
  });
});

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("NXT-ADMIN-BOOT-01 first administrator bootstrap", () => {
  const script = readFileSync(
    join(process.cwd(), "scripts/nxt-first-admin-bootstrap.mjs"),
    "utf8",
  );

  it("requires an explicit target and execute switch", () => {
    expect(script).toContain('argv.includes("--execute")');
    expect(script).toContain('argv.indexOf("--target")');
    expect(script).toContain("NEXACT_BOOTSTRAP_TARGET");
    expect(script).not.toContain("admin@nexact.com.br");
  });

  it("serializes execution and closes after the first authority", () => {
    expect(script).toContain("pg_advisory_xact_lock");
    expect(script).toContain("role: { in: AUTHORITY_ROLES }");
    expect(script).toContain("NOOP_AUTHORITY_EXISTS");
    expect(script).toContain("BOOTSTRAP_ALREADY_CONSUMED");
    expect(script).toContain('isolationLevel: "Serializable"');
  });

  it("enforces target preconditions and the minimum effective administrative role", () => {
    expect(script).toContain('status !== "ACTIVE"');
    expect(script).toContain('role !== "CLIENT"');
    expect(script).toContain('const TARGET_ROLE = "ADMIN"');
    expect(script).toContain("promoted.count !== 1");
  });

  it("writes a system audit event without a reusable credential", () => {
    expect(script).toContain('const BOOTSTRAP_ACTOR = "SYSTEM_BOOTSTRAP"');
    expect(script).toContain(
      'const BOOTSTRAP_ACTION = "FIRST_PLATFORM_ADMIN_BOOTSTRAP"',
    );
    expect(script).toContain("correlationId: auditId");
    expect(script).toContain("beforeRole: user.role");
    expect(script).toContain("afterRole: TARGET_ROLE");
    expect(script).not.toMatch(/PASSWORD|COOKIE|PRIVATE_KEY|BOOTSTRAP_SECRET/);
  });

  it("redacts the human identifier from command output", () => {
    const publicOutput = script.slice(
      script.indexOf("function publicResult"),
      script.indexOf("async function inspectAndMaybeBootstrap"),
    );
    expect(publicOutput).not.toMatch(/\btarget\s*:/);
    expect(script).not.toContain("email: user.email");
    expect(script).not.toContain("nexactId: user.nexactId");
  });
});

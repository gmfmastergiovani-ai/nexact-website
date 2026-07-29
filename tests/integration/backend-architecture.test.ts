import { describe, expect, it } from "vitest";

import { authProviders } from "@/server/auth/auth-architecture";
import { isDatabaseConfigured } from "@/server/database/prisma";
import { getHealthStatus } from "@/server/observability/health";
import { checkRateLimit } from "@/server/middleware/rate-limit";
import { hasPermission } from "@/server/middleware/rbac";
import { adminRoutePermissions } from "@/server/admin/admin-permissions";
import { aiProvider } from "@/server/ai/provider";
import {
  createPlatformError,
  createPlatformLog,
  getPlatformModule,
  platformConfig,
  platformModuleManifest,
  toKebabCase,
} from "@/platform";

describe("backend architecture", () => {
  it("exposes health status without requiring a database connection", () => {
    const health = getHealthStatus();

    expect(health.status).toBe("ok");
    expect(health.database.provider).toBe("PostgreSQL");
  });

  it("keeps Supabase/PostgreSQL optional in local mode", () => {
    expect(typeof isDatabaseConfigured()).toBe("boolean");
  });

  it("documents required authentication providers", () => {
    expect(authProviders).toContain("google");
    expect(authProviders).toContain("microsoft");
    expect(authProviders).toContain("github");
    expect(authProviders).toContain("apple");
    expect(authProviders).toContain("magic-link");
  });

  it("enforces RBAC permission mapping", () => {
    expect(hasPermission("admin", "admin:read")).toBe(true);
    expect(hasPermission("member", "admin:write")).toBe(false);
  });

  it("applies an in-memory rate limit contract", () => {
    expect(checkRateLimit("test-key", 1, 60).allowed).toBe(true);
    expect(checkRateLimit("test-key", 1, 60).allowed).toBe(false);
  });

  it("maps admin routes to protected permissions", () => {
    expect(
      adminRoutePermissions.some((route) => route.href === "/admin/dashboard"),
    ).toBe(true);
    expect(adminRoutePermissions.every((route) => route.roles.length > 0)).toBe(
      true,
    );
  });

  it("keeps the AI provider abstract and swappable", async () => {
    const response = await aiProvider.complete({
      messages: [{ content: "Resuma feedbacks críticos.", role: "user" }],
    });

    expect(response.provider).toBe("mock");
    expect(response.content.length).toBeGreaterThan(20);
  });

  it("exposes the central platform infrastructure manifest", () => {
    expect(platformConfig.appName).toBe("NEXACT Platform");
    expect(platformConfig.primaryInitialConsumer).toBe("NexactCAD");
    expect(platformModuleManifest.length).toBeGreaterThanOrEqual(10);
    expect(getPlatformModule("identity")?.status).toBe("prepared");
    expect(getPlatformModule("institutional")?.layer).toBe(
      "institutional-site",
    );
  });

  it("standardizes platform errors, logs and shared utilities", () => {
    const error = createPlatformError(
      "VALIDATION_ERROR",
      "Campo obrigatório ausente.",
      "tests",
    );
    const log = createPlatformLog("info", "platform", "Contrato validado.");

    expect(error.code).toBe("VALIDATION_ERROR");
    expect(error.severity).toBe("error");
    expect(log.context).toBe("platform");
    expect(toKebabCase("NEXACT ID Central")).toBe("nexact-id-central");
  });
});

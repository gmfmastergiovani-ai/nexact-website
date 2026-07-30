import { readFileSync } from "node:fs";
import { join } from "node:path";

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

  it("keeps the central database schema and baseline migration aligned with P02 domains", () => {
    const schema = readFileSync(join(process.cwd(), "prisma/schema.prisma"), {
      encoding: "utf8",
    });
    const migration = readFileSync(
      join(process.cwd(), "prisma/migrations/000001_init/migration.sql"),
      { encoding: "utf8" },
    );

    for (const model of [
      "NexactIdentity",
      "AuthAccount",
      "AuthToken",
      "Company",
      "UserDevice",
      "InstallerPackage",
      "ProductRelease",
      "AuditLog",
      "OrganizationSetting",
    ]) {
      expect(schema).toContain(`model ${model}`);
      expect(migration).toContain(`CREATE TABLE "${model}"`);
    }

    expect(schema).toContain("enum AuthProvider");
    expect(migration).toContain('CREATE TYPE "AuthProvider"');
  });

  it("keeps device management schema, migration and documentation aligned with P04", () => {
    const schema = readFileSync(join(process.cwd(), "prisma/schema.prisma"), {
      encoding: "utf8",
    });
    const migration = readFileSync(
      join(
        process.cwd(),
        "prisma/migrations/000002_device_management/migration.sql",
      ),
      { encoding: "utf8" },
    );
    const docs = readFileSync(
      join(process.cwd(), "docs/DEVICE-MANAGEMENT.md"),
      {
        encoding: "utf8",
      },
    );

    expect(schema).toMatch(/appVersion\s+String\?/);
    expect(schema).toMatch(/deletedAt\s+DateTime\?/);
    expect(migration).toContain('ADD COLUMN "appVersion" TEXT');
    expect(migration).toContain('ADD COLUMN "deletedAt" TIMESTAMP(3)');
    expect(docs).toContain("/api/v1/devices");
    expect(docs).toContain("/api/admin/devices");
    expect(docs).toContain("NexactCAD");
  });

  it("keeps central licensing schema, migration and documentation aligned with P05", () => {
    const schema = readFileSync(join(process.cwd(), "prisma/schema.prisma"), {
      encoding: "utf8",
    });
    const migration = readFileSync(
      join(
        process.cwd(),
        "prisma/migrations/000003_central_licensing/migration.sql",
      ),
      { encoding: "utf8" },
    );
    const docs = readFileSync(join(process.cwd(), "docs/LICENSING-SYSTEM.md"), {
      encoding: "utf8",
    });

    expect(schema).toContain("SUSPENDED");
    expect(schema).toMatch(/userId\s+String\?/);
    expect(schema).toMatch(/features\s+String\[\]/);
    expect(schema).toContain("lastValidatedAt DateTime?");
    expect(migration.toLowerCase()).toContain("central licensing");
    expect(migration).toContain('ADD COLUMN "features" TEXT[]');
    expect(docs).toContain("/api/v1/licensing/validate");
    expect(docs).toContain("Assinatura de decisões");
    expect(docs).toContain("NexactCAD");
  });

  it("keeps the NEXACT Admin module aligned with P06", () => {
    const adminData = readFileSync(join(process.cwd(), "src/data/admin.ts"), {
      encoding: "utf8",
    });
    const overviewApi = readFileSync(
      join(process.cwd(), "src/app/api/admin/overview/route.ts"),
      { encoding: "utf8" },
    );
    const overviewService = readFileSync(
      join(process.cwd(), "src/server/admin/admin-overview-service.ts"),
      { encoding: "utf8" },
    );
    const docs = readFileSync(join(process.cwd(), "docs/NEXACT-ADMIN.md"), {
      encoding: "utf8",
    });

    expect(adminData).toContain("/admin/organizations");
    expect(adminData).toContain("/admin/products");
    expect(adminData).toContain("/admin/devices");
    expect(overviewApi).toContain("assertAdminUser");
    expect(overviewService).toContain("adminOverviewService");
    expect(docs).toContain("/api/admin/overview");
    expect(docs).toContain("NEXACT ID");
  });

  it("keeps central platform APIs aligned with P07", () => {
    const contracts = readFileSync(
      join(process.cwd(), "src/server/api/platform-api.ts"),
      { encoding: "utf8" },
    );
    const openApi = readFileSync(
      join(process.cwd(), "src/server/api/openapi.ts"),
      { encoding: "utf8" },
    );
    const manifestRoute = readFileSync(
      join(process.cwd(), "src/app/api/v1/route.ts"),
      { encoding: "utf8" },
    );
    const docs = readFileSync(join(process.cwd(), "docs/CENTRAL-APIS.md"), {
      encoding: "utf8",
    });
    const proxy = readFileSync(join(process.cwd(), "src/proxy.ts"), {
      encoding: "utf8",
    });

    for (const apiModule of [
      "authentication",
      "users",
      "organizations",
      "products",
      "licensing",
      "devices",
      "downloads",
      "feedback",
      "configurations",
      "audit",
    ]) {
      expect(contracts).toContain(apiModule);
    }

    expect(openApi).toContain("openapi");
    expect(openApi).toContain("/api/v1/openapi.json");
    expect(manifestRoute).toContain("centralApiModules");
    expect(proxy).toContain("API_CORS_ORIGIN");
    expect(proxy).toContain("RATE_LIMITED");
    expect(docs).toContain("https://www.nexact.com.br/api/v1");
    expect(docs).toContain("Nenhum produto deve acessar diretamente o banco");
  });

  it("keeps distribution and updates infrastructure aligned with P08", () => {
    const service = readFileSync(
      join(process.cwd(), "src/server/distribution/distribution-service.ts"),
      { encoding: "utf8" },
    );
    const updatesRoute = readFileSync(
      join(process.cwd(), "src/app/api/v1/updates/check/route.ts"),
      { encoding: "utf8" },
    );
    const distributionRoute = readFileSync(
      join(process.cwd(), "src/app/api/v1/distribution/route.ts"),
      { encoding: "utf8" },
    );
    const adminDownloadsRoute = readFileSync(
      join(process.cwd(), "src/app/api/admin/downloads/route.ts"),
      { encoding: "utf8" },
    );
    const docs = readFileSync(
      join(process.cwd(), "docs/DISTRIBUTION-UPDATES.md"),
      { encoding: "utf8" },
    );

    expect(service).toContain("HMAC-SHA256");
    expect(service).toContain("NexactCAD");
    expect(service).toContain("stable");
    expect(service).toContain("development");
    expect(updatesRoute).toContain("updateCheckSchema");
    expect(distributionRoute).toContain("distributionService.getCatalog");
    expect(adminDownloadsRoute).toContain("assertAdminUser");
    expect(docs).toContain("/api/v1/updates/check");
    expect(docs).toContain("UPDATE_SIGNING_SECRET");
  });

  it("keeps release management aligned with P09", () => {
    const service = readFileSync(
      join(process.cwd(), "src/server/releases/release-management-service.ts"),
      { encoding: "utf8" },
    );
    const route = readFileSync(
      join(process.cwd(), "src/app/api/admin/releases/route.ts"),
      { encoding: "utf8" },
    );
    const page = readFileSync(
      join(process.cwd(), "src/app/admin/releases/page.tsx"),
      { encoding: "utf8" },
    );
    const docs = readFileSync(
      join(process.cwd(), "docs/RELEASE-MANAGEMENT.md"),
      {
        encoding: "utf8",
      },
    );

    expect(service).toContain("createReleaseSchema");
    expect(service).toContain("ReleasePublished");
    expect(service).toContain("ReleaseCloned");
    expect(route).toContain("assertAdminWriteUser");
    expect(page).toContain("/api/admin/releases/:id/publish");
    expect(docs).toContain("/api/admin/releases/:id/history");
    expect(docs).toContain("NexactCAD");
  });

  it("keeps the central feedback panel aligned with P10", () => {
    const schema = readFileSync(join(process.cwd(), "prisma/schema.prisma"), {
      encoding: "utf8",
    });
    const migration = readFileSync(
      join(
        process.cwd(),
        "prisma/migrations/000004_feedback_center/migration.sql",
      ),
      { encoding: "utf8" },
    );
    const service = readFileSync(
      join(process.cwd(), "src/server/feedback/feedback-center-service.ts"),
      { encoding: "utf8" },
    );
    const publicRoute = readFileSync(
      join(process.cwd(), "src/app/api/v1/feedbacks/route.ts"),
      { encoding: "utf8" },
    );
    const adminRoute = readFileSync(
      join(process.cwd(), "src/app/api/admin/feedback/route.ts"),
      { encoding: "utf8" },
    );
    const page = readFileSync(
      join(process.cwd(), "src/app/admin/feedback/page.tsx"),
      { encoding: "utf8" },
    );
    const docs = readFileSync(join(process.cwd(), "docs/FEEDBACK-CENTER.md"), {
      encoding: "utf8",
    });

    for (const field of [
      "category",
      "productVersion",
      "channel",
      "platform",
      "architecture",
      "diagnostics",
    ]) {
      expect(schema).toContain(field);
      expect(migration).toContain(field);
    }

    expect(service).toContain("feedbackCreateSchema");
    expect(service).toContain("FeedbackUpdated");
    expect(service).toContain("getHistory");
    expect(publicRoute).toContain("feedbackCenterService.createFeedback");
    expect(adminRoute).toContain("assertAdminWriteUser");
    expect(page).toContain("Painel Central de Feedback");
    expect(page).toContain("/api/admin/feedback/:id/history");
    expect(docs).toContain("POST /api/v1/feedbacks");
    expect(docs).toContain("NexactCAD");
  });

  it("keeps the official Download Center aligned with P11", () => {
    const service = readFileSync(
      join(process.cwd(), "src/server/downloads/download-center-service.ts"),
      { encoding: "utf8" },
    );
    const publicRoute = readFileSync(
      join(process.cwd(), "src/app/api/v1/downloads/route.ts"),
      { encoding: "utf8" },
    );
    const downloadRoute = readFileSync(
      join(process.cwd(), "src/app/api/v1/downloads/[id]/route.ts"),
      { encoding: "utf8" },
    );
    const adminRoute = readFileSync(
      join(process.cwd(), "src/app/api/admin/downloads/route.ts"),
      { encoding: "utf8" },
    );
    const page = readFileSync(
      join(process.cwd(), "src/app/admin/downloads/page.tsx"),
      { encoding: "utf8" },
    );
    const docs = readFileSync(join(process.cwd(), "docs/DOWNLOAD-CENTER.md"), {
      encoding: "utf8",
    });
    const openApi = readFileSync(
      join(process.cwd(), "src/server/api/openapi.ts"),
      { encoding: "utf8" },
    );

    expect(service).toContain("downloadCenterService");
    expect(service).toContain("download.requested");
    expect(service).toContain("licensingService.validateAccess");
    expect(publicRoute).toContain("downloadCenterService.getCatalog");
    expect(downloadRoute).toContain("requestDownload");
    expect(adminRoute).toContain("assertAdminUser");
    expect(page).toContain("Central de Downloads");
    expect(page).toContain("GET /api/v1/downloads/latest");
    expect(docs).toContain("GET /api/v1/downloads/:id");
    expect(docs).toContain("NexactCAD");
    expect(openApi).toContain("/api/v1/downloads/history");
  });
});

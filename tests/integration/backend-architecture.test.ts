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

  it("keeps central user and organization management aligned with P12", () => {
    const schema = readFileSync(join(process.cwd(), "prisma/schema.prisma"), {
      encoding: "utf8",
    });
    const migration = readFileSync(
      join(
        process.cwd(),
        "prisma/migrations/000005_identity_organizations/migration.sql",
      ),
      { encoding: "utf8" },
    );
    const service = readFileSync(
      join(
        process.cwd(),
        "src/server/identity-management/identity-management-service.ts",
      ),
      { encoding: "utf8" },
    );
    const adminUsersRoute = readFileSync(
      join(process.cwd(), "src/app/api/admin/users/route.ts"),
      { encoding: "utf8" },
    );
    const adminOrganizationsRoute = readFileSync(
      join(process.cwd(), "src/app/api/admin/organizations/route.ts"),
      { encoding: "utf8" },
    );
    const usersPage = readFileSync(
      join(process.cwd(), "src/app/admin/users/page.tsx"),
      { encoding: "utf8" },
    );
    const organizationsPage = readFileSync(
      join(process.cwd(), "src/app/admin/organizations/page.tsx"),
      { encoding: "utf8" },
    );
    const docs = readFileSync(
      join(process.cwd(), "docs/IDENTITY-ORGANIZATIONS.md"),
      { encoding: "utf8" },
    );
    const openApi = readFileSync(
      join(process.cwd(), "src/server/api/openapi.ts"),
      { encoding: "utf8" },
    );

    for (const model of [
      "OrganizationTeam",
      "OrganizationMember",
      "OrganizationInvitation",
    ]) {
      expect(schema).toContain(`model ${model}`);
      expect(migration).toContain(`CREATE TABLE "${model}"`);
    }

    expect(schema).toContain("enum OrganizationType");
    expect(schema).toContain("enum OrganizationMemberRole");
    expect(schema).toContain("enum InvitationStatus");
    expect(service).toContain("identityManagementService");
    expect(service).toContain("inviteMember");
    expect(service).toContain("organization.invitation.accepted");
    expect(adminUsersRoute).toContain("assertAdminUser");
    expect(adminOrganizationsRoute).toContain("assertAdminWriteUser");
    expect(usersPage).toContain("Identidade Central");
    expect(organizationsPage).toContain("Governança Organizacional");
    expect(docs).toContain("/api/admin/organizations/invitations");
    expect(openApi).toContain("/api/admin/organizations/members/{id}");
  });

  it("keeps the central product, plan and license catalog aligned with P13", () => {
    const schema = readFileSync(join(process.cwd(), "prisma/schema.prisma"), {
      encoding: "utf8",
    });
    const migration = readFileSync(
      join(
        process.cwd(),
        "prisma/migrations/000006_central_catalog/migration.sql",
      ),
      { encoding: "utf8" },
    );
    const service = readFileSync(
      join(process.cwd(), "src/server/catalog/catalog-service.ts"),
      { encoding: "utf8" },
    );
    const licensing = readFileSync(
      join(process.cwd(), "src/server/licensing/licensing-service.ts"),
      { encoding: "utf8" },
    );
    const productsRoute = readFileSync(
      join(process.cwd(), "src/app/api/admin/products/route.ts"),
      { encoding: "utf8" },
    );
    const plansRoute = readFileSync(
      join(process.cwd(), "src/app/api/admin/plans/route.ts"),
      { encoding: "utf8" },
    );
    const productsPage = readFileSync(
      join(process.cwd(), "src/app/admin/products/page.tsx"),
      { encoding: "utf8" },
    );
    const plansPage = readFileSync(
      join(process.cwd(), "src/app/admin/plans/page.tsx"),
      { encoding: "utf8" },
    );
    const docs = readFileSync(join(process.cwd(), "docs/PRODUCT-CATALOG.md"), {
      encoding: "utf8",
    });
    const openApi = readFileSync(
      join(process.cwd(), "src/server/api/openapi.ts"),
      { encoding: "utf8" },
    );

    for (const model of [
      "ProductFeature",
      "PlanFeature",
      "PlanBenefit",
      "CommercialPackage",
      "PackageProduct",
      "PackagePlan",
    ]) {
      expect(schema).toContain(`model ${model}`);
      expect(migration).toContain(`CREATE TABLE "${model}"`);
    }

    expect(schema).toContain("enum CatalogItemKind");
    expect(schema).toContain("enum PlanType");
    expect(schema).toContain("enum PackageType");
    expect(service).toContain("catalogService");
    expect(service).toContain("resolvePlanFeatureKeys");
    expect(licensing).toContain("catalogService.resolvePlanFeatureKeys");
    expect(productsRoute).toContain("assertAdminWriteUser");
    expect(plansRoute).toContain("createCatalogPlanSchema");
    expect(productsPage).toContain("Catálogo Central");
    expect(plansPage).toContain("Catálogo Comercial");
    expect(docs).toContain("/api/admin/catalog/plan-features");
    expect(openApi).toContain("/api/admin/catalog/packages");
  });

  it("keeps the IAM/RBAC system aligned with P14", () => {
    const schema = readFileSync(join(process.cwd(), "prisma/schema.prisma"), {
      encoding: "utf8",
    });
    const migration = readFileSync(
      join(process.cwd(), "prisma/migrations/000007_iam_rbac/migration.sql"),
      { encoding: "utf8" },
    );
    const service = readFileSync(
      join(process.cwd(), "src/server/iam/iam-service.ts"),
      { encoding: "utf8" },
    );
    const policy = readFileSync(
      join(process.cwd(), "src/server/iam/iam-policy.ts"),
      { encoding: "utf8" },
    );
    const adminAuth = readFileSync(
      join(process.cwd(), "src/server/admin/admin-auth.ts"),
      { encoding: "utf8" },
    );
    const rolesRoute = readFileSync(
      join(process.cwd(), "src/app/api/admin/iam/roles/route.ts"),
      { encoding: "utf8" },
    );
    const assignmentsRoute = readFileSync(
      join(process.cwd(), "src/app/api/admin/iam/assignments/route.ts"),
      { encoding: "utf8" },
    );
    const rolesPage = readFileSync(
      join(process.cwd(), "src/app/admin/roles/page.tsx"),
      { encoding: "utf8" },
    );
    const docs = readFileSync(join(process.cwd(), "docs/IAM-RBAC.md"), {
      encoding: "utf8",
    });
    const openApi = readFileSync(
      join(process.cwd(), "src/server/api/openapi.ts"),
      { encoding: "utf8" },
    );

    for (const model of [
      "IamPermission",
      "IamRole",
      "IamRolePermission",
      "IamRoleAssignment",
      "IamPolicy",
    ]) {
      expect(schema).toContain(`model ${model}`);
      expect(migration).toContain(`CREATE TABLE "${model}"`);
    }

    expect(schema).toContain("enum PermissionEffect");
    expect(schema).toContain("enum PermissionScope");
    expect(schema).toContain("enum PermissionAction");
    expect(service).toContain("iamService");
    expect(service).toContain("ensureSystemCatalog");
    expect(service).toContain("iam.access.denied");
    expect(policy).toContain("iam:administer");
    expect(policy).toContain("prismaUserRoleToIamRole");
    expect(adminAuth).toContain("hasIamPermission");
    expect(rolesRoute).toContain("assertAdminWriteUser");
    expect(assignmentsRoute).toContain("assignIamRoleSchema");
    expect(rolesPage).toContain("IAM/RBAC");
    expect(docs).toContain("/api/admin/iam/roles");
    expect(docs).toContain("ABAC");
    expect(openApi).toContain("/api/admin/iam/role-permissions");
  });

  it("keeps monitoring, observability and audit aligned with P15", () => {
    const schema = readFileSync(join(process.cwd(), "prisma/schema.prisma"), {
      encoding: "utf8",
    });
    const migration = readFileSync(
      join(
        process.cwd(),
        "prisma/migrations/000008_observability_monitoring/migration.sql",
      ),
      { encoding: "utf8" },
    );
    const service = readFileSync(
      join(process.cwd(), "src/server/observability/observability-service.ts"),
      { encoding: "utf8" },
    );
    const health = readFileSync(
      join(process.cwd(), "src/server/observability/health.ts"),
      { encoding: "utf8" },
    );
    const http = readFileSync(join(process.cwd(), "src/server/api/http.ts"), {
      encoding: "utf8",
    });
    const analyticsPage = readFileSync(
      join(process.cwd(), "src/app/admin/analytics/page.tsx"),
      { encoding: "utf8" },
    );
    const logsRoute = readFileSync(
      join(process.cwd(), "src/app/api/admin/observability/logs/route.ts"),
      { encoding: "utf8" },
    );
    const docs = readFileSync(
      join(process.cwd(), "docs/OBSERVABILITY-AUDIT.md"),
      { encoding: "utf8" },
    );
    const openApi = readFileSync(
      join(process.cwd(), "src/server/api/openapi.ts"),
      { encoding: "utf8" },
    );

    expect(schema).toContain("model ObservabilityMetric");
    expect(schema).toContain("model ObservabilityAlert");
    expect(schema).toContain("requestId  String?");
    expect(migration).toContain('CREATE TABLE "ObservabilityMetric"');
    expect(migration).toContain('CREATE TABLE "ObservabilityAlert"');
    expect(service).toContain("observabilityService");
    expect(service).toContain("recordLog");
    expect(service).toContain("recordAudit");
    expect(service).toContain("recordMetric");
    expect(service).toContain("createAlert");
    expect(health).toContain("Observabilidade");
    expect(http).toContain("observabilityService.recordLog");
    expect(analyticsPage).toContain("Monitoramento");
    expect(logsRoute).toContain("observabilityService.listLogs");
    expect(docs).toContain("/api/admin/observability");
    expect(openApi).toContain("/api/admin/observability/alerts");
  });

  it("keeps the developer portal and technical documentation aligned with P16", () => {
    const portalData = readFileSync(
      join(process.cwd(), "src/data/developer-portal.ts"),
      { encoding: "utf8" },
    );
    const portalPage = readFileSync(
      join(process.cwd(), "src/app/desenvolvedores/page.tsx"),
      { encoding: "utf8" },
    );
    const apiPage = readFileSync(
      join(process.cwd(), "src/app/desenvolvedores/api/page.tsx"),
      { encoding: "utf8" },
    );
    const guidesPage = readFileSync(
      join(process.cwd(), "src/app/desenvolvedores/guias/page.tsx"),
      { encoding: "utf8" },
    );
    const architecturePage = readFileSync(
      join(process.cwd(), "src/app/desenvolvedores/arquitetura/page.tsx"),
      { encoding: "utf8" },
    );
    const portalRoute = readFileSync(
      join(process.cwd(), "src/app/api/v1/developer-portal/route.ts"),
      { encoding: "utf8" },
    );
    const docs = readFileSync(join(process.cwd(), "docs/DEVELOPER-PORTAL.md"), {
      encoding: "utf8",
    });
    const openApi = readFileSync(
      join(process.cwd(), "src/server/api/openapi.ts"),
      { encoding: "utf8" },
    );

    expect(portalData).toContain("developerApiEndpoints");
    expect(portalData).toContain("searchDeveloperContent");
    expect(portalData).toContain("/api/v1/nexact-id/login");
    expect(portalData).toContain("/api/v1/licensing/validate");
    expect(portalData).toContain("developerDocVersions");
    expect(portalPage).toContain("Portal do Desenvolvedor");
    expect(apiPage).toContain("Documentação das APIs");
    expect(guidesPage).toContain("Guias técnicos");
    expect(architecturePage).toContain("Arquitetura da plataforma");
    expect(portalRoute).toContain("developerApiEndpoints");
    expect(docs).toContain("/desenvolvedores/api");
    expect(docs).toContain("Versionamento");
    expect(openApi).toContain("/api/v1/developer-portal");
  });
});

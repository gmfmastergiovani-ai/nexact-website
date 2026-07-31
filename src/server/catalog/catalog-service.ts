import { Prisma, type User } from "@prisma/client";
import { z } from "zod";

import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { mockApps, mockLicenses, mockPlans } from "@/server/mock/platform-data";
import { serviceError, serviceOk } from "@/server/services/service-result";

const entityStatusSchema = z.enum([
  "active",
  "inactive",
  "pending",
  "suspended",
  "archived",
]);

export const catalogItemKindSchema = z.enum(["product", "service", "module"]);
export const catalogPlanTypeSchema = z.enum([
  "free",
  "beta",
  "trial",
  "monthly",
  "annual",
  "lifetime",
  "corporate",
  "educational",
  "custom",
]);
export const catalogPackageTypeSchema = z.enum([
  "bundle",
  "ecosystem",
  "service",
  "custom",
]);

export const catalogListQuerySchema = z.object({
  category: z.string().min(1).optional(),
  kind: catalogItemKindSchema.optional(),
  order: z.enum(["asc", "desc"]).default("asc"),
  packageType: catalogPackageTypeSchema.optional(),
  platform: z.string().min(1).optional(),
  q: z.string().min(1).optional(),
  sort: z
    .enum(["createdAt", "name", "order", "priceCents", "status", "type"])
    .default("order"),
  status: entityStatusSchema.optional(),
  type: catalogPlanTypeSchema.optional(),
});

export const createCatalogProductSchema = z.object({
  category: z.string().min(2).max(80),
  description: z.string().min(10).max(600),
  internalCode: z.string().min(2).max(80).optional(),
  kind: catalogItemKindSchema.default("product"),
  longDescription: z.string().max(3000).optional(),
  minimumVersion: z.string().max(40).optional(),
  name: z.string().min(2).max(160),
  order: z.number().int().min(0).default(0),
  platforms: z
    .array(z.enum(["WINDOWS", "MACOS", "LINUX", "ANDROID", "IOS", "WEB"]))
    .default(["WEB"]),
  shortName: z.string().min(2).max(80),
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  status: z
    .enum(["AVAILABLE", "BETA", "COMING_SOON", "DISCONTINUED"])
    .default("COMING_SOON"),
  tags: z.array(z.string().min(1).max(40)).default([]),
  version: z.string().min(1).max(40).default("0.0.0"),
});

export const createCatalogPlanSchema = z.object({
  appLimit: z.number().int().positive().nullable().optional(),
  benefits: z
    .array(
      z.object({
        description: z.string().min(2).max(500),
        key: z
          .string()
          .min(2)
          .max(80)
          .regex(/^[a-z0-9-]+$/),
        title: z.string().min(2).max(120),
      }),
    )
    .default([]),
  currency: z.string().min(3).max(3).default("BRL"),
  description: z.string().min(10).max(800),
  deviceLimit: z.number().int().positive().nullable().optional(),
  features: z.array(z.string().min(1).max(80)).default([]),
  internalCode: z.string().min(2).max(80).optional(),
  name: z.string().min(2).max(120),
  priceCents: z.number().int().min(0).nullable().optional(),
  seats: z.number().int().positive().nullable().optional(),
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  trialDays: z.number().int().min(0).max(365).optional(),
  type: catalogPlanTypeSchema.default("custom"),
});

export const createProductFeatureSchema = z.object({
  appId: z.string().min(1),
  description: z.string().min(5).max(700),
  enabled: z.boolean().default(true),
  exclusive: z.boolean().default(false),
  key: z
    .string()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/),
  module: z.string().min(2).max(100).optional(),
  name: z.string().min(2).max(140),
});

export const linkPlanFeatureSchema = z.object({
  enabled: z.boolean().default(true),
  featureId: z.string().min(1),
  limitValue: z.string().max(120).optional(),
  planId: z.string().min(1),
});

export const createCommercialPackageSchema = z.object({
  description: z.string().min(10).max(800),
  internalCode: z.string().min(2).max(80).optional(),
  name: z.string().min(2).max(120),
  order: z.number().int().min(0).default(0),
  planIds: z.array(z.string().min(1)).default([]),
  productIds: z.array(z.string().min(1)).default([]),
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  type: catalogPackageTypeSchema.default("bundle"),
});

type CatalogListQuery = Partial<z.infer<typeof catalogListQuerySchema>>;

const statusToPrisma = {
  active: "ACTIVE",
  archived: "ARCHIVED",
  inactive: "INACTIVE",
  pending: "PENDING",
  suspended: "SUSPENDED",
} as const;

const kindToPrisma = {
  module: "MODULE",
  product: "PRODUCT",
  service: "SERVICE",
} as const;

const kindFromPrisma = {
  MODULE: "module",
  PRODUCT: "product",
  SERVICE: "service",
} as const;

const planTypeToPrisma = {
  annual: "ANNUAL",
  beta: "BETA",
  corporate: "CORPORATE",
  custom: "CUSTOM",
  educational: "EDUCATIONAL",
  free: "FREE",
  lifetime: "LIFETIME",
  monthly: "MONTHLY",
  trial: "TRIAL",
} as const;

const planTypeFromPrisma = {
  ANNUAL: "annual",
  BETA: "beta",
  CORPORATE: "corporate",
  CUSTOM: "custom",
  EDUCATIONAL: "educational",
  FREE: "free",
  LIFETIME: "lifetime",
  MONTHLY: "monthly",
  TRIAL: "trial",
} as const;

const packageTypeToPrisma = {
  bundle: "BUNDLE",
  custom: "CUSTOM",
  ecosystem: "ECOSYSTEM",
  service: "SERVICE",
} as const;

const packageTypeFromPrisma = {
  BUNDLE: "bundle",
  CUSTOM: "custom",
  ECOSYSTEM: "ecosystem",
  SERVICE: "service",
} as const;

const toJsonInput = (value: Record<string, unknown>) =>
  value as Prisma.InputJsonValue;

async function auditCatalog(params: {
  action: string;
  actorId?: string | null;
  entityId?: string | null;
  entityType: string;
  metadata?: Record<string, unknown>;
}) {
  if (!isDatabaseConfigured()) return;

  await prisma.auditLog.create({
    data: {
      action: params.action,
      actorId: params.actorId,
      entityId: params.entityId,
      entityType: params.entityType,
      metadata: params.metadata ? toJsonInput(params.metadata) : undefined,
    },
  });
}

function fallbackProducts(filters: CatalogListQuery = {}) {
  const search = filters.q?.toLowerCase();
  const data = mockApps
    .filter((app) =>
      search
        ? app.name.toLowerCase().includes(search) ||
          app.slug.toLowerCase().includes(search)
        : true,
    )
    .map((app) => ({
      ...app,
      catalogKindLabel: "product",
      featuresCount: 3,
      internalCode: app.slug.toUpperCase().replaceAll("-", "_"),
      licensesCount: mockLicenses.filter((license) => license.appId === app.id)
        .length,
      minimumVersion: app.version,
      packagesCount: app.tags.filter((tag) => tag.startsWith("facil-")).length,
      releasesCount: 1,
    }));

  return { data, total: data.length };
}

function fallbackPlans(filters: CatalogListQuery = {}) {
  const search = filters.q?.toLowerCase();
  const data = mockPlans
    .filter((plan) =>
      search
        ? plan.name.toLowerCase().includes(search) ||
          plan.id.toLowerCase().includes(search)
        : true,
    )
    .map((plan) => ({
      ...plan,
      benefitsCount: plan.features.length,
      deviceLimit: plan.tier === "free" ? 1 : 5,
      featureLinksCount: plan.features.length,
      internalCode: plan.id.toUpperCase().replaceAll("-", "_"),
      licensesCount: mockLicenses.filter(
        (license) => license.planId === plan.id,
      ).length,
      seats: plan.tier === "free" ? 1 : 5,
      typeLabel: plan.tier,
    }));

  return { data, total: data.length };
}

const fallbackFeatures = [
  {
    appName: "Checklist Fácil",
    enabled: true,
    exclusive: false,
    id: "feature-checklists-digital",
    key: "checklists-digitais",
    module: "Execução",
    name: "Checklists digitais",
    plansCount: 2,
  },
  {
    appName: "NexactCAD",
    enabled: true,
    exclusive: true,
    id: "feature-cad-license-control",
    key: "cad-license-control",
    module: "Licenciamento",
    name: "Validação de licença por dispositivo",
    plansCount: 1,
  },
] as const;

const fallbackPackages = [
  {
    id: "package-facil-life",
    name: "Fácil Life",
    plansCount: 1,
    productsCount: 2,
    slug: "facil-life",
    status: "active",
    typeLabel: "bundle",
  },
  {
    id: "package-facil-360",
    name: "Fácil 360",
    plansCount: 1,
    productsCount: 6,
    slug: "facil-360",
    status: "active",
    typeLabel: "ecosystem",
  },
] as const;

export const catalogService = {
  async createFeature(
    input: z.infer<typeof createProductFeatureSchema>,
    actor?: Pick<User, "id"> | null,
  ) {
    if (!isDatabaseConfigured()) {
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para criação real de recursos.",
      );
    }

    try {
      const feature = await prisma.productFeature.create({
        data: {
          appId: input.appId,
          description: input.description,
          enabled: input.enabled,
          exclusive: input.exclusive,
          key: input.key,
          module: input.module,
          name: input.name,
        },
      });

      await auditCatalog({
        action: "catalog.feature.created",
        actorId: actor?.id,
        entityId: feature.id,
        entityType: "ProductFeature",
      });

      return serviceOk(feature);
    } catch (error) {
      console.error("[Catalog] createFeature", error);
      return serviceError("CONFLICT", "Não foi possível criar o recurso.");
    }
  },

  async createPackage(
    input: z.infer<typeof createCommercialPackageSchema>,
    actor?: Pick<User, "id"> | null,
  ) {
    if (!isDatabaseConfigured()) {
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para criação real de pacotes.",
      );
    }

    try {
      const commercialPackage = await prisma.commercialPackage.create({
        data: {
          description: input.description,
          internalCode: input.internalCode,
          name: input.name,
          order: input.order,
          plans: {
            create: input.planIds.map((planId) => ({ planId })),
          },
          products: {
            create: input.productIds.map((appId) => ({ appId })),
          },
          slug: input.slug,
          type: packageTypeToPrisma[input.type],
        },
        include: {
          _count: { select: { plans: true, products: true } },
        },
      });

      await auditCatalog({
        action: "catalog.package.created",
        actorId: actor?.id,
        entityId: commercialPackage.id,
        entityType: "CommercialPackage",
      });

      return serviceOk(commercialPackage);
    } catch (error) {
      console.error("[Catalog] createPackage", error);
      return serviceError("CONFLICT", "Não foi possível criar o pacote.");
    }
  },

  async createPlan(
    input: z.infer<typeof createCatalogPlanSchema>,
    actor?: Pick<User, "id"> | null,
  ) {
    if (!isDatabaseConfigured()) {
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para criação real de planos.",
      );
    }

    try {
      const plan = await prisma.plan.create({
        data: {
          appLimit: input.appLimit,
          benefits: {
            create: input.benefits.map((benefit, index) => ({
              description: benefit.description,
              key: benefit.key,
              priority: index,
              title: benefit.title,
            })),
          },
          currency: input.currency,
          description: input.description,
          deviceLimit: input.deviceLimit,
          features: input.features,
          internalCode: input.internalCode,
          name: input.name,
          priceCents: input.priceCents,
          seats: input.seats,
          slug: input.slug,
          trialDays: input.trialDays,
          type: planTypeToPrisma[input.type],
        },
        include: {
          _count: {
            select: { benefits: true, featureLinks: true, licenses: true },
          },
          benefits: true,
        },
      });

      await auditCatalog({
        action: "catalog.plan.created",
        actorId: actor?.id,
        entityId: plan.id,
        entityType: "Plan",
      });

      return serviceOk(plan);
    } catch (error) {
      console.error("[Catalog] createPlan", error);
      return serviceError("CONFLICT", "Não foi possível criar o plano.");
    }
  },

  async createProduct(
    input: z.infer<typeof createCatalogProductSchema>,
    actor?: Pick<User, "id"> | null,
  ) {
    if (!isDatabaseConfigured()) {
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para criação real de produtos.",
      );
    }

    try {
      const product = await prisma.app.create({
        data: {
          catalogKind: kindToPrisma[input.kind],
          category: input.category,
          description: input.description,
          internalCode: input.internalCode,
          longDescription: input.longDescription,
          minimumVersion: input.minimumVersion,
          name: input.name,
          order: input.order,
          shortName: input.shortName,
          slug: input.slug,
          status: input.status,
          supportedPlatforms: input.platforms,
          tags: input.tags,
          version: input.version,
        },
      });

      await auditCatalog({
        action: "catalog.product.created",
        actorId: actor?.id,
        entityId: product.id,
        entityType: "App",
      });

      return serviceOk(product);
    } catch (error) {
      console.error("[Catalog] createProduct", error);
      return serviceError("CONFLICT", "Não foi possível criar o produto.");
    }
  },

  async linkFeatureToPlan(
    input: z.infer<typeof linkPlanFeatureSchema>,
    actor?: Pick<User, "id"> | null,
  ) {
    if (!isDatabaseConfigured()) {
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para associação real de recursos.",
      );
    }

    try {
      const link = await prisma.planFeature.upsert({
        create: {
          enabled: input.enabled,
          featureId: input.featureId,
          limitValue: input.limitValue,
          planId: input.planId,
        },
        update: {
          enabled: input.enabled,
          limitValue: input.limitValue,
        },
        where: {
          planId_featureId: {
            featureId: input.featureId,
            planId: input.planId,
          },
        },
      });

      await auditCatalog({
        action: "catalog.plan_feature.linked",
        actorId: actor?.id,
        entityId: link.id,
        entityType: "PlanFeature",
      });

      return serviceOk(link);
    } catch (error) {
      console.error("[Catalog] linkFeatureToPlan", error);
      return serviceError("CONFLICT", "Não foi possível associar o recurso.");
    }
  },

  async listFeatures(filters: CatalogListQuery = {}) {
    if (!isDatabaseConfigured()) {
      return serviceOk({
        data: fallbackFeatures,
        total: fallbackFeatures.length,
      });
    }

    try {
      const features = await prisma.productFeature.findMany({
        include: {
          _count: { select: { planLinks: true } },
          app: { select: { id: true, name: true, slug: true } },
        },
        orderBy: { name: filters.order ?? "asc" },
        take: 100,
        where: {
          deletedAt: null,
          enabled:
            filters.status === "active"
              ? true
              : filters.status === "inactive"
                ? false
                : undefined,
          OR: filters.q
            ? [
                { name: { contains: filters.q, mode: "insensitive" } },
                { key: { contains: filters.q, mode: "insensitive" } },
                { module: { contains: filters.q, mode: "insensitive" } },
              ]
            : undefined,
        },
      });

      return serviceOk({
        data: features.map((feature) => ({
          ...feature,
          appName: feature.app.name,
          plansCount: feature._count.planLinks,
        })),
        total: features.length,
      });
    } catch (error) {
      console.error("[Catalog] listFeatures", error);
      return serviceOk({
        data: fallbackFeatures,
        total: fallbackFeatures.length,
      });
    }
  },

  async listPackages(filters: CatalogListQuery = {}) {
    if (!isDatabaseConfigured()) {
      return serviceOk({
        data: fallbackPackages,
        total: fallbackPackages.length,
      });
    }

    try {
      const packages = await prisma.commercialPackage.findMany({
        include: {
          _count: { select: { plans: true, products: true } },
        },
        orderBy:
          filters.sort === "name"
            ? { name: filters.order ?? "asc" }
            : { order: filters.order ?? "asc" },
        take: 100,
        where: {
          deletedAt: null,
          status: filters.status ? statusToPrisma[filters.status] : undefined,
          type: filters.packageType
            ? packageTypeToPrisma[filters.packageType]
            : undefined,
          OR: filters.q
            ? [
                { name: { contains: filters.q, mode: "insensitive" } },
                { slug: { contains: filters.q, mode: "insensitive" } },
                { internalCode: { contains: filters.q, mode: "insensitive" } },
              ]
            : undefined,
        },
      });

      return serviceOk({
        data: packages.map((item) => ({
          ...item,
          plansCount: item._count.plans,
          productsCount: item._count.products,
          typeLabel: packageTypeFromPrisma[item.type],
        })),
        total: packages.length,
      });
    } catch (error) {
      console.error("[Catalog] listPackages", error);
      return serviceOk({
        data: fallbackPackages,
        total: fallbackPackages.length,
      });
    }
  },

  async listPlans(filters: CatalogListQuery = {}) {
    if (!isDatabaseConfigured()) return serviceOk(fallbackPlans(filters));

    try {
      const plans = await prisma.plan.findMany({
        include: {
          _count: {
            select: {
              benefits: true,
              featureLinks: true,
              licenses: true,
              packages: true,
            },
          },
          benefits: { orderBy: { priority: "asc" }, take: 8 },
        },
        orderBy:
          filters.sort === "priceCents"
            ? { priceCents: filters.order ?? "asc" }
            : filters.sort === "name"
              ? { name: filters.order ?? "asc" }
              : { createdAt: filters.order ?? "desc" },
        take: 100,
        where: {
          deletedAt: null,
          status: filters.status ? statusToPrisma[filters.status] : undefined,
          type: filters.type ? planTypeToPrisma[filters.type] : undefined,
          OR: filters.q
            ? [
                { name: { contains: filters.q, mode: "insensitive" } },
                { slug: { contains: filters.q, mode: "insensitive" } },
                { internalCode: { contains: filters.q, mode: "insensitive" } },
              ]
            : undefined,
        },
      });

      return serviceOk({
        data: plans.map((plan) => ({
          ...plan,
          benefitsCount: plan._count.benefits,
          featureLinksCount: plan._count.featureLinks,
          licensesCount: plan._count.licenses,
          packagesCount: plan._count.packages,
          typeLabel: planTypeFromPrisma[plan.type],
        })),
        total: plans.length,
      });
    } catch (error) {
      console.error("[Catalog] listPlans", error);
      return serviceOk(fallbackPlans(filters));
    }
  },

  async listProducts(filters: CatalogListQuery = {}) {
    if (!isDatabaseConfigured()) return serviceOk(fallbackProducts(filters));

    try {
      const products = await prisma.app.findMany({
        include: {
          _count: {
            select: {
              features: true,
              licenses: true,
              packageItems: true,
              releases: true,
            },
          },
          features: {
            orderBy: { name: "asc" },
            take: 5,
            where: { deletedAt: null },
          },
        },
        orderBy:
          filters.sort === "name"
            ? { name: filters.order ?? "asc" }
            : { order: filters.order ?? "asc" },
        take: 100,
        where: {
          catalogKind: filters.kind ? kindToPrisma[filters.kind] : undefined,
          category: filters.category,
          deletedAt: null,
          status:
            filters.status === "active"
              ? { in: ["AVAILABLE", "BETA"] }
              : undefined,
          supportedPlatforms: filters.platform
            ? { has: filters.platform.toUpperCase() as never }
            : undefined,
          OR: filters.q
            ? [
                { name: { contains: filters.q, mode: "insensitive" } },
                { slug: { contains: filters.q, mode: "insensitive" } },
                { internalCode: { contains: filters.q, mode: "insensitive" } },
                { category: { contains: filters.q, mode: "insensitive" } },
              ]
            : undefined,
        },
      });

      return serviceOk({
        data: products.map((product) => ({
          ...product,
          catalogKindLabel: kindFromPrisma[product.catalogKind],
          featuresCount: product._count.features,
          licensesCount: product._count.licenses,
          packagesCount: product._count.packageItems,
          releasesCount: product._count.releases,
        })),
        total: products.length,
      });
    } catch (error) {
      console.error("[Catalog] listProducts", error);
      return serviceOk(fallbackProducts(filters));
    }
  },

  async resolvePlanFeatureKeys(planId: string, appId: string) {
    if (!isDatabaseConfigured()) return [];

    const plan = await prisma.plan.findUnique({
      select: { features: true },
      where: { id: planId },
    });

    const linked = await prisma.planFeature.findMany({
      include: {
        feature: { select: { appId: true, enabled: true, key: true } },
      },
      where: {
        enabled: true,
        feature: { appId, deletedAt: null, enabled: true },
        planId,
      },
    });

    return Array.from(
      new Set([
        ...(plan?.features ?? []),
        ...linked
          .filter((link) => link.feature.enabled)
          .map((link) => link.feature.key),
      ]),
    );
  },
};

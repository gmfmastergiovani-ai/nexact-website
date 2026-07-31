-- P13 Central Product, Plan and License Catalog

CREATE TYPE "CatalogItemKind" AS ENUM ('PRODUCT', 'SERVICE', 'MODULE');
CREATE TYPE "PlanType" AS ENUM (
  'FREE',
  'BETA',
  'TRIAL',
  'MONTHLY',
  'ANNUAL',
  'LIFETIME',
  'CORPORATE',
  'EDUCATIONAL',
  'CUSTOM'
);
CREATE TYPE "PackageType" AS ENUM ('BUNDLE', 'ECOSYSTEM', 'SERVICE', 'CUSTOM');

ALTER TYPE "AppStatus" ADD VALUE IF NOT EXISTS 'DISCONTINUED';

ALTER TABLE "App"
ADD COLUMN "internalCode" TEXT,
ADD COLUMN "catalogKind" "CatalogItemKind" NOT NULL DEFAULT 'PRODUCT',
ADD COLUMN "minimumVersion" TEXT,
ADD COLUMN "metadata" JSONB;

ALTER TABLE "Plan"
ADD COLUMN "internalCode" TEXT,
ADD COLUMN "type" "PlanType" NOT NULL DEFAULT 'CUSTOM',
ADD COLUMN "deviceLimit" INTEGER,
ADD COLUMN "seats" INTEGER,
ADD COLUMN "trialDays" INTEGER,
ADD COLUMN "limits" JSONB,
ADD COLUMN "eligibility" JSONB,
ADD COLUMN "renewalPolicy" JSONB,
ADD COLUMN "metadata" JSONB;

CREATE TABLE "ProductFeature" (
  "id" TEXT NOT NULL,
  "appId" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "module" TEXT,
  "enabled" BOOLEAN NOT NULL DEFAULT true,
  "exclusive" BOOLEAN NOT NULL DEFAULT false,
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "deletedAt" TIMESTAMP(3),

  CONSTRAINT "ProductFeature_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PlanFeature" (
  "id" TEXT NOT NULL,
  "planId" TEXT NOT NULL,
  "featureId" TEXT NOT NULL,
  "enabled" BOOLEAN NOT NULL DEFAULT true,
  "limitValue" TEXT,
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "PlanFeature_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PlanBenefit" (
  "id" TEXT NOT NULL,
  "planId" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "priority" INTEGER NOT NULL DEFAULT 0,
  "enabled" BOOLEAN NOT NULL DEFAULT true,
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "PlanBenefit_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CommercialPackage" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "internalCode" TEXT,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "type" "PackageType" NOT NULL DEFAULT 'BUNDLE',
  "status" "EntityStatus" NOT NULL DEFAULT 'ACTIVE',
  "order" INTEGER NOT NULL DEFAULT 0,
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "deletedAt" TIMESTAMP(3),

  CONSTRAINT "CommercialPackage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PackageProduct" (
  "id" TEXT NOT NULL,
  "packageId" TEXT NOT NULL,
  "appId" TEXT NOT NULL,
  "required" BOOLEAN NOT NULL DEFAULT true,
  "quantity" INTEGER NOT NULL DEFAULT 1,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "PackageProduct_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PackagePlan" (
  "id" TEXT NOT NULL,
  "packageId" TEXT NOT NULL,
  "planId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "PackagePlan_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "App_internalCode_key" ON "App"("internalCode");
CREATE INDEX "App_catalogKind_idx" ON "App"("catalogKind");

CREATE UNIQUE INDEX "Plan_internalCode_key" ON "Plan"("internalCode");
CREATE INDEX "Plan_type_idx" ON "Plan"("type");

CREATE UNIQUE INDEX "ProductFeature_appId_key_key" ON "ProductFeature"("appId", "key");
CREATE INDEX "ProductFeature_appId_idx" ON "ProductFeature"("appId");
CREATE INDEX "ProductFeature_module_idx" ON "ProductFeature"("module");
CREATE INDEX "ProductFeature_enabled_idx" ON "ProductFeature"("enabled");
CREATE INDEX "ProductFeature_deletedAt_idx" ON "ProductFeature"("deletedAt");

CREATE UNIQUE INDEX "PlanFeature_planId_featureId_key" ON "PlanFeature"("planId", "featureId");
CREATE INDEX "PlanFeature_planId_idx" ON "PlanFeature"("planId");
CREATE INDEX "PlanFeature_featureId_idx" ON "PlanFeature"("featureId");
CREATE INDEX "PlanFeature_enabled_idx" ON "PlanFeature"("enabled");

CREATE UNIQUE INDEX "PlanBenefit_planId_key_key" ON "PlanBenefit"("planId", "key");
CREATE INDEX "PlanBenefit_planId_idx" ON "PlanBenefit"("planId");
CREATE INDEX "PlanBenefit_enabled_idx" ON "PlanBenefit"("enabled");

CREATE UNIQUE INDEX "CommercialPackage_slug_key" ON "CommercialPackage"("slug");
CREATE UNIQUE INDEX "CommercialPackage_internalCode_key" ON "CommercialPackage"("internalCode");
CREATE INDEX "CommercialPackage_type_idx" ON "CommercialPackage"("type");
CREATE INDEX "CommercialPackage_status_idx" ON "CommercialPackage"("status");
CREATE INDEX "CommercialPackage_deletedAt_idx" ON "CommercialPackage"("deletedAt");

CREATE UNIQUE INDEX "PackageProduct_packageId_appId_key" ON "PackageProduct"("packageId", "appId");
CREATE INDEX "PackageProduct_packageId_idx" ON "PackageProduct"("packageId");
CREATE INDEX "PackageProduct_appId_idx" ON "PackageProduct"("appId");

CREATE UNIQUE INDEX "PackagePlan_packageId_planId_key" ON "PackagePlan"("packageId", "planId");
CREATE INDEX "PackagePlan_packageId_idx" ON "PackagePlan"("packageId");
CREATE INDEX "PackagePlan_planId_idx" ON "PackagePlan"("planId");

ALTER TABLE "ProductFeature"
ADD CONSTRAINT "ProductFeature_appId_fkey" FOREIGN KEY ("appId") REFERENCES "App"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PlanFeature"
ADD CONSTRAINT "PlanFeature_planId_fkey" FOREIGN KEY ("planId") REFERENCES "Plan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PlanFeature"
ADD CONSTRAINT "PlanFeature_featureId_fkey" FOREIGN KEY ("featureId") REFERENCES "ProductFeature"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PlanBenefit"
ADD CONSTRAINT "PlanBenefit_planId_fkey" FOREIGN KEY ("planId") REFERENCES "Plan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PackageProduct"
ADD CONSTRAINT "PackageProduct_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "CommercialPackage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PackageProduct"
ADD CONSTRAINT "PackageProduct_appId_fkey" FOREIGN KEY ("appId") REFERENCES "App"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PackagePlan"
ADD CONSTRAINT "PackagePlan_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "CommercialPackage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PackagePlan"
ADD CONSTRAINT "PackagePlan_planId_fkey" FOREIGN KEY ("planId") REFERENCES "Plan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

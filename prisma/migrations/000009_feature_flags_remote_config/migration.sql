CREATE TYPE "FeatureFlagKind" AS ENUM ('TEMPORARY', 'PERMANENT', 'EXPERIMENTAL', 'INTERNAL', 'TEST');
CREATE TYPE "FeatureFlagStatus" AS ENUM ('DRAFT', 'ACTIVE', 'INACTIVE', 'ARCHIVED');
CREATE TYPE "RemoteValueType" AS ENUM ('BOOLEAN', 'NUMBER', 'STRING', 'LIST', 'OBJECT');

CREATE TABLE "FeatureFlag" (
  "id" TEXT NOT NULL,
  "appId" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "kind" "FeatureFlagKind" NOT NULL DEFAULT 'PERMANENT',
  "status" "FeatureFlagStatus" NOT NULL DEFAULT 'DRAFT',
  "enabled" BOOLEAN NOT NULL DEFAULT false,
  "rolloutPercentage" INTEGER NOT NULL DEFAULT 100,
  "rules" JSONB,
  "cacheTtlSeconds" INTEGER NOT NULL DEFAULT 300,
  "responsibleId" TEXT,
  "version" INTEGER NOT NULL DEFAULT 1,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "deletedAt" TIMESTAMP(3),
  CONSTRAINT "FeatureFlag_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "RemoteConfiguration" (
  "id" TEXT NOT NULL,
  "appId" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "value" JSONB NOT NULL,
  "valueType" "RemoteValueType" NOT NULL,
  "enabled" BOOLEAN NOT NULL DEFAULT true,
  "critical" BOOLEAN NOT NULL DEFAULT false,
  "rules" JSONB,
  "cacheTtlSeconds" INTEGER NOT NULL DEFAULT 300,
  "responsibleId" TEXT,
  "version" INTEGER NOT NULL DEFAULT 1,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "deletedAt" TIMESTAMP(3),
  CONSTRAINT "RemoteConfiguration_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ConfigurationChange" (
  "id" TEXT NOT NULL,
  "featureFlagId" TEXT,
  "remoteConfigurationId" TEXT,
  "actorId" TEXT,
  "action" TEXT NOT NULL,
  "previousValue" JSONB,
  "nextValue" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ConfigurationChange_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "FeatureFlag_appId_key_key" ON "FeatureFlag"("appId", "key");
CREATE INDEX "FeatureFlag_appId_status_idx" ON "FeatureFlag"("appId", "status");
CREATE INDEX "FeatureFlag_enabled_idx" ON "FeatureFlag"("enabled");
CREATE INDEX "FeatureFlag_deletedAt_idx" ON "FeatureFlag"("deletedAt");
CREATE UNIQUE INDEX "RemoteConfiguration_appId_key_key" ON "RemoteConfiguration"("appId", "key");
CREATE INDEX "RemoteConfiguration_appId_enabled_idx" ON "RemoteConfiguration"("appId", "enabled");
CREATE INDEX "RemoteConfiguration_deletedAt_idx" ON "RemoteConfiguration"("deletedAt");
CREATE INDEX "ConfigurationChange_featureFlagId_createdAt_idx" ON "ConfigurationChange"("featureFlagId", "createdAt");
CREATE INDEX "ConfigurationChange_remoteConfigurationId_createdAt_idx" ON "ConfigurationChange"("remoteConfigurationId", "createdAt");
CREATE INDEX "ConfigurationChange_actorId_idx" ON "ConfigurationChange"("actorId");
ALTER TABLE "FeatureFlag" ADD CONSTRAINT "FeatureFlag_appId_fkey" FOREIGN KEY ("appId") REFERENCES "App"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RemoteConfiguration" ADD CONSTRAINT "RemoteConfiguration_appId_fkey" FOREIGN KEY ("appId") REFERENCES "App"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ConfigurationChange" ADD CONSTRAINT "ConfigurationChange_featureFlagId_fkey" FOREIGN KEY ("featureFlagId") REFERENCES "FeatureFlag"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ConfigurationChange" ADD CONSTRAINT "ConfigurationChange_remoteConfigurationId_fkey" FOREIGN KEY ("remoteConfigurationId") REFERENCES "RemoteConfiguration"("id") ON DELETE CASCADE ON UPDATE CASCADE;

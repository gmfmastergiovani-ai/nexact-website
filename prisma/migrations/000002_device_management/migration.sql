-- P04: Device management incremental fields.
ALTER TABLE "UserDevice"
ADD COLUMN "appVersion" TEXT,
ADD COLUMN "deletedAt" TIMESTAMP(3);

CREATE INDEX "UserDevice_platform_idx" ON "UserDevice"("platform");
CREATE INDEX "UserDevice_deletedAt_idx" ON "UserDevice"("deletedAt");

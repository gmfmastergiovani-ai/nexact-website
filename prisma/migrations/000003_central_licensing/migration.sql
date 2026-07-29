-- P05: Central licensing incremental fields and lifecycle support.
ALTER TYPE "LicenseStatus" ADD VALUE IF NOT EXISTS 'SUSPENDED';

ALTER TABLE "License"
ADD COLUMN "userId" TEXT,
ADD COLUMN "type" TEXT NOT NULL DEFAULT 'FREE',
ADD COLUMN "source" TEXT NOT NULL DEFAULT 'SYSTEM',
ADD COLUMN "features" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "graceUntil" TIMESTAMP(3),
ADD COLUMN "renewedAt" TIMESTAMP(3),
ADD COLUMN "suspendedAt" TIMESTAMP(3),
ADD COLUMN "lastValidatedAt" TIMESTAMP(3),
ADD COLUMN "metadata" JSONB;

ALTER TABLE "License"
ALTER COLUMN "features" SET NOT NULL;

ALTER TABLE "License"
ADD CONSTRAINT "License_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "LicenseHistory"
ADD COLUMN "actorId" TEXT,
ADD COLUMN "statusFrom" "LicenseStatus",
ADD COLUMN "statusTo" "LicenseStatus",
ADD COLUMN "metadata" JSONB;

CREATE INDEX "License_userId_idx" ON "License"("userId");
CREATE INDEX "License_type_idx" ON "License"("type");
CREATE INDEX "License_validUntil_idx" ON "License"("validUntil");
CREATE INDEX "LicenseHistory_actorId_idx" ON "LicenseHistory"("actorId");
CREATE INDEX "LicenseHistory_action_idx" ON "LicenseHistory"("action");

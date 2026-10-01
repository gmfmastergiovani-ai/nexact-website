CREATE TABLE "EntitlementWatermark" (
  "id" TEXT NOT NULL,
  "subjectId" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "audience" TEXT NOT NULL,
  "sequence" BIGINT NOT NULL DEFAULT 0,
  "revocationEpoch" BIGINT NOT NULL DEFAULT 0,
  "lastTrustedAt" TIMESTAMP(3) NOT NULL,
  "sourceLicenseId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "EntitlementWatermark_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "EntitlementWatermark_subjectId_productId_audience_key"
ON "EntitlementWatermark"("subjectId", "productId", "audience");

CREATE INDEX "EntitlementWatermark_subjectId_idx"
ON "EntitlementWatermark"("subjectId");

CREATE INDEX "EntitlementWatermark_productId_audience_idx"
ON "EntitlementWatermark"("productId", "audience");

ALTER TABLE "EntitlementWatermark"
ADD CONSTRAINT "EntitlementWatermark_subjectId_fkey"
FOREIGN KEY ("subjectId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

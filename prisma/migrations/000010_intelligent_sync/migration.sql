CREATE TABLE "SyncRecord" (
  "id" TEXT NOT NULL,
  "appId" TEXT NOT NULL,
  "scopeKey" TEXT NOT NULL,
  "collection" TEXT NOT NULL,
  "recordId" TEXT NOT NULL,
  "payload" JSONB NOT NULL,
  "version" INTEGER NOT NULL DEFAULT 1,
  "checksum" TEXT NOT NULL,
  "updatedBy" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "deletedAt" TIMESTAMP(3),
  CONSTRAINT "SyncRecord_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SyncOperation" (
  "id" TEXT NOT NULL,
  "clientMutationId" TEXT NOT NULL,
  "appId" TEXT NOT NULL,
  "scopeKey" TEXT NOT NULL,
  "collection" TEXT NOT NULL,
  "recordId" TEXT NOT NULL,
  "baseVersion" INTEGER NOT NULL,
  "resultVersion" INTEGER,
  "status" TEXT NOT NULL,
  "conflict" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "completedAt" TIMESTAMP(3),
  CONSTRAINT "SyncOperation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "SyncRecord_appId_scopeKey_collection_recordId_key" ON "SyncRecord"("appId", "scopeKey", "collection", "recordId");
CREATE INDEX "SyncRecord_appId_scopeKey_updatedAt_idx" ON "SyncRecord"("appId", "scopeKey", "updatedAt");
CREATE INDEX "SyncRecord_collection_updatedAt_idx" ON "SyncRecord"("collection", "updatedAt");
CREATE INDEX "SyncRecord_deletedAt_idx" ON "SyncRecord"("deletedAt");
CREATE UNIQUE INDEX "SyncOperation_clientMutationId_key" ON "SyncOperation"("clientMutationId");
CREATE INDEX "SyncOperation_appId_scopeKey_createdAt_idx" ON "SyncOperation"("appId", "scopeKey", "createdAt");
CREATE INDEX "SyncOperation_status_idx" ON "SyncOperation"("status");
ALTER TABLE "SyncRecord" ADD CONSTRAINT "SyncRecord_appId_fkey" FOREIGN KEY ("appId") REFERENCES "App"("id") ON DELETE CASCADE ON UPDATE CASCADE;

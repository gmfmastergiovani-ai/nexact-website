-- P15: Central monitoring, observability and audit infrastructure.

ALTER TABLE "ApplicationLog"
  ADD COLUMN "source" TEXT,
  ADD COLUMN "service" TEXT,
  ADD COLUMN "severity" TEXT,
  ADD COLUMN "requestId" TEXT,
  ADD COLUMN "ipAddress" TEXT,
  ADD COLUMN "userAgent" TEXT,
  ADD COLUMN "durationMs" INTEGER;

CREATE INDEX "ApplicationLog_service_idx" ON "ApplicationLog"("service");
CREATE INDEX "ApplicationLog_requestId_idx" ON "ApplicationLog"("requestId");

CREATE TABLE "ObservabilityMetric" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "source" TEXT NOT NULL,
  "service" TEXT NOT NULL,
  "unit" TEXT NOT NULL,
  "value" DOUBLE PRECISION NOT NULL,
  "labels" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "ObservabilityMetric_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ObservabilityMetric_name_idx" ON "ObservabilityMetric"("name");
CREATE INDEX "ObservabilityMetric_service_idx" ON "ObservabilityMetric"("service");
CREATE INDEX "ObservabilityMetric_createdAt_idx" ON "ObservabilityMetric"("createdAt");

CREATE TABLE "ObservabilityAlert" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "source" TEXT NOT NULL,
  "service" TEXT NOT NULL,
  "severity" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'open',
  "requestId" TEXT,
  "threshold" JSONB,
  "metadata" JSONB,
  "acknowledgedAt" TIMESTAMP(3),
  "resolvedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "ObservabilityAlert_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ObservabilityAlert_severity_idx" ON "ObservabilityAlert"("severity");
CREATE INDEX "ObservabilityAlert_status_idx" ON "ObservabilityAlert"("status");
CREATE INDEX "ObservabilityAlert_service_idx" ON "ObservabilityAlert"("service");
CREATE INDEX "ObservabilityAlert_createdAt_idx" ON "ObservabilityAlert"("createdAt");

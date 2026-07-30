-- P10: Central feedback panel origin, classification and workflow fields.
ALTER TYPE "FeedbackStatus" ADD VALUE IF NOT EXISTS 'IN_DEVELOPMENT';
ALTER TYPE "FeedbackStatus" ADD VALUE IF NOT EXISTS 'RESOLVED';
ALTER TYPE "FeedbackStatus" ADD VALUE IF NOT EXISTS 'PUBLISHED';

ALTER TABLE "Feedback"
ADD COLUMN "category" TEXT NOT NULL DEFAULT 'other',
ADD COLUMN "productVersion" TEXT,
ADD COLUMN "channel" "ReleaseChannel",
ADD COLUMN "platform" "Platform",
ADD COLUMN "architecture" TEXT,
ADD COLUMN "language" TEXT NOT NULL DEFAULT 'pt-BR',
ADD COLUMN "diagnostics" JSONB,
ADD COLUMN "metadata" JSONB;

CREATE INDEX "Feedback_category_idx" ON "Feedback"("category");
CREATE INDEX "Feedback_priority_idx" ON "Feedback"("priority");
CREATE INDEX "Feedback_channel_idx" ON "Feedback"("channel");
CREATE INDEX "Feedback_platform_idx" ON "Feedback"("platform");

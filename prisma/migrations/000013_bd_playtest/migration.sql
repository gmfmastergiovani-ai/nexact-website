-- CreateTable
CREATE TABLE "BdPlaytestSession" (
    "id" UUID NOT NULL,
    "label" VARCHAR(32) NOT NULL,
    "tokenHash" VARCHAR(64) NOT NULL,
    "bindingHash" VARCHAR(64) NOT NULL,
    "epochHash" VARCHAR(64) NOT NULL,
    "expeditionId" VARCHAR(80) NOT NULL,
    "status" VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
    "source" VARCHAR(16) NOT NULL DEFAULT 'OBSERVED',
    "partial" BOOLEAN NOT NULL DEFAULT false,
    "startedAt" TIMESTAMPTZ(3) NOT NULL,
    "endedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BdPlaytestSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BdPlaytestEvent" (
    "id" UUID NOT NULL,
    "sessionId" UUID NOT NULL,
    "dedupeKey" VARCHAR(64) NOT NULL,
    "type" VARCHAR(32) NOT NULL,
    "at" TIMESTAMPTZ(3) NOT NULL,
    "checkpointId" VARCHAR(8),
    "stageId" VARCHAR(32),
    "entryId" VARCHAR(80),
    "milestoneId" VARCHAR(80),
    "attemptNumber" INTEGER,
    "accepted" BOOLEAN,

    CONSTRAINT "BdPlaytestEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BdPlaytestReview" (
    "sessionId" UUID NOT NULL,
    "moderatorIntervention" VARCHAR(24) NOT NULL DEFAULT 'NO_INTERVENTION',
    "notes" VARCHAR(2000) NOT NULL DEFAULT '',
    "cp01PlayerBlind" VARCHAR(24) NOT NULL DEFAULT 'NOT_TESTED',
    "cp02PhysicalOverlay" VARCHAR(24) NOT NULL DEFAULT 'NOT_TESTED',
    "cp03PlayerBlind" VARCHAR(24) NOT NULL DEFAULT 'NOT_TESTED',
    "overallDecision" VARCHAR(24) NOT NULL DEFAULT 'NOT_TESTED',
    "checklist" JSONB NOT NULL DEFAULT '{}',
    "printer" VARCHAR(200) NOT NULL DEFAULT '',
    "reviewedAt" TIMESTAMPTZ(3),

    CONSTRAINT "BdPlaytestReview_pkey" PRIMARY KEY ("sessionId")
);

-- CreateIndex
CREATE UNIQUE INDEX "BdPlaytestSession_label_key" ON "BdPlaytestSession"("label");

-- CreateIndex
CREATE UNIQUE INDEX "BdPlaytestSession_tokenHash_key" ON "BdPlaytestSession"("tokenHash");

-- CreateIndex
CREATE INDEX "BdPlaytestSession_expeditionId_startedAt_idx" ON "BdPlaytestSession"("expeditionId", "startedAt");

-- CreateIndex
CREATE UNIQUE INDEX "BdPlaytestSession_bindingHash_epochHash_key" ON "BdPlaytestSession"("bindingHash", "epochHash");

-- CreateIndex
CREATE INDEX "BdPlaytestEvent_sessionId_at_idx" ON "BdPlaytestEvent"("sessionId", "at");

-- CreateIndex
CREATE UNIQUE INDEX "BdPlaytestEvent_sessionId_dedupeKey_key" ON "BdPlaytestEvent"("sessionId", "dedupeKey");

-- AddForeignKey
ALTER TABLE "BdPlaytestEvent" ADD CONSTRAINT "BdPlaytestEvent_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "BdPlaytestSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BdPlaytestReview" ADD CONSTRAINT "BdPlaytestReview_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "BdPlaytestSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "BdPlaytestSession" ADD CONSTRAINT "BdPlaytestSession_state_check" CHECK (status IN ('ACTIVE','COMPLETED','ABANDONED') AND source IN ('OBSERVED','FIXTURE') AND (("endedAt" IS NULL) = (status='ACTIVE')) AND ("endedAt" IS NULL OR "endedAt">="startedAt"));
ALTER TABLE "BdPlaytestEvent" ADD CONSTRAINT "BdPlaytestEvent_type_check" CHECK (type IN ('PLAYTEST_STARTED','STAGE_ENTERED','CHECKPOINT_VIEWED','CHECKPOINT_ATTEMPTED','HINT_1_REVEALED','HINT_2_REVEALED','HINT_3_REVEALED','CHECKPOINT_COMPLETED','MILESTONE_CONFIRMED','ARCHIVE_ENTRY_OPENED','PLAYTEST_COMPLETED','PLAYTEST_ABANDONED'));
ALTER TABLE "BdPlaytestEvent" ADD CONSTRAINT "BdPlaytestEvent_attempt_check" CHECK ((type='CHECKPOINT_ATTEMPTED' AND "checkpointId" IS NOT NULL AND accepted IS NOT NULL AND "attemptNumber">0) OR (type<>'CHECKPOINT_ATTEMPTED' AND accepted IS NULL AND "attemptNumber" IS NULL));
ALTER TABLE "BdPlaytestReview" ADD CONSTRAINT "BdPlaytestReview_human_check" CHECK ("cp01PlayerBlind" IN ('NOT_TESTED','PASS','PASS_WITH_OBSERVATION','FAIL') AND "cp02PhysicalOverlay" IN ('NOT_TESTED','PASS','PASS_WITH_OBSERVATION','FAIL') AND "cp03PlayerBlind" IN ('NOT_TESTED','PASS','PASS_WITH_OBSERVATION','FAIL') AND "overallDecision" IN ('NOT_TESTED','PASS','PASS_WITH_OBSERVATION','FAIL') AND "moderatorIntervention" IN ('NO_INTERVENTION','LIGHT_CLARIFICATION','DIRECT_ASSISTANCE'));

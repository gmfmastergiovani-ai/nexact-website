-- CreateTable
CREATE TABLE "BdAccount" (
    "id" TEXT NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "normalizedEmail" VARCHAR(254) NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "emailVerifiedAt" TIMESTAMPTZ(3),
    "status" VARCHAR(24) NOT NULL DEFAULT 'PENDING_VERIFICATION',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "BdAccount_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BdAccountSession" (
    "id" TEXT NOT NULL,
    "tokenHash" VARCHAR(64) NOT NULL,
    "accountId" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "revokedAt" TIMESTAMPTZ(3),

    CONSTRAINT "BdAccountSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BdAccountToken" (
    "id" TEXT NOT NULL,
    "tokenHash" VARCHAR(64) NOT NULL,
    "accountId" TEXT NOT NULL,
    "purpose" VARCHAR(24) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "usedAt" TIMESTAMPTZ(3),

    CONSTRAINT "BdAccountToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BdActivationBatch" (
    "id" TEXT NOT NULL,
    "expeditionId" VARCHAR(80) NOT NULL,
    "quantity" INTEGER NOT NULL,
    "label" VARCHAR(160) NOT NULL,
    "status" VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BdActivationBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BdActivationCode" (
    "id" TEXT NOT NULL,
    "expeditionId" VARCHAR(80) NOT NULL,
    "codeHash" VARCHAR(64) NOT NULL,
    "namespace" VARCHAR(16) NOT NULL,
    "status" VARCHAR(16) NOT NULL DEFAULT 'AVAILABLE',
    "batchId" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMPTZ(3),
    "redeemedAt" TIMESTAMPTZ(3),
    "redeemedByAccountId" TEXT,
    "revokedAt" TIMESTAMPTZ(3),

    CONSTRAINT "BdActivationCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BdExpeditionLicense" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "expeditionId" VARCHAR(80) NOT NULL,
    "activationCodeId" TEXT NOT NULL,
    "status" VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
    "grantedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMPTZ(3),
    "source" VARCHAR(24) NOT NULL DEFAULT 'PHYSICAL_COPY',

    CONSTRAINT "BdExpeditionLicense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BdAccountAudit" (
    "id" TEXT NOT NULL,
    "event" VARCHAR(40) NOT NULL,
    "accountId" TEXT,
    "subjectId" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BdAccountAudit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BdAuthRateLimit" (
    "key" VARCHAR(64) NOT NULL,
    "hits" INTEGER NOT NULL DEFAULT 1,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "BdAuthRateLimit_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "BdAccount_normalizedEmail_key" ON "BdAccount"("normalizedEmail");

-- CreateIndex
CREATE UNIQUE INDEX "BdAccountSession_tokenHash_key" ON "BdAccountSession"("tokenHash");

-- CreateIndex
CREATE INDEX "BdAccountSession_accountId_expiresAt_idx" ON "BdAccountSession"("accountId", "expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "BdAccountToken_tokenHash_key" ON "BdAccountToken"("tokenHash");

-- CreateIndex
CREATE INDEX "BdAccountToken_accountId_purpose_idx" ON "BdAccountToken"("accountId", "purpose");

-- CreateIndex
CREATE UNIQUE INDEX "BdActivationCode_codeHash_key" ON "BdActivationCode"("codeHash");

-- CreateIndex
CREATE INDEX "BdActivationCode_batchId_status_idx" ON "BdActivationCode"("batchId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "BdExpeditionLicense_activationCodeId_key" ON "BdExpeditionLicense"("activationCodeId");

-- CreateIndex
CREATE UNIQUE INDEX "BdExpeditionLicense_accountId_expeditionId_key" ON "BdExpeditionLicense"("accountId", "expeditionId");

-- CreateIndex
CREATE INDEX "BdAccountAudit_accountId_createdAt_idx" ON "BdAccountAudit"("accountId", "createdAt");

-- CreateIndex
CREATE INDEX "BdAuthRateLimit_expiresAt_idx" ON "BdAuthRateLimit"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "BdExpeditionSession_accountId_expeditionId_key" ON "BdExpeditionSession"("accountId", "expeditionId");

-- AddForeignKey
ALTER TABLE "BdExpeditionSession" ADD CONSTRAINT "BdExpeditionSession_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "BdAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BdAccountSession" ADD CONSTRAINT "BdAccountSession_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "BdAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BdAccountToken" ADD CONSTRAINT "BdAccountToken_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "BdAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BdActivationCode" ADD CONSTRAINT "BdActivationCode_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "BdActivationBatch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BdExpeditionLicense" ADD CONSTRAINT "BdExpeditionLicense_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "BdAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BdExpeditionLicense" ADD CONSTRAINT "BdExpeditionLicense_activationCodeId_fkey" FOREIGN KEY ("activationCodeId") REFERENCES "BdActivationCode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
-- Domain invariants are enforced independently of UI and service code.
ALTER TABLE "BdAccount" ADD CONSTRAINT "bd07_account_status" CHECK (status IN ('PENDING_VERIFICATION','ACTIVE','SUSPENDED','CLOSED'));
ALTER TABLE "BdAccount" ADD CONSTRAINT "bd07_account_email" CHECK ("normalizedEmail"=lower(btrim(email)));
ALTER TABLE "BdAccount" ADD CONSTRAINT "bd07_account_verified" CHECK (status <> 'ACTIVE' OR "emailVerifiedAt" IS NOT NULL);
ALTER TABLE "BdActivationBatch" ADD CONSTRAINT "bd07_batch_quantity" CHECK (quantity > 0 AND quantity <= 10000);
ALTER TABLE "BdActivationCode" ADD CONSTRAINT "bd07_code_status" CHECK (status IN ('AVAILABLE','REDEEMED','REVOKED'));
ALTER TABLE "BdActivationCode" ADD CONSTRAINT "bd07_code_namespace" CHECK (namespace IN ('PRODUCTION','TEST'));
ALTER TABLE "BdActivationCode" ADD CONSTRAINT "bd07_code_redeemed" CHECK ((status='REDEEMED') = ("redeemedAt" IS NOT NULL AND "redeemedByAccountId" IS NOT NULL));
ALTER TABLE "BdActivationCode" ADD CONSTRAINT "bd07_code_account" FOREIGN KEY ("redeemedByAccountId") REFERENCES "BdAccount"(id) ON DELETE RESTRICT;
ALTER TABLE "BdExpeditionLicense" ADD CONSTRAINT "bd07_license_status" CHECK (status IN ('ACTIVE','REVOKED'));
ALTER TABLE "BdExpeditionLicense" ADD CONSTRAINT "bd07_license_source" CHECK (source IN ('PHYSICAL_COPY','TEST_FIXTURE'));
ALTER TABLE "BdAccountToken" ADD CONSTRAINT "bd07_token_purpose" CHECK (purpose IN ('verify','reset'));
CREATE FUNCTION bd07_activation_consistent() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE target text; code "BdActivationCode"%ROWTYPE;
BEGIN
 IF TG_TABLE_NAME='BdActivationCode' THEN target:=COALESCE(NEW.id,OLD.id); ELSE target:=COALESCE(NEW."activationCodeId",OLD."activationCodeId"); END IF;
 SELECT * INTO code FROM "BdActivationCode" WHERE id=target;
 IF NOT FOUND THEN RETURN NULL; END IF;
 IF NOT EXISTS (SELECT 1 FROM "BdActivationBatch" b WHERE b.id=code."batchId" AND b."expeditionId"=code."expeditionId") THEN RAISE EXCEPTION 'BD activation invariant'; END IF;
 IF code.status='REDEEMED' THEN
  IF NOT EXISTS(SELECT 1 FROM "BdExpeditionLicense" l WHERE l."activationCodeId"=code.id AND l."accountId"=code."redeemedByAccountId" AND l."expeditionId"=code."expeditionId" AND l.source=CASE WHEN code.namespace='TEST' THEN 'TEST_FIXTURE' ELSE 'PHYSICAL_COPY' END) THEN RAISE EXCEPTION 'BD activation invariant'; END IF;
 ELSE
  IF EXISTS(SELECT 1 FROM "BdExpeditionLicense" l WHERE l."activationCodeId"=code.id) THEN RAISE EXCEPTION 'BD activation invariant'; END IF;
 END IF;
 RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER bd07_code_consistent AFTER INSERT OR UPDATE OR DELETE ON "BdActivationCode" DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION bd07_activation_consistent();
CREATE CONSTRAINT TRIGGER bd07_license_consistent AFTER INSERT OR UPDATE OR DELETE ON "BdExpeditionLicense" DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION bd07_activation_consistent();

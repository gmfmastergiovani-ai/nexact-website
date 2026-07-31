-- P12 - Central user and organization management

CREATE TYPE "OrganizationType" AS ENUM ('INDIVIDUAL', 'COMPANY', 'OFFICE', 'INSTITUTION', 'CUSTOM');
CREATE TYPE "OrganizationMemberRole" AS ENUM ('OWNER', 'ADMIN', 'MEMBER', 'BILLING', 'VIEWER');
CREATE TYPE "InvitationStatus" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED', 'CANCELED', 'EXPIRED');

ALTER TABLE "Company"
ADD COLUMN "type" "OrganizationType" NOT NULL DEFAULT 'COMPANY',
ADD COLUMN "ownerId" TEXT;

ALTER TABLE "Company"
ADD CONSTRAINT "Company_ownerId_fkey"
FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "OrganizationTeam" (
  "id" TEXT NOT NULL,
  "companyId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "description" TEXT,
  "ownerId" TEXT,
  "status" "EntityStatus" NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "deletedAt" TIMESTAMP(3),
  CONSTRAINT "OrganizationTeam_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "OrganizationMember" (
  "id" TEXT NOT NULL,
  "companyId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "teamId" TEXT,
  "role" "OrganizationMemberRole" NOT NULL DEFAULT 'MEMBER',
  "status" "EntityStatus" NOT NULL DEFAULT 'ACTIVE',
  "joinedAt" TIMESTAMP(3),
  "suspendedAt" TIMESTAMP(3),
  "removedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "OrganizationMember_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "OrganizationInvitation" (
  "id" TEXT NOT NULL,
  "companyId" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "role" "OrganizationMemberRole" NOT NULL DEFAULT 'MEMBER',
  "status" "InvitationStatus" NOT NULL DEFAULT 'PENDING',
  "token" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "acceptedAt" TIMESTAMP(3),
  "declinedAt" TIMESTAMP(3),
  "canceledAt" TIMESTAMP(3),
  "invitedById" TEXT,
  "userId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "OrganizationInvitation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "OrganizationTeam_companyId_slug_key" ON "OrganizationTeam"("companyId", "slug");
CREATE INDEX "OrganizationTeam_companyId_idx" ON "OrganizationTeam"("companyId");
CREATE INDEX "OrganizationTeam_ownerId_idx" ON "OrganizationTeam"("ownerId");
CREATE INDEX "OrganizationTeam_status_idx" ON "OrganizationTeam"("status");
CREATE INDEX "OrganizationTeam_deletedAt_idx" ON "OrganizationTeam"("deletedAt");

CREATE UNIQUE INDEX "OrganizationMember_companyId_userId_key" ON "OrganizationMember"("companyId", "userId");
CREATE INDEX "OrganizationMember_companyId_idx" ON "OrganizationMember"("companyId");
CREATE INDEX "OrganizationMember_userId_idx" ON "OrganizationMember"("userId");
CREATE INDEX "OrganizationMember_teamId_idx" ON "OrganizationMember"("teamId");
CREATE INDEX "OrganizationMember_role_idx" ON "OrganizationMember"("role");
CREATE INDEX "OrganizationMember_status_idx" ON "OrganizationMember"("status");

CREATE UNIQUE INDEX "OrganizationInvitation_token_key" ON "OrganizationInvitation"("token");
CREATE INDEX "OrganizationInvitation_companyId_idx" ON "OrganizationInvitation"("companyId");
CREATE INDEX "OrganizationInvitation_email_idx" ON "OrganizationInvitation"("email");
CREATE INDEX "OrganizationInvitation_status_idx" ON "OrganizationInvitation"("status");
CREATE INDEX "OrganizationInvitation_expiresAt_idx" ON "OrganizationInvitation"("expiresAt");
CREATE INDEX "OrganizationInvitation_invitedById_idx" ON "OrganizationInvitation"("invitedById");
CREATE INDEX "OrganizationInvitation_userId_idx" ON "OrganizationInvitation"("userId");

CREATE INDEX "Company_type_idx" ON "Company"("type");
CREATE INDEX "Company_ownerId_idx" ON "Company"("ownerId");

ALTER TABLE "OrganizationTeam"
ADD CONSTRAINT "OrganizationTeam_companyId_fkey"
FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "OrganizationTeam"
ADD CONSTRAINT "OrganizationTeam_ownerId_fkey"
FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "OrganizationMember"
ADD CONSTRAINT "OrganizationMember_companyId_fkey"
FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "OrganizationMember"
ADD CONSTRAINT "OrganizationMember_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "OrganizationMember"
ADD CONSTRAINT "OrganizationMember_teamId_fkey"
FOREIGN KEY ("teamId") REFERENCES "OrganizationTeam"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "OrganizationInvitation"
ADD CONSTRAINT "OrganizationInvitation_companyId_fkey"
FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "OrganizationInvitation"
ADD CONSTRAINT "OrganizationInvitation_invitedById_fkey"
FOREIGN KEY ("invitedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "OrganizationInvitation"
ADD CONSTRAINT "OrganizationInvitation_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

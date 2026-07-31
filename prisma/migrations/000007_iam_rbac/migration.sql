-- P14 Central IAM/RBAC

CREATE TYPE "PermissionEffect" AS ENUM ('ALLOW', 'DENY');
CREATE TYPE "PermissionScope" AS ENUM (
  'PLATFORM',
  'ORGANIZATION',
  'TEAM',
  'PRODUCT',
  'PROJECT',
  'RESOURCE'
);
CREATE TYPE "PermissionAction" AS ENUM (
  'VIEW',
  'CREATE',
  'EDIT',
  'DELETE',
  'PUBLISH',
  'APPROVE',
  'EXPORT',
  'IMPORT',
  'ADMINISTER',
  'CONFIGURE'
);

CREATE TABLE "IamPermission" (
  "id" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "module" TEXT NOT NULL,
  "action" "PermissionAction" NOT NULL,
  "scope" "PermissionScope" NOT NULL DEFAULT 'PLATFORM',
  "description" TEXT NOT NULL,
  "status" "EntityStatus" NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "deletedAt" TIMESTAMP(3),

  CONSTRAINT "IamPermission_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "IamRole" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "system" BOOLEAN NOT NULL DEFAULT false,
  "status" "EntityStatus" NOT NULL DEFAULT 'ACTIVE',
  "priority" INTEGER NOT NULL DEFAULT 0,
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "deletedAt" TIMESTAMP(3),

  CONSTRAINT "IamRole_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "IamRolePermission" (
  "id" TEXT NOT NULL,
  "roleId" TEXT NOT NULL,
  "permissionId" TEXT NOT NULL,
  "effect" "PermissionEffect" NOT NULL DEFAULT 'ALLOW',
  "conditions" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "IamRolePermission_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "IamRoleInheritance" (
  "id" TEXT NOT NULL,
  "parentId" TEXT NOT NULL,
  "childId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "IamRoleInheritance_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "IamRoleAssignment" (
  "id" TEXT NOT NULL,
  "roleId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "scope" "PermissionScope" NOT NULL DEFAULT 'PLATFORM',
  "scopeId" TEXT,
  "startsAt" TIMESTAMP(3),
  "expiresAt" TIMESTAMP(3),
  "status" "EntityStatus" NOT NULL DEFAULT 'ACTIVE',
  "assignedById" TEXT,
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "IamRoleAssignment_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "IamPolicy" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "status" "EntityStatus" NOT NULL DEFAULT 'ACTIVE',
  "conditions" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "deletedAt" TIMESTAMP(3),

  CONSTRAINT "IamPolicy_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "IamPolicyRule" (
  "id" TEXT NOT NULL,
  "policyId" TEXT NOT NULL,
  "permissionId" TEXT NOT NULL,
  "effect" "PermissionEffect" NOT NULL DEFAULT 'ALLOW',
  "conditions" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "IamPolicyRule_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "IamPolicyAssignment" (
  "id" TEXT NOT NULL,
  "policyId" TEXT NOT NULL,
  "userId" TEXT,
  "roleId" TEXT,
  "scope" "PermissionScope" NOT NULL DEFAULT 'PLATFORM',
  "scopeId" TEXT,
  "status" "EntityStatus" NOT NULL DEFAULT 'ACTIVE',
  "assignedById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "IamPolicyAssignment_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "IamPermission_key_key" ON "IamPermission"("key");
CREATE INDEX "IamPermission_module_idx" ON "IamPermission"("module");
CREATE INDEX "IamPermission_action_idx" ON "IamPermission"("action");
CREATE INDEX "IamPermission_scope_idx" ON "IamPermission"("scope");
CREATE INDEX "IamPermission_status_idx" ON "IamPermission"("status");
CREATE INDEX "IamPermission_deletedAt_idx" ON "IamPermission"("deletedAt");

CREATE UNIQUE INDEX "IamRole_slug_key" ON "IamRole"("slug");
CREATE INDEX "IamRole_status_idx" ON "IamRole"("status");
CREATE INDEX "IamRole_system_idx" ON "IamRole"("system");
CREATE INDEX "IamRole_deletedAt_idx" ON "IamRole"("deletedAt");

CREATE UNIQUE INDEX "IamRolePermission_roleId_permissionId_key" ON "IamRolePermission"("roleId", "permissionId");
CREATE INDEX "IamRolePermission_roleId_idx" ON "IamRolePermission"("roleId");
CREATE INDEX "IamRolePermission_permissionId_idx" ON "IamRolePermission"("permissionId");
CREATE INDEX "IamRolePermission_effect_idx" ON "IamRolePermission"("effect");

CREATE UNIQUE INDEX "IamRoleInheritance_parentId_childId_key" ON "IamRoleInheritance"("parentId", "childId");
CREATE INDEX "IamRoleInheritance_parentId_idx" ON "IamRoleInheritance"("parentId");
CREATE INDEX "IamRoleInheritance_childId_idx" ON "IamRoleInheritance"("childId");

CREATE UNIQUE INDEX "IamRoleAssignment_roleId_userId_scope_scopeId_key" ON "IamRoleAssignment"("roleId", "userId", "scope", "scopeId");
CREATE INDEX "IamRoleAssignment_roleId_idx" ON "IamRoleAssignment"("roleId");
CREATE INDEX "IamRoleAssignment_userId_idx" ON "IamRoleAssignment"("userId");
CREATE INDEX "IamRoleAssignment_scope_scopeId_idx" ON "IamRoleAssignment"("scope", "scopeId");
CREATE INDEX "IamRoleAssignment_status_idx" ON "IamRoleAssignment"("status");
CREATE INDEX "IamRoleAssignment_expiresAt_idx" ON "IamRoleAssignment"("expiresAt");

CREATE UNIQUE INDEX "IamPolicy_slug_key" ON "IamPolicy"("slug");
CREATE INDEX "IamPolicy_status_idx" ON "IamPolicy"("status");
CREATE INDEX "IamPolicy_deletedAt_idx" ON "IamPolicy"("deletedAt");

CREATE INDEX "IamPolicyRule_policyId_idx" ON "IamPolicyRule"("policyId");
CREATE INDEX "IamPolicyRule_permissionId_idx" ON "IamPolicyRule"("permissionId");
CREATE INDEX "IamPolicyRule_effect_idx" ON "IamPolicyRule"("effect");

CREATE INDEX "IamPolicyAssignment_policyId_idx" ON "IamPolicyAssignment"("policyId");
CREATE INDEX "IamPolicyAssignment_userId_idx" ON "IamPolicyAssignment"("userId");
CREATE INDEX "IamPolicyAssignment_roleId_idx" ON "IamPolicyAssignment"("roleId");
CREATE INDEX "IamPolicyAssignment_scope_scopeId_idx" ON "IamPolicyAssignment"("scope", "scopeId");
CREATE INDEX "IamPolicyAssignment_status_idx" ON "IamPolicyAssignment"("status");

ALTER TABLE "IamRolePermission"
ADD CONSTRAINT "IamRolePermission_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "IamRole"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "IamRolePermission"
ADD CONSTRAINT "IamRolePermission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "IamPermission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "IamRoleInheritance"
ADD CONSTRAINT "IamRoleInheritance_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "IamRole"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "IamRoleInheritance"
ADD CONSTRAINT "IamRoleInheritance_childId_fkey" FOREIGN KEY ("childId") REFERENCES "IamRole"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "IamRoleAssignment"
ADD CONSTRAINT "IamRoleAssignment_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "IamRole"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "IamRoleAssignment"
ADD CONSTRAINT "IamRoleAssignment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "IamPolicyRule"
ADD CONSTRAINT "IamPolicyRule_policyId_fkey" FOREIGN KEY ("policyId") REFERENCES "IamPolicy"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "IamPolicyRule"
ADD CONSTRAINT "IamPolicyRule_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "IamPermission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "IamPolicyAssignment"
ADD CONSTRAINT "IamPolicyAssignment_policyId_fkey" FOREIGN KEY ("policyId") REFERENCES "IamPolicy"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "IamPolicyAssignment"
ADD CONSTRAINT "IamPolicyAssignment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

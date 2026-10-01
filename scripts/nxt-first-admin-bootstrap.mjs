import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const BOOTSTRAP_ACTION = "FIRST_PLATFORM_ADMIN_BOOTSTRAP";
const BOOTSTRAP_ACTOR = "SYSTEM_BOOTSTRAP";
const TARGET_ROLE = "ADMIN";
const AUTHORITY_ROLES = ["ADMIN", "DEVELOPER"];
const ADVISORY_LOCK_ID = 72_141_001;

function parseArguments(argv) {
  const execute = argv.includes("--execute");
  const targetFlagIndex = argv.indexOf("--target");
  const target =
    targetFlagIndex >= 0
      ? argv[targetFlagIndex + 1]
      : process.env.NEXACT_BOOTSTRAP_TARGET;

  if (!target || !target.trim()) {
    throw new Error(
      "TARGET_REQUIRED: use --target <email-or-id> or NEXACT_BOOTSTRAP_TARGET.",
    );
  }

  if (
    targetFlagIndex >= 0 &&
    (!argv[targetFlagIndex + 1] || argv[targetFlagIndex + 1].startsWith("--"))
  ) {
    throw new Error("TARGET_REQUIRED: --target requires an email or ID.");
  }

  return { execute, target: target.trim() };
}

function publicResult(result) {
  return {
    auditId: result.auditId ?? null,
    bootstrapAction: BOOTSTRAP_ACTION,
    bootstrapClosed: result.bootstrapClosed,
    companyLinked: result.companyLinked,
    mode: result.mode,
    result: result.result,
    roleAfter: result.roleAfter ?? null,
    roleBefore: result.roleBefore ?? null,
    targetStatus: result.targetStatus ?? null,
  };
}

async function inspectAndMaybeBootstrap(tx, { execute, target }) {
  await tx.$queryRaw`SELECT pg_advisory_xact_lock(${ADVISORY_LOCK_ID})::text AS lock`;

  const existingAuthority = await tx.user.findFirst({
    select: { id: true, role: true },
    where: {
      deletedAt: null,
      role: { in: AUTHORITY_ROLES },
      status: "ACTIVE",
    },
  });

  if (existingAuthority) {
    return {
      bootstrapClosed: true,
      companyLinked: null,
      mode: execute ? "execute" : "dry-run",
      result: "NOOP_AUTHORITY_EXISTS",
      roleAfter: existingAuthority.role,
      roleBefore: existingAuthority.role,
      targetStatus: null,
    };
  }

  const priorBootstrap = await tx.auditLog.findFirst({
    select: { id: true },
    where: { action: BOOTSTRAP_ACTION },
  });
  if (priorBootstrap) {
    throw new Error(
      "BOOTSTRAP_ALREADY_CONSUMED: first-admin bootstrap is closed.",
    );
  }

  const targets = await tx.user.findMany({
    select: {
      companyId: true,
      deletedAt: true,
      id: true,
      role: true,
      status: true,
    },
    take: 2,
    where: {
      OR: [
        { id: target },
        { nexactId: target },
        { email: { equals: target, mode: "insensitive" } },
      ],
    },
  });

  if (targets.length !== 1) {
    throw new Error(
      targets.length === 0
        ? "TARGET_NOT_FOUND: no matching NEXACT ID account."
        : "TARGET_AMBIGUOUS: identifier matched more than one account.",
    );
  }

  const [user] = targets;
  if (user.deletedAt || user.status !== "ACTIVE") {
    throw new Error(
      "TARGET_NOT_ACTIVE: target must be an active, non-deleted account.",
    );
  }
  if (user.role !== "CLIENT") {
    throw new Error(
      "TARGET_ROLE_INVALID: target must currently have role CLIENT.",
    );
  }

  if (!execute) {
    return {
      bootstrapClosed: false,
      companyLinked: Boolean(user.companyId),
      mode: "dry-run",
      result: "PRECONDITIONS_PASSED",
      roleAfter: TARGET_ROLE,
      roleBefore: user.role,
      targetStatus: user.status,
    };
  }

  const auditId = randomUUID();
  const promoted = await tx.user.updateMany({
    data: { role: TARGET_ROLE },
    where: {
      deletedAt: null,
      id: user.id,
      role: "CLIENT",
      status: "ACTIVE",
    },
  });
  if (promoted.count !== 1) {
    throw new Error(
      "CONCURRENT_CHANGE: target no longer satisfies bootstrap preconditions.",
    );
  }

  await tx.auditLog.create({
    data: {
      action: BOOTSTRAP_ACTION,
      entityId: user.id,
      entityType: "UserRole",
      id: auditId,
      metadata: {
        actor: BOOTSTRAP_ACTOR,
        afterRole: TARGET_ROLE,
        beforeRole: user.role,
        correlationId: auditId,
        reason: BOOTSTRAP_ACTION,
      },
    },
  });

  return {
    auditId,
    bootstrapClosed: true,
    companyLinked: Boolean(user.companyId),
    mode: "execute",
    result: "PROMOTED",
    roleAfter: TARGET_ROLE,
    roleBefore: user.role,
    targetStatus: user.status,
  };
}

export async function bootstrapFirstAdministrator(prisma, options) {
  return prisma.$transaction((tx) => inspectAndMaybeBootstrap(tx, options), {
    isolationLevel: "Serializable",
    maxWait: 10_000,
    timeout: 20_000,
  });
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL_REQUIRED: production database connection is missing.",
    );
  }

  const options = parseArguments(process.argv.slice(2));
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter });

  try {
    const result = await bootstrapFirstAdministrator(prisma, options);
    process.stdout.write(`${JSON.stringify(publicResult(result), null, 2)}\n`);
  } finally {
    await prisma.$disconnect();
  }
}

const isDirectExecution =
  process.argv[1] &&
  fileURLToPath(import.meta.url) === resolve(process.argv[1]);

if (isDirectExecution) {
  main().catch((error) => {
    const message = error instanceof Error ? error.message : "UNKNOWN_ERROR";
    process.stderr.write(`${JSON.stringify({ ok: false, error: message })}\n`);
    process.exitCode = 1;
  });
}

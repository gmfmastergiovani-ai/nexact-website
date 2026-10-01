import { createHash, randomUUID } from "node:crypto";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const PRODUCT_ID = "nexactcad.desktop";
const AUDIENCE = "nexactcad-desktop";
const ACTION = "ENTITLEMENT_WATERMARK_RECONCILIATION";

function argumentsFrom(argv) {
  const execute = argv.includes("--execute");
  const index = argv.indexOf("--target");
  const target = index >= 0 ? argv[index + 1] : undefined;
  if (!target || !target.includes("@")) {
    throw new Error("TARGET_REQUIRED: use --target <email>.");
  }
  return { execute, target: target.trim().toLowerCase() };
}

const hash = (value) =>
  createHash("sha256").update(value).digest("hex").slice(0, 16);
const epoch = (value) => (value ? value.getTime() : 0);
const publicWatermark = (value) =>
  value
    ? {
        lastTrustedAt: value.lastTrustedAt.toISOString(),
        revocationEpoch: Number(value.revocationEpoch),
        sequence: Number(value.sequence),
      }
    : null;

async function inspect(tx, target) {
  const user = await tx.user.findFirst({
    select: { companyId: true, id: true, status: true },
    where: {
      deletedAt: null,
      email: { equals: target, mode: "insensitive" },
    },
  });
  if (!user || user.status !== "ACTIVE") throw new Error("TARGET_NOT_ACTIVE");
  const app = await tx.app.findUnique({
    select: { id: true },
    where: { slug: "nexactcad" },
  });
  if (!app) throw new Error("APP_NOT_FOUND");
  const licenses = await tx.license.findMany({
    select: { id: true, revokedAt: true, updatedAt: true },
    where: {
      appId: app.id,
      deletedAt: null,
      OR: [
        { userId: user.id },
        ...(user.companyId
          ? [{ companyId: user.companyId, userId: null }]
          : []),
      ],
    },
  });
  if (licenses.length === 0) throw new Error("LICENSE_HISTORY_NOT_FOUND");
  const sequenceSource = licenses.reduce((latest, license) =>
    license.updatedAt > latest.updatedAt ? license : latest,
  );
  const historical = {
    lastTrustedAt: sequenceSource.updatedAt,
    revocationEpoch: BigInt(
      Math.max(...licenses.map((license) => epoch(license.revokedAt))),
    ),
    sequence: BigInt(epoch(sequenceSource.updatedAt)),
    sourceLicenseId: sequenceSource.id,
  };
  const before = await tx.entitlementWatermark.findUnique({
    where: {
      subjectId_productId_audience: {
        audience: AUDIENCE,
        productId: PRODUCT_ID,
        subjectId: user.id,
      },
    },
  });
  return { before, historical, subjectHash: hash(user.id), user };
}

async function reconcile(prisma, options) {
  return prisma.$transaction(
    async (tx) => {
      if (!options.execute) {
        const state = await inspect(tx, options.target);
        return {
          after: publicWatermark({
            lastTrustedAt:
              state.before?.lastTrustedAt > state.historical.lastTrustedAt
                ? state.before.lastTrustedAt
                : state.historical.lastTrustedAt,
            revocationEpoch:
              state.before?.revocationEpoch > state.historical.revocationEpoch
                ? state.before.revocationEpoch
                : state.historical.revocationEpoch,
            sequence:
              state.before?.sequence > state.historical.sequence
                ? state.before.sequence
                : state.historical.sequence,
          }),
          auditId: null,
          before: publicWatermark(state.before),
          historical: publicWatermark(state.historical),
          mode: "dry-run",
          result: "PRECONDITIONS_PASSED",
          subjectHash: state.subjectHash,
        };
      }

      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${`${options.target}:${PRODUCT_ID}:${AUDIENCE}`}))::text AS lock`;
      const state = await inspect(tx, options.target);
      const alreadyReconciled =
        state.before &&
        state.before.sequence >= state.historical.sequence &&
        state.before.revocationEpoch >= state.historical.revocationEpoch;
      if (alreadyReconciled) {
        return {
          after: publicWatermark(state.before),
          auditId: null,
          before: publicWatermark(state.before),
          historical: publicWatermark(state.historical),
          mode: "execute",
          result: "NOOP_ALREADY_RECONCILED",
          subjectHash: state.subjectHash,
        };
      }

      const auditId = randomUUID();
      const rows = await tx.$queryRaw`
        INSERT INTO "EntitlementWatermark" (
          "id", "subjectId", "productId", "audience", "sequence",
          "revocationEpoch", "lastTrustedAt", "sourceLicenseId", "createdAt", "updatedAt"
        ) VALUES (
          ${randomUUID()}, ${state.user.id}, ${PRODUCT_ID}, ${AUDIENCE},
          ${state.historical.sequence}, ${state.historical.revocationEpoch},
          ${state.historical.lastTrustedAt}, ${state.historical.sourceLicenseId}, NOW(), NOW()
        )
        ON CONFLICT ("subjectId", "productId", "audience") DO UPDATE SET
          "sequence" = GREATEST("EntitlementWatermark"."sequence", EXCLUDED."sequence"),
          "revocationEpoch" = GREATEST("EntitlementWatermark"."revocationEpoch", EXCLUDED."revocationEpoch"),
          "lastTrustedAt" = GREATEST("EntitlementWatermark"."lastTrustedAt", EXCLUDED."lastTrustedAt"),
          "sourceLicenseId" = CASE
            WHEN EXCLUDED."sequence" >= "EntitlementWatermark"."sequence"
            THEN EXCLUDED."sourceLicenseId"
            ELSE "EntitlementWatermark"."sourceLicenseId"
          END,
          "updatedAt" = NOW()
        RETURNING "id", "sequence", "revocationEpoch", "lastTrustedAt"
      `;
      const [after] = rows;
      if (!after) throw new Error("RECONCILIATION_FAILED");
      await tx.auditLog.create({
        data: {
          action: ACTION,
          entityId: after.id,
          entityType: "EntitlementWatermark",
          id: auditId,
          metadata: {
            afterRevocationEpoch: Number(after.revocationEpoch),
            afterSequence: Number(after.sequence),
            audience: AUDIENCE,
            beforeRevocationEpoch: Number(state.before?.revocationEpoch ?? 0n),
            beforeSequence: Number(state.before?.sequence ?? 0n),
            productId: PRODUCT_ID,
            source: "CANONICAL_LICENSE_HISTORY",
          },
        },
      });
      return {
        after: publicWatermark(after),
        auditId,
        before: publicWatermark(state.before),
        historical: publicWatermark(state.historical),
        mode: "execute",
        result: "RECONCILED",
        subjectHash: state.subjectHash,
      };
    },
    { isolationLevel: "Serializable", maxWait: 10_000, timeout: 20_000 },
  );
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL_REQUIRED");
  const options = argumentsFrom(process.argv.slice(2));
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter });
  try {
    process.stdout.write(
      `${JSON.stringify(await reconcile(prisma, options), null, 2)}\n`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : "UNKNOWN_ERROR";
  process.stderr.write(`${JSON.stringify({ ok: false, error: message })}\n`);
  process.exitCode = 1;
});

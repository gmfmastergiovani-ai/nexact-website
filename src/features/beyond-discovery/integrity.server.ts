import "server-only";
import { randomUUID } from "node:crypto";
import { Prisma, type PrismaClient } from "@prisma/client";
import {
  fromReceiptRow,
  headHash,
  PROGRESS_MIGRATION,
} from "./persistent-repository.server";
import { verifyChain } from "./receipts.server";
import { getExpedition } from "./registry";
import { deriveProgress } from "./machine";
import { hint } from "./answer-policy.server";
export async function progressHealth(
  db: PrismaClient,
  secret: string | undefined,
) {
  if (!secret || secret.length < 32)
    return { ok: false, code: "signing_unavailable" };
  const rollback = new Error("health-rollback");
  try {
    const migrations = await db.$queryRaw<
      { migration_name: string }[]
    >`SELECT migration_name FROM "_prisma_migrations" WHERE migration_name=${PROGRESS_MIGRATION} AND finished_at IS NOT NULL AND rolled_back_at IS NULL`;
    if (migrations.length !== 1)
      return { ok: false, code: "schema_incompatible" };
    try {
      await db.$transaction(async (tx) => {
        await tx.$executeRawUnsafe("SET LOCAL TIME ZONE 'UTC'");
        const id = randomUUID(),
          epoch = randomUUID(),
          now = new Date();
        await tx.bdExpeditionSession.create({
          data: {
            id,
            tokenHash: randomUUID().replaceAll("-", "").repeat(2),
            expeditionId: "health-probe",
            currentEpoch: epoch,
            updatedAt: now,
            expiresAt: now,
            purgeAfter: now,
          },
        });
        await tx.bdProgressEpoch.create({
          data: { id: epoch, sessionId: id, baseRevision: 0, headRevision: 0 },
        });
        const row = await tx.bdExpeditionSession.findUniqueOrThrow({
          where: { id },
        });
        if (row.progressVersion !== 1) throw new Error("version");
        throw rollback;
      });
    } catch (error) {
      if (error !== rollback) throw error;
    }
    return {
      ok: true,
      repository: "postgres",
      migration: PROGRESS_MIGRATION,
      progressVersion: 1,
      signatureVersion: 1,
      writeProbe: "rolled-back",
    };
  } catch {
    return { ok: false, code: "repository_or_schema_unavailable" };
  }
}
export async function auditProgress(db: PrismaClient, secret: string) {
  if (secret.length < 32) throw new Error("Signing unavailable");
  return db.$transaction(
    async (tx) => {
      await tx.$executeRawUnsafe("SET TRANSACTION READ ONLY");
      await tx.$executeRawUnsafe("SET LOCAL TIME ZONE 'UTC'");
      const sessions = await tx.bdExpeditionSession.findMany({
        include: {
          epochs: {
            include: {
              receipts: { orderBy: { sequence: "asc" } },
              operations: true,
            },
            orderBy: [{ baseRevision: "asc" }, { headRevision: "asc" }],
          },
        },
      });
      const issues: { sessionId: string; epoch?: string; code: string }[] = [];
      let epochs = 0,
        receipts = 0,
        operations = 0;
      for (const s of sessions) {
        const issue = (code: string, epoch?: string) =>
          issues.push({ sessionId: s.id, epoch, code });
        const e = getExpedition(s.expeditionId);
        if (!e) {
          issue("unknown_expedition");
          continue;
        }
        if (
          s.progressVersion !== 1 ||
          !["ACTIVE", "EXPIRED"].includes(s.status)
        )
          issue("session_version_or_status");
        const current = s.epochs.find((x) => x.id === s.currentEpoch);
        if (
          !current ||
          current.headRevision !== s.revision ||
          current.headHash !== s.headHash ||
          current.receiptCount !== s.receiptCount ||
          current.status !== s.status
        )
          issue("head_mismatch");
        let previousRevision = 0;
        for (const ep of s.epochs) {
          epochs++;
          receipts += ep.receipts.length;
          operations += ep.operations.length;
          if (
            ep.baseRevision !== previousRevision ||
            ep.headRevision !== ep.baseRevision + ep.receipts.length ||
            ep.receiptCount !== ep.receipts.length
          )
            issue("revision_or_sequence", ep.id);
          previousRevision = ep.headRevision;
          if (
            ep.id !== s.currentEpoch &&
            (ep.status !== "RESET" || !ep.closedAt)
          )
            issue("epoch_status", ep.id);
          if (ep.id === s.currentEpoch && ep.status === "ACTIVE" && ep.closedAt)
            issue("epoch_status", ep.id);
          try {
            const chain = ep.receipts.map(fromReceiptRow);
            if (
              headHash(chain) !== ep.headHash ||
              !verifyChain(secret, chain, s.id, s.expeditionId, ep.id)
            )
              throw new Error();
            if (
              ep.baseRevision > 0 &&
              chain[0]?.event.type !== "EXPEDITION_RESET"
            )
              throw new Error();
            deriveProgress(
              e,
              chain.map((r) => r.event),
              hint,
            );
          } catch {
            issue("receipt_invalid", ep.id);
          }
          for (const op of ep.operations) {
            if (
              op.resultingRevision < ep.baseRevision ||
              op.resultingRevision > ep.headRevision ||
              !/^[a-f0-9]{64}$/.test(op.commandDigest) ||
              !/^[a-zA-Z0-9-]{16,80}$/.test(op.idempotencyKey) ||
              ![
                "ok",
                "incorrect",
                "locked",
                "invalid",
                "stale",
                "rate_limited",
                "unavailable",
              ].includes(op.resultStatus)
            )
              issue("idempotency_inconsistent", ep.id);
          }
        }
        if (previousRevision !== s.revision) issue("epoch_history_mismatch");
        if (
          !Array.isArray(s.attempts) ||
          s.attempts.length > 8 ||
          !s.attempts.every(
            (x) => typeof x === "number" && Number.isSafeInteger(x) && x >= 0,
          )
        )
          issue("attempt_window_invalid");
        if (s.purgeAfter < s.expiresAt) issue("retention_invalid");
      }
      // Count across all tables as well: an orphan must not disappear behind relation loading.
      if (
        receipts !== (await tx.bdProgressReceipt.count()) ||
        epochs !== (await tx.bdProgressEpoch.count()) ||
        operations !== (await tx.bdIdempotencyRecord.count())
      )
        issues.push({ sessionId: "aggregate", code: "orphan_records" });
      return {
        mode: "read-only",
        ok: issues.length === 0,
        sessions: sessions.length,
        epochs,
        receipts,
        operations,
        issues,
      };
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead,
      timeout: 30000,
    },
  );
}

import "server-only";
import {
  Prisma,
  type PrismaClient,
  type BdProgressReceipt,
} from "@prisma/client";
import type { ProgressRepository, SessionRecord } from "./authority.server";
import type { ProgressReceipt, AuthorityResult } from "./authority-model";
import { digest } from "./receipts.server";
import {
  ProgressRepositoryError,
  type TransactionalProgressRepository,
} from "./persistent-port";
export const PROGRESS_MIGRATION = "000011_bd_durable_progress";
export const SESSION_TTL = 30 * 86400000;
export const RETENTION_TTL = 90 * 86400000;
class Unit implements ProgressRepository {
  constructor(
    private key: string,
    public record: SessionRecord | undefined,
  ) {}
  get(key: string) {
    if (key !== this.key) throw new ProgressRepositoryError("receipt_invalid");
    return this.record;
  }
  put(key: string, value: SessionRecord) {
    if (key !== this.key) throw new ProgressRepositoryError("receipt_invalid");
    this.record = value;
  }
}
export function fromReceiptRow(r: BdProgressReceipt): ProgressReceipt {
  try {
    const event = JSON.parse(r.eventJson);
    if (
      event.type !== r.eventType ||
      (event.type === "CHECKPOINT_ACCEPTED"
        ? event.answerPolicyVersion
        : null) !== r.answerPolicyVersion
    )
      throw new Error();
    return {
      receiptId: r.receiptId,
      sessionId: r.sessionId,
      expeditionId: r.expeditionId,
      epoch: r.epoch,
      progressVersion: r.progressVersion as 1,
      sequence: r.sequence,
      issuedAt: r.issuedAt.getTime(),
      previousReceiptHash: r.previousReceiptHash,
      payloadDigest: r.payloadDigest,
      event,
      signatureVersion: r.signatureVersion as 1,
      signature: r.signature,
    };
  } catch {
    throw new ProgressRepositoryError("receipt_invalid");
  }
}
export const headHash = (receipts: ProgressReceipt[]) =>
  receipts.length ? digest(JSON.stringify(receipts.at(-1))) : "";
const statusValues = [
  "ok",
  "incorrect",
  "locked",
  "invalid",
  "stale",
  "rate_limited",
  "unavailable",
];
export class PersistentProgressRepository implements TransactionalProgressRepository {
  constructor(
    readonly db: PrismaClient,
    private now = Date.now,
    private identity?: { accountId: string; sessionToken: string },
  ) {}
  async transact<T>(
    key: string,
    expeditionId: string,
    idempotencyKey: string | undefined,
    work: (unit: ProgressRepository) => T,
  ): Promise<T> {
    let tokenHash = digest(key);
    try {
      return await this.db.$transaction(
        async (tx) => {
          await tx.$executeRawUnsafe("SET LOCAL TIME ZONE 'UTC'");
          if (this.identity) {
            const { accountId, sessionToken } = this.identity;
            await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtextextended(${"bd-account:" + accountId},0))`;
            const auth = await tx.bdAccountSession.findUnique({
              where: { tokenHash: digest(sessionToken) },
              include: { account: true },
            });
            const license = await tx.bdExpeditionLicense.findUnique({
              where: { accountId_expeditionId: { accountId, expeditionId } },
            });
            if (
              !auth ||
              auth.accountId !== accountId ||
              auth.revokedAt ||
              auth.expiresAt.getTime() <= this.now() ||
              auth.account.status !== "ACTIVE" ||
              !auth.account.emailVerifiedAt ||
              license?.status !== "ACTIVE"
            )
              throw new ProgressRepositoryError("repository_unavailable");
            const owned = await tx.bdExpeditionSession.findUnique({
              where: { accountId_expeditionId: { accountId, expeditionId } },
            });
            if (owned) tokenHash = owned.tokenHash;
          }
          // Serializes new and existing sessions across all Node instances; collisions only over-serialize.
          await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtextextended(${tokenHash}, 0))`;
          const row = await tx.bdExpeditionSession.findUnique({
            where: { tokenHash },
          });
          const now = this.now();
          let record: SessionRecord | undefined;
          let previousCount = 0;
          const knownOperations = new Set<string>();
          if (row) {
            if (row.accountId && row.accountId !== this.identity?.accountId)
              throw new ProgressRepositoryError("repository_unavailable");
            if (row.expeditionId !== expeditionId || row.progressVersion !== 1)
              throw new ProgressRepositoryError("receipt_invalid");
            if (
              row.status !== "ACTIVE" ||
              (!row.accountId && row.expiresAt.getTime() <= now)
            )
              throw new ProgressRepositoryError("session_expired");
            const epoch = await tx.bdProgressEpoch.findUnique({
              where: { id: row.currentEpoch },
            });
            const receipts = (
              await tx.bdProgressReceipt.findMany({
                where: { sessionId: row.id, epoch: row.currentEpoch },
                orderBy: { sequence: "asc" },
              })
            ).map(fromReceiptRow);
            previousCount = receipts.length;
            if (
              !epoch ||
              epoch.sessionId !== row.id ||
              epoch.status !== "ACTIVE" ||
              epoch.headRevision !== row.revision ||
              epoch.baseRevision + receipts.length !== row.revision ||
              epoch.receiptCount !== receipts.length ||
              row.receiptCount !== receipts.length ||
              epoch.headHash !== headHash(receipts) ||
              row.headHash !== epoch.headHash
            )
              throw new ProgressRepositoryError("receipt_invalid");
            const operations = await tx.bdIdempotencyRecord.findMany({
              where: { sessionId: row.id, epoch: row.currentEpoch },
              orderBy: { createdAt: "desc" },
              take: 128,
            });
            if (
              idempotencyKey &&
              !operations.some((o) => o.idempotencyKey === idempotencyKey)
            ) {
              const old = await tx.bdIdempotencyRecord.findUnique({
                where: {
                  sessionId_epoch_idempotencyKey: {
                    sessionId: row.id,
                    epoch: row.currentEpoch,
                    idempotencyKey,
                  },
                },
              });
              if (old) operations.push(old);
            }
            for (const op of operations) {
              if (
                op.resultingRevision > row.revision ||
                op.resultingRevision < epoch.baseRevision ||
                !statusValues.includes(op.resultStatus)
              )
                throw new ProgressRepositoryError("receipt_invalid");
              knownOperations.add(op.idempotencyKey);
            }
            if (
              !Array.isArray(row.attempts) ||
              row.attempts.length > 8 ||
              !row.attempts.every(
                (x) =>
                  typeof x === "number" && Number.isSafeInteger(x) && x >= 0,
              )
            )
              throw new ProgressRepositoryError("receipt_invalid");
            record = {
              id: row.id,
              expeditionId: row.expeditionId,
              epoch: row.currentEpoch,
              revision: row.revision,
              receipts,
              touched: row.updatedAt.getTime(),
              attempts: row.attempts as number[],
              operations: new Map(
                operations.reverse().map((o) => [
                  o.idempotencyKey,
                  {
                    digest: o.commandDigest,
                    status: o.resultStatus as AuthorityResult["status"],
                    revision: o.resultingRevision,
                    createdAt: o.createdAt.getTime(),
                  },
                ]),
              ),
              accountId: row.accountId ?? undefined,
            };
          }
          const unit = new Unit(key, record);
          const result = work(unit);
          const next = unit.record;
          if (!next) throw new ProgressRepositoryError("receipt_invalid");
          const changingEpoch = !!row && row.currentEpoch !== next.epoch;
          if (!row) {
            await tx.bdExpeditionSession.create({
              data: {
                id: next.id,
                tokenHash,
                expeditionId,
                currentEpoch: next.epoch,
                revision: next.revision,
                headHash: headHash(next.receipts),
                receiptCount: next.receipts.length,
                accountId: this.identity?.accountId ?? next.accountId,
                attempts: next.attempts,
                createdAt: new Date(now),
                updatedAt: new Date(now),
                expiresAt: new Date(now + SESSION_TTL),
                purgeAfter: new Date(now + RETENTION_TTL),
              },
            });
          }
          if (changingEpoch)
            await tx.bdProgressEpoch.update({
              where: { id: row!.currentEpoch },
              data: { status: "RESET", closedAt: new Date(now) },
            });
          if (!row || changingEpoch) {
            await tx.bdProgressEpoch.create({
              data: {
                id: next.epoch,
                sessionId: next.id,
                baseRevision: next.revision - next.receipts.length,
                headRevision: next.revision,
                headHash: headHash(next.receipts),
                receiptCount: next.receipts.length,
                createdAt: new Date(now),
              },
            });
            previousCount = 0;
            knownOperations.clear();
          }
          const added = next.receipts.slice(previousCount);
          for (const r of added)
            await tx.bdProgressReceipt.create({
              data: {
                receiptId: r.receiptId,
                sessionId: r.sessionId,
                expeditionId: r.expeditionId,
                epoch: r.epoch,
                sequence: r.sequence,
                eventType: r.event.type,
                eventJson: JSON.stringify(r.event),
                answerPolicyVersion:
                  r.event.type === "CHECKPOINT_ACCEPTED"
                    ? r.event.answerPolicyVersion
                    : null,
                previousReceiptHash: r.previousReceiptHash,
                payloadDigest: r.payloadDigest,
                signatureVersion: r.signatureVersion,
                signature: r.signature,
                progressVersion: r.progressVersion,
                issuedAt: new Date(r.issuedAt),
              },
            });
          for (const [idempotencyKey, op] of next.operations) {
            if (!knownOperations.has(idempotencyKey))
              await tx.bdIdempotencyRecord.create({
                data: {
                  sessionId: next.id,
                  epoch: next.epoch,
                  idempotencyKey,
                  commandDigest: op.digest,
                  resultStatus: op.status,
                  resultingRevision: op.revision ?? next.revision,
                  createdAt: new Date(op.createdAt ?? now),
                },
              });
          }
          await tx.bdProgressEpoch.update({
            where: { id: next.epoch },
            data: {
              headRevision: next.revision,
              receiptCount: next.receipts.length,
              headHash: headHash(next.receipts),
            },
          });
          if (row) {
            const update = await tx.bdExpeditionSession.updateMany({
              where: {
                id: row.id,
                revision: row.revision,
                currentEpoch: row.currentEpoch,
              },
              data: {
                currentEpoch: next.epoch,
                revision: next.revision,
                headHash: headHash(next.receipts),
                receiptCount: next.receipts.length,
                attempts: next.attempts,
                updatedAt: new Date(now),
                expiresAt: new Date(now + SESSION_TTL),
                purgeAfter: new Date(now + RETENTION_TTL),
              },
            });
            if (update.count !== 1)
              throw new ProgressRepositoryError("revision_conflict");
          }
          return result;
        },
        {
          isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
          maxWait: 10000,
          timeout: 15000,
        },
      );
    } catch (error) {
      if (error instanceof ProgressRepositoryError) throw error;
      if (
        error instanceof Error &&
        [
          "Invalid authority",
          "Invalid transition",
          "Invalid reset sequence",
        ].includes(error.message)
      )
        throw new ProgressRepositoryError("receipt_invalid");
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        ["P2021", "P2022"].includes(error.code)
      )
        throw new ProgressRepositoryError("schema_incompatible");
      throw new ProgressRepositoryError("repository_unavailable");
    }
  }
  // Explicit, bounded maintenance; uses the same session lock as ordinary requests.
  async retention(apply = false) {
    const now = new Date(this.now());
    return this.db.$transaction(
      async (tx) => {
        if (!apply) await tx.$executeRawUnsafe("SET TRANSACTION READ ONLY");
        await tx.$executeRawUnsafe("SET LOCAL TIME ZONE 'UTC'");
        const expired = await tx.bdExpeditionSession.count({
          where: { accountId: null, expiresAt: { lte: now } },
        });
        const purgeable = await tx.bdExpeditionSession.count({
          where: { accountId: null, purgeAfter: { lte: now } },
        });
        let processed = 0;
        if (apply) {
          const candidates = await tx.bdExpeditionSession.findMany({
            where: {
              accountId: null,
              OR: [
                { status: "ACTIVE", expiresAt: { lte: now } },
                { purgeAfter: { lte: now } },
              ],
            },
            orderBy: { tokenHash: "asc" },
            take: 100,
            select: { id: true, tokenHash: true },
          });
          for (const candidate of candidates) {
            await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtextextended(${candidate.tokenHash}, 0))`;
            // A request may have renewed the session while maintenance waited for its lock.
            const current = await tx.bdExpeditionSession.findUnique({
              where: { id: candidate.id },
            });
            if (!current || current.accountId || current.expiresAt > now)
              continue;
            if (current.purgeAfter <= now)
              await tx.bdExpeditionSession.delete({
                where: { id: current.id },
              });
            else {
              await tx.bdExpeditionSession.update({
                where: { id: current.id },
                data: { status: "EXPIRED" },
              });
              await tx.bdProgressEpoch.updateMany({
                where: { sessionId: current.id, status: "ACTIVE" },
                data: { status: "EXPIRED", closedAt: now },
              });
            }
            processed++;
          }
        }
        return {
          mode: apply ? "apply" : "read-only",
          expired,
          purgeable,
          processed,
          batchLimit: 100,
        };
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
        timeout: 30000,
      },
    );
  }
}

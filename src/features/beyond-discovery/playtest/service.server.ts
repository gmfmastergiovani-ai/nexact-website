import "server-only";
import { createHash, createHmac, randomBytes, randomUUID } from "node:crypto";
import type { PrismaClient, Prisma } from "@prisma/client";
import type { Observation, ReviewInput } from "./model";
import { interventions } from "./model";
export const tokenHash = (token: string) =>
  createHash("sha256").update(token).digest("hex");
export class PlaytestService {
  constructor(
    private db: PrismaClient,
    private secret: string,
    private now = Date.now,
  ) {
    if (secret.length < 32) throw Error("Playtest configuration");
  }
  binding(value: string) {
    return createHmac("sha256", this.secret)
      .update("bd-playtest-v1:" + value)
      .digest("hex");
  }
  async start(
    binding: string,
    epoch: string,
    expeditionId: string,
    stageId: string,
    partial: boolean,
  ) {
    const token = randomBytes(32).toString("hex");
    const row = await this.db.$transaction(async (tx) => {
      // One observed run per identity/epoch, even after cookie loss or concurrent start.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${"pt:" + binding + epoch}, 0))`;
      const existing = await tx.bdPlaytestSession.findUnique({
        where: {
          bindingHash_epochHash: {
            bindingHash: this.binding(binding),
            epochHash: this.binding(epoch),
          },
        },
      });
      if (existing)
        throw Error("Observation already exists for this investigation");
      const s = await tx.bdPlaytestSession.create({
        data: {
          id: randomUUID(),
          label: "PT-" + randomBytes(6).toString("hex").toUpperCase(),
          tokenHash: tokenHash(token),
          bindingHash: this.binding(binding),
          epochHash: this.binding(epoch),
          expeditionId,
          startedAt: new Date(this.now()),
          partial,
          source: "OBSERVED",
          review: { create: {} },
        },
      });
      await this.append(tx, s.id, "start", { type: "PLAYTEST_STARTED" });
      await this.append(tx, s.id, "stage:" + stageId, {
        type: "STAGE_ENTERED",
        stageId,
      });
      return s;
    });
    return { token, row };
  }
  async status(token: string, binding: string) {
    if (!/^[a-f0-9]{64}$/.test(token)) return null;
    return this.db.bdPlaytestSession.findFirst({
      where: {
        tokenHash: tokenHash(token),
        bindingHash: this.binding(binding),
      },
    });
  }
  private async append(
    tx: Prisma.TransactionClient,
    sessionId: string,
    key: string,
    o: Observation,
  ) {
    // Whitelist columns; raw command, answer, account, email and notes never enter events.
    return tx.bdPlaytestEvent.create({
      data: {
        id: randomUUID(),
        sessionId,
        dedupeKey: this.binding(key),
        type: o.type,
        at: new Date(this.now()),
        checkpointId: o.checkpointId,
        stageId: o.stageId,
        entryId: o.entryId,
        sceneId: o.sceneId,
        hotspotId: o.hotspotId,
        milestoneId: o.milestoneId,
        accepted: o.accepted,
        attemptNumber: o.attemptNumber,
      },
    });
  }
  async record(
    token: string,
    binding: string,
    epoch: string,
    key: string,
    observations: Observation[],
  ) {
    const s = await this.status(token, binding);
    if (!s) return false;
    return this.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "BdPlaytestSession" WHERE id=${s.id}::uuid FOR UPDATE`;
      const current = await tx.bdPlaytestSession.findUniqueOrThrow({
        where: { id: s.id },
      });
      if (
        current.status !== "ACTIVE" ||
        current.epochHash !== this.binding(epoch)
      )
        return false;
      if (
        (await tx.bdPlaytestEvent.count({ where: { sessionId: s.id } })) >= 5000
      )
        return false;
      for (const original of observations) {
        const o = { ...original };
        const dedupe =
          o.type === "STAGE_ENTERED"
            ? "stage:" + o.stageId
            : o.type === "CHECKPOINT_COMPLETED"
              ? "complete:" + o.checkpointId
              : o.type.startsWith("HINT_")
                ? o.type + ":" + o.checkpointId
                : o.type === "MILESTONE_CONFIRMED"
                  ? "milestone:" + o.milestoneId
                  : o.type === "PLAYTEST_COMPLETED"
                    ? "completed"
                    : key + ":" + o.type;
        if (
          await tx.bdPlaytestEvent.findUnique({
            where: {
              sessionId_dedupeKey: {
                sessionId: s.id,
                dedupeKey: this.binding(dedupe),
              },
            },
          })
        )
          continue;
        if (o.type === "CHECKPOINT_ATTEMPTED") {
          // A completed checkpoint cannot become another attempt by posting a new command.
          if (
            await tx.bdPlaytestEvent.findFirst({
              where: {
                sessionId: s.id,
                type: "CHECKPOINT_COMPLETED",
                checkpointId: o.checkpointId,
              },
            })
          )
            continue;
          o.attemptNumber =
            1 +
            (await tx.bdPlaytestEvent.count({
              where: {
                sessionId: s.id,
                type: o.type,
                checkpointId: o.checkpointId,
              },
            }));
        }
        await this.append(tx, s.id, dedupe, o);
        if (o.type === "PLAYTEST_COMPLETED")
          await tx.bdPlaytestSession.update({
            where: { id: s.id },
            data: { status: "COMPLETED", endedAt: new Date(this.now()) },
          });
      }
      return true;
    });
  }
  async finish(token: string, binding: string, review: ReviewInput) {
    if (
      !interventions.includes(review.moderatorIntervention) ||
      (review.notes &&
        (typeof review.notes !== "string" || review.notes.length > 2000))
    )
      throw Error("Invalid review");
    const s = await this.status(token, binding);
    if (!s) throw Error("Observation unavailable");
    await this.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "BdPlaytestSession" WHERE id=${s.id}::uuid FOR UPDATE`;
      const row = await tx.bdPlaytestSession.findUniqueOrThrow({
        where: { id: s.id },
      });
      if (row.status === "ACTIVE") {
        await this.append(tx, s.id, "abandoned", {
          type: "PLAYTEST_ABANDONED",
        });
        await tx.bdPlaytestSession.update({
          where: { id: s.id },
          data: { status: "ABANDONED", endedAt: new Date(this.now()) },
        });
      }
      await tx.bdPlaytestReview.upsert({
        where: { sessionId: s.id },
        create: {
          sessionId: s.id,
          moderatorIntervention: review.moderatorIntervention,
          notes: review.notes ?? "",
          reviewedAt: new Date(this.now()),
        },
        update: {
          moderatorIntervention: review.moderatorIntervention,
          notes: review.notes ?? "",
          reviewedAt: new Date(this.now()),
        },
      });
    });
  }
}

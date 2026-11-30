import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  PersistentProgressRepository,
  SESSION_TTL,
  RETENTION_TTL,
} from "@/features/beyond-discovery/persistent-repository.server";
import { DurableProgressAuthority } from "@/features/beyond-discovery/durable-authority.server";
import {
  auditProgress,
  progressHealth,
} from "@/features/beyond-discovery/integrity.server";
import {
  correct,
  hint,
  cp03Policy,
} from "@/features/beyond-discovery/answer-policy.server";
import { expeditions } from "@/features/beyond-discovery/registry";
import { digest } from "@/features/beyond-discovery/receipts.server";
import type {
  Command,
  Mutation,
} from "@/features/beyond-discovery/authority-model";
const url = process.env.BD_TEST_DATABASE_URL;
if (url) {
  const u = new URL(url);
  if (
    !["127.0.0.1", "localhost"].includes(u.hostname) ||
    !u.pathname.startsWith("/bd_web04_test")
  )
    throw new Error("Isolated local test database required");
}
const secret = "bd-web04-isolated-integration-secret-12345";
const db = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: url ?? "postgresql://unused:unused@127.0.0.1:1/unused",
    options: "-c timezone=UTC",
    max: 4,
  }),
  log: [],
});
const dbB = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: url ?? "postgresql://unused:unused@127.0.0.1:1/unused",
    options: "-c timezone=UTC",
    max: 4,
  }),
  log: [],
});
let now = Date.now();
const repo = () => new PersistentProgressRepository(db, () => now);
const authority = (client = db) =>
  new DurableProgressAuthority(
    new PersistentProgressRepository(client, () => now),
    secret,
    { correct, hint },
    () => now,
  );
const e = expeditions[0];
async function setup(key = randomUUID()) {
  const state = async () => (await authority().recover(key, e)).snapshot!;
  const request = async (command: Command): Promise<Mutation> => {
    const s = await state();
    return { epoch: s.epoch, revision: s.revision, key: randomUUID(), command };
  };
  const run = async (command: Command) =>
    authority().execute(key, e, await request(command));
  return { key, state, request, run };
}
describe.skipIf(!url)("BD-WEB-04 PostgreSQL durable authority", () => {
  beforeEach(async () => {
    await db.bdExpeditionSession.deleteMany();
    now = Date.now();
  });
  afterAll(async () => {
    await db.bdExpeditionSession.deleteMany();
    await Promise.all([db.$disconnect(), dbB.$disconnect()]);
  });
  it("checks migration and read/write health with rollback", async () => {
    expect((await progressHealth(db, secret)).ok).toBe(true);
    expect((await progressHealth(db, "short")).ok).toBe(false);
    expect(await db.bdExpeditionSession.count()).toBe(0);
  });
  it("persists complete progression, hints, reset and history across connections", async () => {
    const s = await setup();
    const initial = await s.state();
    await s.run({ type: "hint", id: "01", level: 1, confirmed: false });
    for (const command of [
      { type: "checkpoint", id: "01", answer: "1.4" },
      { type: "milestone", id: "envelope-ii-read" },
      { type: "checkpoint", id: "02", answer: "h3" },
      { type: "checkpoint", id: "03", answer: cp03Policy.approvedPhrases[0] },
      { type: "milestone", id: "d39-read" },
      { type: "milestone", id: "d40-read" },
    ] as Command[]) {
      const result = await s.run(command);
      expect(result.status).toBe("ok");
      expect((await authority(dbB).recover(s.key, e)).snapshot).toEqual(
        result.snapshot,
      );
    }
    const completed = await s.state();
    expect(completed.completed).toBe(true);
    expect(completed.progress.hints["01"]).toHaveLength(1);
    const reset = await s.run({ type: "reset", confirmed: true });
    expect(reset.snapshot!.epoch).not.toBe(initial.epoch);
    expect(reset.snapshot!.revision).toBe(completed.revision + 1);
    expect((await authority(dbB).recover(s.key, e)).snapshot).toEqual(
      reset.snapshot,
    );
    expect(
      (
        await authority(dbB).recover(
          s.key,
          e,
          JSON.stringify({ version: 3, ...completed }),
        )
      ).snapshot!.progress.completed,
    ).toEqual([]);
    expect((await auditProgress(db, secret)).ok).toBe(true);
    expect(await db.bdProgressEpoch.count()).toBe(2);
  });
  it("serializes concurrent first session creation", async () => {
    const key = randomUUID();
    const results = await Promise.all([
      authority().recover(key, e),
      authority(dbB).recover(key, e),
    ]);
    expect(results[0].snapshot).toEqual(results[1].snapshot);
    expect(await db.bdExpeditionSession.count()).toBe(1);
  });
  it.each(["checkpoint", "hint", "milestone"] as const)(
    "serializes %s duplicates across clients",
    async (type) => {
      const s = await setup();
      if (type === "milestone")
        await s.run({ type: "checkpoint", id: "01", answer: "1.4" });
      const command: Command =
        type === "checkpoint"
          ? { type, id: "01", answer: "1.4" }
          : type === "hint"
            ? { type, id: "01", level: 1, confirmed: false }
            : { type, id: "envelope-ii-read" };
      const input = await s.request(command),
        before = await s.state();
      const results = await Promise.all([
        authority().execute(s.key, e, input),
        authority(dbB).execute(s.key, e, input),
      ]);
      expect(results.map((r) => r.status)).toEqual(["ok", "ok"]);
      expect((await s.state()).revision).toBe(before.revision + 1);
      expect(
        await db.bdIdempotencyRecord.count({
          where: { idempotencyKey: input.key },
        }),
      ).toBe(1);
    },
  );
  it("rejects stale revision and keeps reset dominant during a checkpoint race", async () => {
    const s = await setup(),
      cp = await s.request({ type: "checkpoint", id: "01", answer: "1.4" }),
      reset = await s.request({ type: "reset", confirmed: true });
    await Promise.all([
      authority().execute(s.key, e, cp),
      authority(dbB).execute(s.key, e, reset),
    ]);
    expect((await s.state()).progress.completed).toEqual([]);
    expect((await authority().execute(s.key, e, cp)).status).toBe("stale");
    expect((await auditProgress(db, secret)).ok).toBe(true);
  });
  it("rolls back work atomically and emits no rows", async () => {
    const key = randomUUID();
    await expect(
      repo().transact(key, e.id, undefined, () => {
        throw new Error("injected crash");
      }),
    ).rejects.toThrow();
    expect(await db.bdExpeditionSession.count()).toBe(0);
  });
  it("rolls back receipt insertion when an operation constraint fails", async () => {
    const s = await setup(),
      before = await s.state();
    await expect(
      repo().transact(s.key, e.id, undefined, (unit) => {
        const r = unit.get(s.key)!;
        r.operations.set("invalid", { digest: "x", status: "ok" });
        r.attempts.push(now);
      }),
    ).rejects.toThrow();
    expect(await s.state()).toEqual(before);
    expect((await db.bdExpeditionSession.findFirstOrThrow()).attempts).toEqual(
      [],
    );
  });
  it("keeps the eight-attempt window across connections and reset", async () => {
    const s = await setup();
    for (let i = 0; i < 8; i++)
      expect(
        (
          await authority(i % 2 ? db : dbB).execute(
            s.key,
            e,
            await s.request({ type: "checkpoint", id: "01", answer: "wrong" }),
          )
        ).status,
      ).toBe("incorrect");
    expect(
      (await s.run({ type: "checkpoint", id: "01", answer: "1.4" })).status,
    ).toBe("rate_limited");
    await s.run({ type: "reset", confirmed: true });
    expect(
      (await s.run({ type: "checkpoint", id: "01", answer: "1.4" })).status,
    ).toBe("rate_limited");
    now += 60001;
    expect(
      (await s.run({ type: "checkpoint", id: "01", answer: "1.4" })).status,
    ).toBe("ok");
  });
  it("reconciles durable idempotency and rejects same key with a different command", async () => {
    const s = await setup(),
      input = await s.request({ type: "checkpoint", id: "01", answer: "1.4" });
    const first = await authority().execute(s.key, e, input);
    expect((await authority(dbB).execute(s.key, e, input)).snapshot).toEqual(
      first.snapshot,
    );
    expect(
      (
        await authority(dbB).execute(s.key, e, {
          ...input,
          command: { type: "checkpoint", id: "01", answer: "wrong" },
        })
      ).status,
    ).toBe("invalid");
  });
  it("looks up durable idempotency older than the in-memory window", async () => {
    const s = await setup(),
      first = await s.request({ type: "milestone", id: "d40-read" });
    expect((await authority().execute(s.key, e, first)).status).toBe("locked");
    for (let i = 0; i < 130; i++)
      await s.run({ type: "milestone", id: "d40-read" });
    expect(await db.bdIdempotencyRecord.count()).toBe(131);
    expect((await authority(dbB).execute(s.key, e, first)).status).toBe(
      "locked",
    );
  }, 30000);
  it.each([
    "eventType",
    "sequence",
    "previousReceiptHash",
    "signature",
  ] as const)("fails closed on corrupted %s", async (field) => {
    const s = await setup();
    await s.run({ type: "hint", id: "01", level: 1, confirmed: false });
    const receipt = await db.bdProgressReceipt.findFirstOrThrow();
    const value =
      field === "sequence"
        ? 99
        : field === "eventType"
          ? "MILESTONE_CONFIRMED"
          : "a".repeat(64);
    await db.bdProgressReceipt.update({
      where: { receiptId: receipt.receiptId },
      data: { [field]: value },
    });
    await expect(authority(dbB).recover(s.key, e)).rejects.toMatchObject({
      code: "receipt_invalid",
    });
    expect((await auditProgress(db, secret)).ok).toBe(false);
    expect((await db.bdProgressReceipt.findFirstOrThrow())[field]).toBe(value);
  });
  it("audits closed epochs and detects truncation of the active chain", async () => {
    const s = await setup();
    await s.run({ type: "hint", id: "01", level: 1, confirmed: false });
    const old = (await s.state()).epoch;
    await s.run({ type: "reset", confirmed: true });
    await db.bdProgressReceipt.updateMany({
      where: { epoch: old },
      data: { signature: "a".repeat(64) },
    });
    expect((await auditProgress(db, secret)).ok).toBe(false);
    const active = (await s.state()).epoch;
    await db.bdProgressReceipt.deleteMany({ where: { epoch: active } });
    await expect(authority().recover(s.key, e)).rejects.toMatchObject({
      code: "receipt_invalid",
    });
  });
  it("enforces sequence uniqueness, epoch uniqueness, foreign keys and CAS", async () => {
    const s = await setup();
    await s.run({ type: "checkpoint", id: "01", answer: "1.4" });
    const r = await db.bdProgressReceipt.findFirstOrThrow(),
      session = await db.bdExpeditionSession.findFirstOrThrow();
    await expect(
      db.bdProgressReceipt.create({ data: { ...r, receiptId: randomUUID() } }),
    ).rejects.toThrow();
    await expect(
      db.bdProgressReceipt.create({
        data: { ...r, receiptId: randomUUID(), sessionId: randomUUID() },
      }),
    ).rejects.toThrow();
    await expect(
      db.bdProgressEpoch.create({
        data: {
          id: randomUUID(),
          sessionId: session.id,
          baseRevision: 0,
          headRevision: 0,
        },
      }),
    ).rejects.toThrow();
    expect(
      (
        await db.bdExpeditionSession.updateMany({
          where: { id: session.id, revision: 0 },
          data: { revision: 99 },
        })
      ).count,
    ).toBe(0);
  });
  it("isolates sessions and expeditions without storing cookie tokens or answers", async () => {
    const s = await setup(),
      other = await setup();
    await s.run({ type: "checkpoint", id: "01", answer: "1.4" });
    expect((await other.state()).progress.completed).toEqual([]);
    const second = await authority().recover(s.key + ":BD-102", {
      ...e,
      id: "BD-102",
    });
    expect(second.snapshot!.progress.completed).toEqual([]);
    const rows = await db.bdExpeditionSession.findMany();
    expect(rows.some((r) => r.tokenHash === digest(s.key))).toBe(true);
    expect(JSON.stringify(rows)).not.toContain(s.key);
    await s.run({ type: "reset", confirmed: true });
    expect(
      (await authority(dbB).recover(s.key + ":BD-102", { ...e, id: "BD-102" }))
        .snapshot,
    ).toEqual(second.snapshot);
  });
  it("expires after inactivity, audits without writes, and purges only on explicit retention", async () => {
    const s = await setup();
    await s.state();
    now += SESSION_TTL - 1;
    await s.state();
    now += SESSION_TTL + 1;
    await expect(s.state()).rejects.toMatchObject({ code: "session_expired" });
    const before = await db.bdExpeditionSession.findMany();
    await auditProgress(db, secret);
    expect(await db.bdExpeditionSession.findMany()).toEqual(before);
    expect((await repo().retention()).expired).toBe(1);
    expect((await db.bdExpeditionSession.findFirstOrThrow()).status).toBe(
      "ACTIVE",
    );
    await repo().retention(true);
    expect((await db.bdExpeditionSession.findFirstOrThrow()).status).toBe(
      "EXPIRED",
    );
    expect((await auditProgress(db, secret)).ok).toBe(true);
    now += RETENTION_TTL;
    await repo().retention(true);
    expect(await db.bdExpeditionSession.count()).toBe(0);
  });
  it("fails closed with the wrong signing secret", async () => {
    const s = await setup();
    await s.run({ type: "checkpoint", id: "01", answer: "1.4" });
    const bad = new DurableProgressAuthority(
      repo(),
      "a-different-stable-secret-of-sufficient-length",
      { correct, hint },
      () => now,
    );
    await expect(bad.recover(s.key, e)).rejects.toMatchObject({
      code: "receipt_invalid",
    });
  });

  it("preserves exact signed timestamps across different connection time zones", async () => {
    const s = await setup();
    await s.run({ type: "checkpoint", id: "01", answer: "1.4" });
    const snapshot = await s.state();
    const rows = await db.$queryRaw<
      { ms: bigint }[]
    >`SELECT floor(extract(epoch from "issuedAt")*1000)::bigint AS ms FROM "BdProgressReceipt"`;
    expect(Number(rows[0].ms)).toBe(snapshot.receipts[0].issuedAt);
    const foreign = new PrismaClient({
      adapter: new PrismaPg({
        connectionString: url!,
        options: "-c timezone=Pacific/Honolulu",
        max: 1,
      }),
      log: [],
    });
    try {
      expect((await authority(foreign).recover(s.key, e)).snapshot).toEqual(
        snapshot,
      );
    } finally {
      await foreign.$disconnect();
    }
  });
  it("detects inconsistent durable idempotency metadata", async () => {
    const s = await setup();
    await s.run({ type: "milestone", id: "d40-read" });
    await db.bdIdempotencyRecord.updateMany({
      data: { resultingRevision: 999 },
    });
    expect(
      (await auditProgress(db, secret)).issues.some(
        (x) => x.code === "idempotency_inconsistent",
      ),
    ).toBe(true);
    await expect(s.state()).rejects.toMatchObject({ code: "receipt_invalid" });
  });
  it("retention rechecks an expired candidate after a concurrent session renewal", async () => {
    const s = await setup();
    const snapshot = await s.state();
    now += SESSION_TTL + 1;
    let release!: () => void, held!: () => void;
    const released = new Promise<void>((r) => {
        release = r;
      }),
      locked = new Promise<void>((r) => {
        held = r;
      });
    const renewal = dbB.$transaction(
      async (tx) => {
        await tx.$executeRawUnsafe("SET LOCAL TIME ZONE 'UTC'");
        await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtextextended(${digest(s.key)},0))`;
        held();
        await released;
        await tx.bdExpeditionSession.update({
          where: { id: snapshot.sessionId },
          data: {
            updatedAt: new Date(now),
            expiresAt: new Date(now + SESSION_TTL),
            purgeAfter: new Date(now + RETENTION_TTL),
          },
        });
      },
      { timeout: 15000 },
    );
    await locked;
    const maintenance = repo().retention(true);
    try {
      await vi.waitFor(
        async () => {
          const pending = await db.$queryRaw<
            { count: bigint }[]
          >`SELECT count(*)::bigint FROM pg_locks WHERE locktype='advisory' AND NOT granted`;
          expect(Number(pending[0].count)).toBeGreaterThan(0);
        },
        { timeout: 5000, interval: 20 },
      );
    } finally {
      release();
    }
    await renewal;
    expect((await maintenance).processed).toBe(0);
    expect((await db.bdExpeditionSession.findFirstOrThrow()).status).toBe(
      "ACTIVE",
    );
    expect(await s.state()).toEqual(snapshot);
  });
});

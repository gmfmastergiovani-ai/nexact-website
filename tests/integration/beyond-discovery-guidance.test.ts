import { describe, it, expect, vi, afterAll } from "vitest";
vi.mock("server-only", () => ({}));
vi.hoisted(() => {
  process.env.NEXT_PUBLIC_BD_PUBLIC_ORIGIN = "https://bd.example.test";
});
import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hintCopy, hint } from "@/features/beyond-discovery/hints.server";
import { correct } from "@/features/beyond-discovery/answer-policy.server";
import {
  ProgressAuthority,
  MemoryProgressRepository,
} from "@/features/beyond-discovery/authority.server";
import { expeditions } from "@/features/beyond-discovery/registry";
import type {
  Command,
  Mutation,
} from "@/features/beyond-discovery/authority-model";
import { playtestEnabled } from "@/features/beyond-discovery/playtest/runtime.server";
import { observeMutation } from "@/features/beyond-discovery/playtest/projection";
import { PlaytestService } from "@/features/beyond-discovery/playtest/service.server";
import { humanReview } from "@/features/beyond-discovery/playtest/review.server";
import {
  reportPlaytests,
  type ReportSession,
} from "@/features/beyond-discovery/playtest/report";
import { readFileSync } from "node:fs";
const secret = "bd08-unit-isolated-telemetry-secret-123456",
  e = expeditions[0];
const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
function spoiler(id: string, s: string) {
  const n = norm(s),
    words = n.replace(/[^a-z0-9]+/g, " ");
  return id === "01"
    ? /\b(?:1\s*[.,]\s*4(?:0+)?|16\s*[.,]\s*50)\b/.test(n) ||
        /um virgula quatro|um metro e quarenta/.test(words)
    : id === "02"
      ? /\bh\s*3\b/.test(words)
      : /converg|mesmo ponto|mesma relacao|unico ponto|ponto comum|encontro das referencias/.test(
          words,
        );
}
describe("BD08 guidance", () => {
  for (const id of ["01", "02", "03"] as const)
    for (let level = 1; level <= 3; level++)
      it("CP" + id + " hint " + level + " preserves player action", () => {
        expect(hintCopy[id]).toHaveLength(3);
        expect(hint(id, level).length).toBeGreaterThan(50);
        expect(spoiler(id, hint(id, level))).toBe(false);
        if (id === "01" && level < 3)
          expect(hint(id, level)).not.toMatch(/10,00|2,10|3,20|\bP[12]\b/);
      });
  it("negative scanner normalizes case, accents and punctuation within checkpoint scope", () => {
    for (const v of ["1,40", "1.4", "1.40", "1,4", "16,50"])
      expect(spoiler("01", v)).toBe(true);
    for (const v of ["H-3", "h.3", "H 3"]) expect(spoiler("02", v)).toBe(true);
    for (const v of [
      "CONVERGÊNCIA",
      "Convergir",
      "convergente",
      "mesmo-ponto",
      "MESMA RELAÇÃO",
    ])
      expect(spoiler("03", v)).toBe(true);
    expect(spoiler("03", "Examine H-3")).toBe(false);
  });
  it("ordered, confirmed, idempotent hints never grant checkpoint; reset clears them", () => {
    const a = new ProgressAuthority(new MemoryProgressRepository(), secret, {
      correct,
      hint,
    });
    let s = a.recover("unit", e).snapshot!;
    const run = (command: Command) => {
      const r = a.execute("unit", e, {
        epoch: s.epoch,
        revision: s.revision,
        key: randomUUID(),
        command,
      });
      s = r.snapshot!;
      return r;
    };
    expect(
      run({ type: "hint", id: "01", level: 2, confirmed: true }).status,
    ).toBe("locked");
    expect(
      run({ type: "hint", id: "01", level: 3, confirmed: true }).status,
    ).toBe("locked");
    expect(
      run({ type: "hint", id: "01", level: 1, confirmed: false }).status,
    ).toBe("ok");
    const rev = s.revision;
    run({ type: "hint", id: "01", level: 1, confirmed: false });
    expect(s.revision).toBe(rev);
    run({ type: "hint", id: "01", level: 2, confirmed: false });
    expect(
      run({ type: "hint", id: "01", level: 3, confirmed: false }).status,
    ).toBe("locked");
    expect(s.progress.hints["01"]).toHaveLength(2);
    expect(
      run({ type: "hint", id: "01", level: 3, confirmed: true }).status,
    ).toBe("ok");
    expect(s.progress.completed).toEqual([]);
    expect(run({ type: "reset", confirmed: true }).status).toBe("ok");
    expect(s.progress.hints).toEqual({});
  });
  it("playtest default/commercial OFF, explicit authorized isolation only", () => {
    expect(playtestEnabled({ NODE_ENV: "test" })).toBe(false);
    const on = {
      NODE_ENV: "test" as const,
      BD_PLAYTEST_MODE: "on",
      BD_PLAYTEST_SECRET: secret,
    };
    expect(
      playtestEnabled({
        ...on,
        NODE_ENV: "production",
        BD_RUNTIME_ENV: "production",
      }),
    ).toBe(false);
    expect(
      playtestEnabled({
        ...on,
        NODE_ENV: "production",
        BD_RUNTIME_ENV: "development",
      }),
    ).toBe(false);
    expect(
      playtestEnabled({ ...on, BD_RUNTIME_ENV: "authorized-playtest" }),
    ).toBe(false);
    expect(
      playtestEnabled({
        ...on,
        BD_RUNTIME_ENV: "authorized-playtest",
        BD_PLAYTEST_AUTHORIZED: "1",
      }),
    ).toBe(true);
    expect(
      playtestEnabled({
        ...on,
        BD_RUNTIME_ENV: "isolated-test",
        DATABASE_URL: "postgresql://local:local@127.0.0.1:55432/bd_web04_test",
      }),
    ).toBe(true);
    expect(
      playtestEnabled({
        ...on,
        BD_RUNTIME_ENV: "isolated-test",
        DATABASE_URL: "postgresql://local:local@other.example:5432/customer",
      }),
    ).toBe(false);
  });
  it("projection captures accepted/rejected without answer or command payload", () => {
    const a = new ProgressAuthority(new MemoryProgressRepository(), secret, {
      correct,
      hint,
    });
    let s = a.recover("observe", e).snapshot!;
    for (const value of ["sensitive-player-response", "1.40"]) {
      const input: Mutation = {
        epoch: s.epoch,
        revision: s.revision,
        key: randomUUID(),
        command: { type: "checkpoint", id: "01", answer: value },
      };
      const result = a.execute("observe", e, input),
        events = observeMutation(e, input, result);
      expect(events[0]).toEqual({
        type: "CHECKPOINT_ATTEMPTED",
        checkpointId: "01",
        accepted: value === "1.40",
      });
      expect(JSON.stringify(events)).not.toContain(value);
      s = result.snapshot!;
    }
  });
  it("generic/editorial feedback and accessible optional guidance source", () => {
    const source = readFileSync(
      "src/features/beyond-discovery/Experience.tsx",
      "utf8",
    );
    expect(source).toContain("A resposta ainda não corresponde à conferência.");
    expect(source).toContain("CONFERÊNCIA VALIDADA");
    expect(source).not.toMatch(
      /Quase!|muito alto|muito baixo|primeira parte|CONFETTI|100 XP/,
    );
    expect(source).toContain('aria-live="polite"');
    expect(source).toContain("li:last-child");
    const dialog = readFileSync(
      "src/features/beyond-discovery/HintConfirmation.tsx",
      "utf8",
    );
    expect(dialog).toContain("showModal");
    expect(dialog).toContain("onCancel");
    expect(
      readFileSync("src/features/beyond-discovery/styles/guidance.css", "utf8"),
    ).toContain("prefers-reduced-motion");
  });
  it("five marked fixture reports, timing, hints, abandonment and human nondecisions", () => {
    const input = JSON.parse(
      readFileSync("docs/bd-web-08/evidence/fictional-sessions.json", "utf8"),
    );
    expect(input.classification).toBe("FICTIONAL TEST FIXTURES");
    const r = reportPlaytests(input.sessions as ReportSession[]);
    expect(r.sessions).toMatchObject({ total: 5, completed: 4, abandoned: 1 });
    expect(r.duration.median).toBe(135);
    expect(r.duration.average).toBe(133.75);
    expect(r.duration.distribution).toEqual({
      under90: 1,
      "90toUnder120": 0,
      "120to150": 2,
      over150to180: 0,
      over180: 1,
    });
    expect(r.checkpoints["02"].completed).toBe(4);
    expect(r.checkpoints["02"].humanGates.NOT_TESTED).toBe(5);
    expect(r.assistance.DIRECT_ASSISTANCE).toBe(1);
    expect(r.rows.every((x) => x.activeInteractionMinutes === null)).toBe(true);
    expect(r.PHYSICAL_OVERLAY_VALIDATED).toBe("HUMAN DECISION");
    expect(JSON.stringify(r)).not.toMatch(
      /password|tokenHash|answer|notes|converg|H-3/i,
    );
  });
});
const input = process.env.BD_TEST_DATABASE_URL;
const u = new URL(input ?? "postgresql://unused:unused@127.0.0.1:1/unused");
if (input && (u.hostname !== "127.0.0.1" || u.pathname !== "/bd_web04_test"))
  throw Error("Isolated DB required");
const db = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: u.href,
    options: "-c timezone=UTC",
    max: 2,
  }),
  log: [],
});
const ids: string[] = [];
afterAll(async () => {
  if (input)
    await db.bdPlaytestSession.deleteMany({ where: { id: { in: ids } } });
  await db.$disconnect();
});
describe.skipIf(!input)("BD08 durable observation", () => {
  it("separate session, race-safe attempts, dedupe, private review and isolated cleanup", async () => {
    let now = Date.now();
    const service = new PlaytestService(db, secret, () => now),
      binding = randomUUID(),
      epoch = randomUUID();
    const { token, row } = await service.start(
      binding,
      epoch,
      e.id,
      "initial",
      false,
    );
    ids.push(row.id);
    expect(await service.status(token, "other")).toBeNull();
    expect(
      (
        await db.bdPlaytestReview.findUniqueOrThrow({
          where: { sessionId: row.id },
        })
      ).cp02PhysicalOverlay,
    ).toBe("NOT_TESTED");
    await expect(
      service.start(binding, epoch, e.id, "initial", false),
    ).rejects.toThrow();
    await Promise.all(
      Array.from({ length: 3 }, (_, i) =>
        service.record(token, binding, epoch, "attempt" + i, [
          { type: "CHECKPOINT_ATTEMPTED", checkpointId: "01", accepted: false },
        ]),
      ),
    );
    await service.record(token, binding, epoch, "attempt0", [
      { type: "CHECKPOINT_ATTEMPTED", checkpointId: "01", accepted: false },
    ]);
    expect(
      (
        await db.bdPlaytestEvent.findMany({
          where: { sessionId: row.id, type: "CHECKPOINT_ATTEMPTED" },
          orderBy: { attemptNumber: "asc" },
        })
      ).map((r) => r.attemptNumber),
    ).toEqual([1, 2, 3]);
    expect(
      await service.record(token, binding, randomUUID(), "wrong-epoch", [
        { type: "CHECKPOINT_COMPLETED", checkpointId: "01" },
      ]),
    ).toBe(false);
    now += 130 * 60000;
    await service.record(token, binding, epoch, "complete", [
      { type: "PLAYTEST_COMPLETED" },
    ]);
    await service.finish(token, binding, {
      moderatorIntervention: "LIGHT_CLARIFICATION",
      notes: "Fictitious moderator note",
    });
    const review = await db.bdPlaytestReview.findUniqueOrThrow({
      where: { sessionId: row.id },
    });
    expect(review.cp01PlayerBlind).toBe("NOT_TESTED");
    expect(review.reviewedAt).toBeInstanceOf(Date);
    await expect(
      humanReview(db, row.id, { cp02PhysicalOverlay: "PASS" }, false),
    ).rejects.toThrow();
    // Exercise explicit human-review plumbing only on a fictional test row, then restore NOT_TESTED.
    await db.bdPlaytestSession.update({
      where: { id: row.id },
      data: { source: "FIXTURE" },
    });
    await humanReview(
      db,
      row.id,
      {
        cp02PhysicalOverlay: "PASS_WITH_OBSERVATION",
        checklist: { D26_TRANSPARENCY: "NO" },
      },
      true,
    );
    expect(
      (
        await db.bdPlaytestReview.findUniqueOrThrow({
          where: { sessionId: row.id },
        })
      ).cp02PhysicalOverlay,
    ).toBe("PASS_WITH_OBSERVATION");
    await humanReview(db, row.id, { cp02PhysicalOverlay: "NOT_TESTED" }, true);
    await db.$transaction(
      async (tx) => {
        const counts = await Promise.all([
          tx.bdAccount.count(),
          tx.bdExpeditionLicense.count(),
          tx.bdProgressReceipt.count(),
        ]);
        await tx.bdPlaytestSession.delete({ where: { id: row.id } });
        expect(
          await tx.bdPlaytestEvent.count({ where: { sessionId: row.id } }),
        ).toBe(0);
        expect(
          await tx.bdPlaytestReview.count({ where: { sessionId: row.id } }),
        ).toBe(0);
        expect(
          await Promise.all([
            tx.bdAccount.count(),
            tx.bdExpeditionLicense.count(),
            tx.bdProgressReceipt.count(),
          ]),
        ).toEqual(counts);
      },
      { isolationLevel: "RepeatableRead" },
    );
  });
});

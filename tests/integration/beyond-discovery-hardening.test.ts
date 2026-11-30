import { describe, it, expect, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { randomUUID } from "node:crypto";
import {
  ProgressAuthority,
  MemoryProgressRepository,
  configuredSecret,
  type AuditEvent,
} from "@/features/beyond-discovery/authority.server";
import { verifyChain } from "@/features/beyond-discovery/receipts.server";
import {
  correct,
  hint,
  cp03Policy,
} from "@/features/beyond-discovery/answer-policy.server";
import { expeditions } from "@/features/beyond-discovery/registry";
import { deriveProgress } from "@/features/beyond-discovery/machine";
import type {
  Command,
  Mutation,
} from "@/features/beyond-discovery/authority-model";
const e = expeditions[0],
  secret = "isolated-test-secret-not-for-production-123";
function setup() {
  let now = 1000000;
  const repo = new MemoryProgressRepository(() => now),
    logs: { event: AuditEvent; fields: unknown }[] = [];
  const a = new ProgressAuthority(
    repo,
    secret,
    { correct, hint },
    () => now,
    (event, fields) => logs.push({ event, fields }),
  );
  const state = () => a.recover("session", e).snapshot!;
  const request = (command: Command): Mutation => ({
    epoch: state().epoch,
    revision: state().revision,
    key: randomUUID(),
    command,
  });
  const run = (command: Command) => a.execute("session", e, request(command));
  const checkpoint = (id: string, answer: string) =>
    run({ type: "checkpoint", id, answer });
  const milestone = (id: string) => run({ type: "milestone", id });
  const cp2 = () => {
    checkpoint("01", "1.4");
    milestone("envelope-ii-read");
    checkpoint("02", "h3");
  };
  return {
    a,
    repo,
    state,
    request,
    run,
    checkpoint,
    milestone,
    cp2,
    logs,
    advance: () => {
      now += 60001;
    },
  };
}
describe("BD-WEB-03 authority", () => {
  it.each([
    "1,4",
    "1.4",
    "1,40",
    "1.40",
    "1,35",
    "1.45",
    "1.4 m",
    "1,40 metro",
    " 1.40 metros ",
  ])("CP01 %s", (v) => expect(setup().checkpoint("01", v).status).toBe("ok"));
  it.each([
    "1e0",
    "0x1",
    "NaN",
    "1.4 1.5",
    "1,4,0",
    "1.349999",
    "1.450001",
    "1.4cm",
  ])("rejects %s", (v) =>
    expect(setup().checkpoint("01", v).status).toBe("incorrect"),
  );
  it.each(["H-3", "H3", "h-3", "h3", " H - 3 "])("CP02 %s", (v) => {
    const s = setup();
    s.checkpoint("01", "1.4");
    s.milestone("envelope-ii-read");
    expect(s.checkpoint("02", v).status).toBe("ok");
  });
  it.each(cp03Policy.approvedPhrases)("versioned CP03 %s", (v) =>
    expect(correct("03", v)).toBe(true),
  );
  it.each([
    ...cp03Policy.rejectedAmbiguousPhrases,
    "nao ha convergencia",
    "convergencia ou divergencia",
  ])("rejects ambiguous CP03 %s", (v) => expect(correct("03", v)).toBe(false));
  it("rejects future transitions and payloads", () => {
    const s = setup();
    expect(s.checkpoint("02", "H3").status).toBe("locked");
    expect(s.checkpoint("03", "convergência").status).toBe("locked");
    expect(s.milestone("d39-read").status).toBe("locked");
    expect(s.milestone("d40-read").status).toBe("locked");
    expect(
      s.run({ type: "hint", id: "01", level: 3, confirmed: true }).status,
    ).toBe("locked");
    expect(s.run({ type: "reset", confirmed: false }).status).toBe("invalid");
    for (const c of [
      { type: "checkpoint", id: "01", answer: 42 },
      { type: "checkpoint", id: "01", answer: "x".repeat(201) },
      { type: "completion" },
      { type: "milestone", id: "d40-read", extra: true },
    ])
      expect(s.run(c as Command).status).toBe("invalid");
    expect(s.state().receipts).toHaveLength(0);
  });
  it("derives the canonical chain, D39 before D40, and completion once", () => {
    const s = setup();
    s.cp2();
    expect(s.state().progress.milestones).not.toContain("d39-read");
    expect(s.checkpoint("03", "convergência").status).toBe("ok");
    expect(s.state().completed).toBe(false);
    expect(s.milestone("d40-read").status).toBe("locked");
    s.milestone("d39-read");
    s.milestone("d40-read");
    s.milestone("d40-read");
    expect(s.state().completed).toBe(true);
    expect(
      s.state().receipts.filter((r) => r.event.type === "EXPEDITION_COMPLETED"),
    ).toHaveLength(1);
    expect(
      s
        .state()
        .receipts.filter((r) => r.event.type === "CHECKPOINT_ACCEPTED")
        .map((r) => r.event),
    ).toEqual(
      ["01", "02", "03"].map((id) => ({
        type: "CHECKPOINT_ACCEPTED",
        id,
        answerPolicyVersion: 1,
      })),
    );
    expect(
      verifyChain(
        secret,
        s.state().receipts,
        s.state().sessionId,
        e.id,
        s.state().epoch,
      ),
    ).toBe(true);
    expect(
      s.run({ type: "hint", id: "01", level: 1, confirmed: false }).status,
    ).toBe("ok");
  });
  it("same key retries and simultaneous calls advance once", async () => {
    const s = setup(),
      req = s.request({ type: "checkpoint", id: "01", answer: "1.4" });
    const results = await Promise.all([
      Promise.resolve().then(() => s.a.execute("session", e, req)),
      Promise.resolve().then(() => s.a.execute("session", e, req)),
    ]);
    expect(results.map((r) => r.status)).toEqual(["ok", "ok"]);
    expect(s.state().receipts).toHaveLength(1);
    expect(
      s.a.execute("session", e, {
        ...req,
        command: { type: "checkpoint", id: "01", answer: "0" },
      }).status,
    ).toBe("invalid");
    expect(s.checkpoint("01", "1.4").status).toBe("ok");
    expect(s.state().receipts).toHaveLength(1);
  });
  it("duplicate milestone and hints are idempotent; hints never approve checkpoint", () => {
    const s = setup();
    for (let level = 1; level <= 3; level++) {
      if (level === 3)
        expect(
          s.run({ type: "hint", id: "01", level, confirmed: false }).status,
        ).toBe("locked");
      const req = s.request({ type: "hint", id: "01", level, confirmed: true });
      expect(s.a.execute("session", e, req).status).toBe("ok");
      expect(s.a.execute("session", e, req).status).toBe("ok");
    }
    expect(s.state().progress.completed).toEqual([]);
    expect(s.state().progress.hints["01"]).toHaveLength(3);
    s.checkpoint("01", "1.4");
    const req = s.request({ type: "milestone", id: "envelope-ii-read" });
    s.a.execute("session", e, req);
    s.a.execute("session", e, req);
    expect(s.state().progress.milestones).toEqual(["envelope-ii-read"]);
  });
  it.each(["checkpoint", "hint"] as const)(
    "reset wins over delayed %s, rejects old epoch replay",
    (type) => {
      const s = setup(),
        pending = s.request(
          type === "checkpoint"
            ? { type, id: "01", answer: "1.4" }
            : { type, id: "01", level: 1, confirmed: false },
        );
      const reset = s.run({ type: "reset", confirmed: true });
      expect(s.a.execute("session", e, pending).status).toBe("stale");
      expect(s.state().epoch).toBe(reset.snapshot!.epoch);
      expect(s.state().progress.completed).toEqual([]);
      expect(s.state().progress.hints).toEqual({});
    },
  );
  it("reset after accepted request invalidates its chain", () => {
    const s = setup();
    s.checkpoint("01", "1.4");
    const old = s.state();
    s.run({ type: "reset", confirmed: true });
    expect(
      verifyChain(secret, old.receipts, old.sessionId, e.id, s.state().epoch),
    ).toBe(false);
    expect(s.state().revision).toBeGreaterThan(old.revision);
    expect(s.state().receipts[0].event.type).toBe("EXPEDITION_RESET");
  });
  it("stale concurrent commands reconcile without branching", () => {
    const s = setup(),
      a = s.request({ type: "hint", id: "01", level: 1, confirmed: false }),
      b = s.request({ type: "checkpoint", id: "01", answer: "1.4" });
    s.a.execute("session", e, a);
    expect(s.a.execute("session", e, b).status).toBe("stale");
    expect(s.checkpoint("01", "1.4").status).toBe("ok");
  });
  it("lost response and missing/corrupt/incomplete/forged cache recover from authority", () => {
    const s = setup(),
      req = s.request({ type: "checkpoint", id: "01", answer: "1.4" });
    s.a.execute("session", e, req);
    for (const cache of [
      undefined,
      "{",
      JSON.stringify({ version: 2, completed: ["01", "02", "03"] }),
      JSON.stringify({ version: 3, receipts: [] }),
      JSON.stringify({ version: 3, receipts: [{ signature: "forged" }] }),
    ]) {
      const r = s.a.recover("session", e, cache);
      expect(r.snapshot!.progress.completed).toEqual(["01"]);
    }
    expect(s.a.execute("session", e, req).snapshot!.receipts).toHaveLength(1);
  });
  it("never promotes v2 achievements into new session", () => {
    const s = setup();
    const r = s.a.recover(
      "session",
      e,
      JSON.stringify({
        version: 2,
        completed: ["01", "02", "03"],
        milestones: ["d39-read", "d40-read"],
      }),
    );
    expect(r.snapshot!.progress.completed).toEqual([]);
    expect(r.message).toContain("sem validação");
  });
  it("authenticates all receipt fields and rejects truncation against server head", () => {
    const s = setup();
    s.cp2();
    const original = s.state();
    for (const mutate of [
      (r: typeof original.receipts) => {
        r[0].signature = "0".repeat(64);
      },
      (r: typeof original.receipts) => {
        r[0].epoch = "old";
      },
      (r: typeof original.receipts) => {
        r[0].event = { type: "EXPEDITION_COMPLETED" };
      },
      (r: typeof original.receipts) => {
        r.reverse();
      },
      (r: typeof original.receipts) => {
        r.splice(0, 1);
      },
    ]) {
      const r = structuredClone(original.receipts);
      mutate(r);
      expect(
        verifyChain(secret, r, original.sessionId, e.id, original.epoch),
      ).toBe(false);
    }
    const r = s.a.recover(
      "session",
      e,
      JSON.stringify({
        version: 3,
        epoch: original.epoch,
        receipts: original.receipts.slice(0, 1),
      }),
    );
    expect(r.snapshot!.receipts).toHaveLength(original.receipts.length);
    expect(r.message).not.toBe("");
  });
  it("invalid authoritative chain fails closed", () => {
    const s = setup();
    s.checkpoint("01", "1.4");
    s.repo.get("session")!.receipts[0].signature = "0".repeat(64);
    expect(() => s.state()).toThrow("Invalid authority");
  });
  it("rate limit uses controlled time and survives reset", () => {
    const s = setup();
    for (let i = 0; i < 8; i++)
      expect(s.checkpoint("01", "0").status).toBe("incorrect");
    expect(s.checkpoint("01", "1.4").status).toBe("rate_limited");
    s.run({ type: "reset", confirmed: true });
    expect(s.checkpoint("01", "1.4").status).toBe("rate_limited");
    s.advance();
    expect(s.checkpoint("01", "1.4").status).toBe("ok");
  });
  it("separates future expedition and preserves anonymous account association slot", () => {
    const s = setup(),
      other = { ...e, id: "BD-102" };
    const o = s.a.recover("other", other).snapshot!;
    s.a.execute("other", other, {
      epoch: o.epoch,
      revision: o.revision,
      key: randomUUID(),
      command: { type: "checkpoint", id: "01", answer: "1.4" },
    });
    s.run({ type: "reset", confirmed: true });
    expect(s.a.recover("other", other).snapshot!.progress.completed).toEqual([
      "01",
    ]);
    expect(() => s.a.recover("other", e)).toThrow("Session mismatch");
  });
  it("logs no answer, signature, cookie, or secret", () => {
    const s = setup();
    s.checkpoint("01", "1.40 metros");
    s.run({ type: "reset", confirmed: true });
    const logs = JSON.stringify(s.logs);
    expect(logs).toContain("checkpoint_accepted");
    expect(logs).not.toMatch(/1.40|metros|signature|secret|session/);
  });
  it("production missing/short secret fails closed; test secret is explicit", () => {
    expect(() => configuredSecret({ NODE_ENV: "production" })).toThrow();
    expect(() =>
      configuredSecret({ NODE_ENV: "production", BD_PROGRESS_SECRET: "short" }),
    ).toThrow();
    expect(configuredSecret({ NODE_ENV: "test" }, secret)).toBe(secret);
  });
  it("derivation rejects premature completion, repeated reset, and wrong answer policy", () => {
    for (const events of [
      [{ type: "EXPEDITION_COMPLETED" }],
      [{ type: "EXPEDITION_RESET" }, { type: "EXPEDITION_RESET" }],
      [{ type: "CHECKPOINT_ACCEPTED", id: "01", answerPolicyVersion: 999 }],
    ]) {
      expect(() =>
        deriveProgress(e, events as Parameters<typeof deriveProgress>[1], hint),
      ).toThrow();
    }
  });
});

it("retains explicitly approved historical answer policy versions", () => {
  const updated = {
    ...e,
    checkpoints: e.checkpoints.map((c) => ({
      ...c,
      answerPolicyVersion: 2,
      acceptedAnswerPolicyVersions: [1, 2],
    })),
  };
  const p = deriveProgress(
    updated,
    [{ type: "CHECKPOINT_ACCEPTED", id: "01", answerPolicyVersion: 1 }],
    hint,
  );
  expect(p.progress.completed).toEqual(["01"]);
});

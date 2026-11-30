import "server-only";
import { randomUUID, randomBytes } from "node:crypto";
import type { Expedition } from "./model";
import type {
  AuthoritativeSnapshot,
  AuthorityResult,
  Mutation,
  ProgressReceipt,
  ProgressEvent,
  Command,
} from "./authority-model";
import {
  deriveProgress,
  canAttemptCheckpoint,
  canConfirmMilestone,
} from "./machine";
import { permits } from "./progress";
import { issueReceipt, verifyChain, digest } from "./receipts.server";
export type AuditEvent =
  | "checkpoint_attempt"
  | "checkpoint_accepted"
  | "checkpoint_rejected"
  | "rate_limited"
  | "milestone_confirmed"
  | "receipt_invalid"
  | "progress_recovered"
  | "reset"
  | "hint_revealed";
export type Audit = (
  event: AuditEvent,
  fields: { expeditionId: string; revision: number },
) => void;
export type SessionRecord = {
  id: string;
  expeditionId: string;
  epoch: string;
  revision: number;
  receipts: ProgressReceipt[];
  touched: number;
  attempts: number[];
  operations: Map<
    string,
    {
      digest: string;
      status: AuthorityResult["status"];
      revision?: number;
      createdAt?: number;
    }
  >;
  accountId?: string;
};
export interface ReceiptStore {
  receipts: ProgressReceipt[];
}
export interface ProgressRepository {
  get(key: string): SessionRecord | undefined;
  put(key: string, value: SessionRecord): void;
}
export interface SessionResolver {
  resolve(expeditionId: string): Promise<string>;
}
export class MemoryProgressRepository implements ProgressRepository {
  private records = new Map<string, SessionRecord>();
  constructor(
    private now = Date.now,
    private max = 1000,
  ) {}
  get(key: string) {
    const v = this.records.get(key);
    if (v && this.now() - v.touched > 30 * 86400000) {
      this.records.delete(key);
      return undefined;
    }
    return v;
  }
  put(key: string, v: SessionRecord) {
    if (!this.records.has(key) && this.records.size >= this.max)
      throw new Error("Session capacity reached");
    this.records.set(key, v);
  }
}
export function configuredSecret(
  env: NodeJS.ProcessEnv,
  developmentSecret?: string,
) {
  const secret = env.BD_PROGRESS_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (env.NODE_ENV === "production") throw new Error("Signing unavailable");
  if (secret) throw new Error("Signing unavailable");
  if (!developmentSecret || developmentSecret.length < 32)
    throw new Error("Signing unavailable");
  return developmentSecret;
}
export type Policies = {
  correct: (id: string, answer: string) => boolean;
  hint: (id: string, level: number) => string;
};
const messages: Record<AuthorityResult["status"], string> = {
  ok: "Progresso atualizado.",
  incorrect:
    "Os registros ainda não se alinham. Confira os materiais e tente novamente.",
  locked: "Continue a investigação física para acessar esta verificação.",
  invalid:
    "Não foi possível reconhecer o registro. Atualize a página e tente novamente.",
  stale: "Seu progresso foi atualizado. Confira esta tela e tente novamente.",
  rate_limited: "Aguarde um minuto antes de tentar novamente.",
  unavailable:
    "Não foi possível validar agora. Sua resposta foi mantida nesta tela; tente novamente quando a conexão voltar.",
};
export class ProgressAuthority {
  constructor(
    private repo: ProgressRepository,
    private secret: string,
    private policies: Policies,
    private now = Date.now,
    private audit: Audit = () => {},
  ) {
    if (secret.length < 32) throw new Error("Signing unavailable");
  }
  private session(key: string, e: Expedition) {
    const stored = this.repo.get(key);
    if (stored) {
      if (stored.expeditionId !== e.id) throw new Error("Session mismatch");
      stored.touched = this.now();
      return stored;
    }
    const v: SessionRecord = {
      id: randomUUID(),
      expeditionId: e.id,
      epoch: randomUUID(),
      revision: 0,
      receipts: [],
      touched: this.now(),
      attempts: [],
      operations: new Map(),
    };
    this.repo.put(key, v);
    return v;
  }
  private snapshot(s: SessionRecord, e: Expedition): AuthoritativeSnapshot {
    if (!verifyChain(this.secret, s.receipts, s.id, e.id, s.epoch)) {
      this.audit("receipt_invalid", {
        expeditionId: e.id,
        revision: s.revision,
      });
      throw new Error("Invalid authority");
    }
    const derived = deriveProgress(
      e,
      s.receipts.map((r) => r.event),
      this.policies.hint,
    );
    return {
      sessionId: s.id,
      epoch: s.epoch,
      revision: s.revision,
      receipts: structuredClone(s.receipts),
      ...derived,
    };
  }
  recover(key: string, e: Expedition, cache?: string): AuthorityResult {
    const s = this.session(key, e),
      snapshot = this.snapshot(s, e);
    if (cache) {
      let valid = false;
      try {
        const c = JSON.parse(cache);
        valid =
          c.version === 3 &&
          c.epoch === s.epoch &&
          JSON.stringify(c.receipts) === JSON.stringify(s.receipts) &&
          verifyChain(this.secret, c.receipts, s.id, e.id, s.epoch);
      } catch {}
      if (!valid) {
        this.audit("progress_recovered", {
          expeditionId: e.id,
          revision: s.revision,
        });
        return {
          status: "ok",
          snapshot,
          message:
            "Seu progresso foi recuperado. Registros locais sem validação não concedem descobertas.",
        };
      }
    }
    return { status: "ok", snapshot, message: "" };
  }
  execute(key: string, e: Expedition, input: Mutation): AuthorityResult {
    const s = this.session(key, e);
    const respond = (status: AuthorityResult["status"]): AuthorityResult => ({
      status,
      snapshot: this.snapshot(s, e),
      message: messages[status],
    });
    if (
      !input ||
      typeof input.epoch !== "string" ||
      !Number.isInteger(input.revision) ||
      typeof input.key !== "string" ||
      !/^[a-zA-Z0-9-]{16,80}$/.test(input.key) ||
      !validCommand(input.command)
    )
      return respond("invalid");
    if (input.epoch !== s.epoch) return respond("stale");
    const signature = digest(JSON.stringify(input.command)),
      old = s.operations.get(input.key);
    if (old) return respond(old.digest === signature ? old.status : "invalid");
    const c = input.command,
      p = this.snapshot(s, e).progress;
    const already =
      c.type === "checkpoint"
        ? p.completed.includes(c.id)
        : c.type === "milestone"
          ? p.milestones.includes(c.id)
          : c.type === "hint"
            ? (p.hints[c.id]?.length ?? 0) >= c.level
            : false;
    if (already) return respond("ok");
    if (
      c.type !== "reset" &&
      c.type !== "hint" &&
      this.snapshot(s, e).completed
    )
      return respond("locked");
    if (c.type !== "reset" && input.revision !== s.revision)
      return respond("stale");
    const log = (event: AuditEvent) =>
      this.audit(event, { expeditionId: e.id, revision: s.revision });
    const record = (status: AuthorityResult["status"]) => {
      s.operations.set(input.key, {
        digest: signature,
        status,
        revision: s.revision,
        createdAt: this.now(),
      });
      if (s.operations.size > 128)
        s.operations.delete(s.operations.keys().next().value!);
      return respond(status);
    };
    const append = (event: ProgressEvent) => {
      s.receipts.push(
        issueReceipt(
          this.secret,
          s.id,
          e.id,
          s.epoch,
          event,
          s.receipts.at(-1),
          this.now(),
        ),
      );
      s.revision++;
    };
    if (c.type === "reset") {
      if (!c.confirmed) return respond("invalid");
      s.epoch = randomUUID();
      s.receipts = [];
      s.operations.clear();
      // Attempt budget survives reset to prevent cooldown bypass.
      append({ type: "EXPEDITION_RESET" });
      log("reset");
      return record("ok");
    }
    if (c.type === "checkpoint") {
      if (!canAttemptCheckpoint(e, p, c.id)) return record("locked");
      log("checkpoint_attempt");
      s.attempts = s.attempts.filter((t) => this.now() - t < 60000);
      if (s.attempts.length >= 8) {
        log("rate_limited");
        return respond("rate_limited");
      }
      s.attempts.push(this.now());
      if (!this.policies.correct(c.id, c.answer)) {
        log("checkpoint_rejected");
        return record("incorrect");
      }
      append({
        type: "CHECKPOINT_ACCEPTED",
        id: c.id,
        answerPolicyVersion: e.checkpoints.find((x) => x.id === c.id)!
          .answerPolicyVersion,
      });
      log("checkpoint_accepted");
    } else if (c.type === "milestone") {
      if (!canConfirmMilestone(e, p, c.id)) return record("locked");
      append({ type: "MILESTONE_CONFIRMED", id: c.id });
      log("milestone_confirmed");
      const nowProgress = this.snapshot(s, e).progress;
      if (permits(e.completion, nowProgress))
        append({ type: "EXPEDITION_COMPLETED" });
    } else {
      if (
        !canAttemptCheckpoint(e, p, c.id) ||
        c.level !== (p.hints[c.id]?.length ?? 0) + 1 ||
        (c.level === 3 && !c.confirmed)
      )
        return record("locked");
      append({ type: "HINT_REVEALED", id: c.id, level: c.level });
      log("hint_revealed");
    }
    return record("ok");
  }
}
function validCommand(c: Command) {
  if (!c || typeof c !== "object") return false;
  if (c.type === "reset")
    return (
      typeof c.confirmed === "boolean" &&
      Object.keys(c).every((k) => ["type", "confirmed"].includes(k))
    );
  if (typeof c.id !== "string" || c.id.length > 80) return false;
  if (c.type === "checkpoint")
    return (
      typeof c.answer === "string" &&
      c.answer.length <= 200 &&
      Object.keys(c).every((k) => ["type", "id", "answer"].includes(k))
    );
  if (c.type === "milestone")
    return Object.keys(c).every((k) => ["type", "id"].includes(k));
  return (
    c.type === "hint" &&
    Number.isInteger(c.level) &&
    c.level >= 1 &&
    c.level <= 3 &&
    typeof c.confirmed === "boolean" &&
    Object.keys(c).every((k) =>
      ["type", "id", "level", "confirmed"].includes(k),
    )
  );
}
type Runtime = { repo: MemoryProgressRepository; secret: string };
const runtimeGlobal = globalThis as typeof globalThis & {
  __bdAuthorityRuntime?: Runtime;
};
export function localRuntime() {
  return (runtimeGlobal.__bdAuthorityRuntime ??= {
    repo: new MemoryProgressRepository(),
    secret: randomBytes(32).toString("hex"),
  });
}

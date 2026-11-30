"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Expedition } from "./model";
import {
  emptyProgress,
  parseProgress,
  storageKey,
  type Progress,
} from "./progress";
import { recoverProgress, mutateProgress } from "./actions";
import type {
  AuthoritativeSnapshot,
  Command,
  AuthorityResult,
} from "./authority-model";
export const experienceKey = (id: string) =>
  "beyond-discovery:experience:v3:" + id;
type LocalExperience = {
  version: 3;
  epoch: string;
  receipts: AuthoritativeSnapshot["receipts"];
  started: string[];
  revealed: string[];
};
export function useAuthority(e: Expedition) {
  const [p, setP] = useState(() => emptyProgress(e.id)),
    [ready, setReady] = useState(false),
    [authorityKey, setAuthorityKey] = useState(""),
    [notice, setNotice] = useState("");
  const current = useRef<AuthoritativeSnapshot | null>(null),
    local = useRef({ started: [] as string[], revealed: [] as string[] });
  const channel = useRef<BroadcastChannel | null>(null),
    alive = useRef(true),
    recovering = useRef(false),
    queued = useRef(false),
    localEpoch = useRef<string | null>(null);
  const cache = useCallback(() => {
    try {
      return (
        localStorage.getItem(experienceKey(e.id)) ??
        localStorage.getItem(storageKey(e.id))
      );
    } catch {
      return null;
    }
  }, [e.id]);
  const install = useCallback(
    (s: AuthoritativeSnapshot, persist = true) => {
      if (s.progress.expeditionId !== e.id || !alive.current) return;
      const old = current.current;
      if (old?.sessionId === s.sessionId && old.revision > s.revision) return;
      if (old && (old.epoch !== s.epoch || old.sessionId !== s.sessionId))
        local.current = { started: [], revealed: [] };
      if (localEpoch.current && localEpoch.current !== s.epoch)
        local.current = { started: [], revealed: [] };
      localEpoch.current = s.epoch;
      current.current = s;
      const merged = parseProgress(
        JSON.stringify({
          ...s.progress,
          started: [
            ...new Set([...s.progress.started, ...local.current.started]),
          ],
          revealed: local.current.revealed,
        }),
        e,
      );
      setP(merged);
      setReady(true);
      setAuthorityKey(s.epoch + ":" + s.revision);
      if (!persist) return;
      try {
        const value: LocalExperience = {
          version: 3,
          epoch: s.epoch,
          receipts: s.receipts,
          started: merged.started,
          revealed: merged.revealed,
        };
        localStorage.setItem(experienceKey(e.id), JSON.stringify(value));
      } catch {
        setNotice(
          "O navegador não permitiu salvar o cache. O progresso validado permanece nesta sessão.",
        );
      }
    },
    [e],
  );
  const refresh = useCallback(
    async function recover() {
      if (recovering.current) {
        queued.current = true;
        return;
      }
      recovering.current = true;
      try {
        const r = await recoverProgress(e.id, cache());
        if (!alive.current) return;
        if (r.snapshot) {
          install(r.snapshot, false);
          if (r.message) setNotice(r.message);
        } else setNotice(r.message);
      } catch {
        if (alive.current)
          setNotice(
            "Não foi possível conectar. Mantenha esta tela aberta e tente novamente.",
          );
      } finally {
        recovering.current = false;
        if (queued.current && alive.current) {
          queued.current = false;
          void recover();
        }
      }
    },
    [cache, e.id, install],
  );
  // Cookie renewal can resend an equivalent Expedition object in an RSC response.
  // Keep event handlers current without treating that new object identity as a new session.
  const latestRefresh = useRef(refresh);
  useEffect(() => {
    latestRefresh.current = refresh;
  }, [refresh]);
  useEffect(() => {
    alive.current = true;
    // v2 achievements are never migrated. Only presentation preferences survive, gated by server progress.
    try {
      const x = JSON.parse(cache() ?? "null");
      localEpoch.current = typeof x?.epoch === "string" ? x.epoch : null;
      if (x)
        local.current = {
          started: Array.isArray(x.started)
            ? x.started.filter((v: unknown) => typeof v === "string")
            : [],
          revealed: Array.isArray(x.revealed)
            ? x.revealed.filter((v: unknown) => typeof v === "string")
            : [],
        };
    } catch {}
    queueMicrotask(() => {
      if (alive.current) void latestRefresh.current();
    });
    const onStorage = (event: StorageEvent) => {
      if (event.key === experienceKey(e.id)) void latestRefresh.current();
    };
    const onFocus = () => {
      void latestRefresh.current();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", onFocus);
    window.addEventListener("online", onFocus);
    try {
      channel.current = new BroadcastChannel("bd-authority:" + e.id);
      channel.current.onmessage = onFocus;
    } catch {}
    return () => {
      alive.current = false;
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("online", onFocus);
      channel.current?.close();
    };
  }, [cache, e.id]);
  const save = (next: Progress) => {
    // Explicitly discard local completed/milestones/hints; only the server snapshot controls them.
    local.current = { started: next.started, revealed: next.revealed };
    if (current.current) install(current.current);
  };
  const run = async (command: Command): Promise<AuthorityResult> => {
    const s = current.current;
    if (!s) {
      void refresh();
      return {
        status: "unavailable",
        message:
          "Estamos recuperando seu progresso. Tente novamente em instantes.",
      };
    }
    const request = {
      epoch: s.epoch,
      revision: s.revision,
      key: crypto.randomUUID(),
      command,
    };
    try {
      const r = await mutateProgress(e.id, request);
      if (r.snapshot) install(r.snapshot);
      if (r.status === "ok") {
        if (command.type === "reset") {
          try {
            localStorage.removeItem(storageKey(e.id));
          } catch {}
        }
        channel.current?.postMessage("refresh");
      }
      return r;
    } catch {
      // Authority may already have accepted the action. A refresh/retry reconciles without another advance.
      void refresh();
      return {
        status: "unavailable",
        message:
          "Não foi possível conectar. Sua resposta foi mantida nesta tela; tente novamente quando a conexão voltar.",
      };
    }
  };
  return { p, ready, notice, save, run, refresh, authorityKey };
}

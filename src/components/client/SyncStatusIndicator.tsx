"use client";

import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

type IndicatorState = "online" | "offline" | "syncing" | "pending" | "error";

const labels: Record<IndicatorState, string> = {
  offline: "Offline · cache ativo",
  online: "Sincronizado",
  pending: "Sincronização pendente",
  syncing: "Sincronizando…",
  error: "Sincronização necessária",
};

export function SyncStatusIndicator() {
  const [status, setStatus] = useState<IndicatorState>("online");
  const [lastSync, setLastSync] = useState<string | null>(null);

  useEffect(() => {
    const hydrationTimer = setTimeout(() => {
      setLastSync(globalThis.localStorage?.getItem("nexact:last-sync"));
      if (globalThis.navigator?.onLine === false) setStatus("offline");
    }, 0);
    const online = () => setStatus("pending");
    const offline = () => setStatus("offline");
    const stateChanged = (event: Event) => {
      const detail = (
        event as CustomEvent<{ lastSyncAt?: string; phase: IndicatorState }>
      ).detail;
      setStatus(detail.phase);
      if (detail.lastSyncAt) {
        setLastSync(detail.lastSyncAt);
        globalThis.localStorage?.setItem("nexact:last-sync", detail.lastSyncAt);
      }
    };
    globalThis.addEventListener("online", online);
    globalThis.addEventListener("offline", offline);
    globalThis.addEventListener("nexact:sync-state", stateChanged);
    return () => {
      clearTimeout(hydrationTimer);
      globalThis.removeEventListener("online", online);
      globalThis.removeEventListener("offline", offline);
      globalThis.removeEventListener("nexact:sync-state", stateChanged);
    };
  }, []);

  const variant =
    status === "online"
      ? "success"
      : status === "offline"
        ? "secondary"
        : status === "error"
          ? "danger"
          : "primary";

  return (
    <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <Badge
        className="border-cyan-300/20 bg-cyan-300/10 text-cyan-100"
        variant={variant}
      >
        {labels[status]}
      </Badge>
      <p className="mt-2 text-xs text-slate-400">
        {lastSync
          ? `Última sincronização: ${new Date(lastSync).toLocaleString("pt-BR")}`
          : "Aguardando primeira sincronização"}
      </p>
      {status === "pending" || status === "offline" || status === "error" ? (
        <Button
          className="mt-3 w-full"
          disabled={status === "offline"}
          onClick={() =>
            globalThis.dispatchEvent(new CustomEvent("nexact:sync-request"))
          }
          size="sm"
          type="button"
          variant="secondary"
        >
          Sincronizar agora
        </Button>
      ) : null}
    </div>
  );
}

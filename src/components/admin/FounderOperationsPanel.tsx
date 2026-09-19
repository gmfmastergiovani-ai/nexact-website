"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

type Operations = {
  founder_feedback: Array<{ category: string; context: null | string; created_at: string; founder_ordinal: number; status: string; title: string; visibility: string }>;
  memberships: Array<{ benefit_status: string; fd35_enabled: boolean; ordinal: number; state: string }>;
  recognition: Array<{ badge_issuance_count: number; certificate_issuance_count: number }>;
};

export function FounderOperationsPanel() {
  const [token, setToken] = useState("");
  const [data, setData] = useState<Operations | null>(null);
  const [message, setMessage] = useState("");
  async function load() {
    setMessage("Consultando a fonte autoritativa…");
    const response = await fetch("/api/admin/founders/operations", { headers: { Authorization: `Bearer ${token.replace(/^Bearer\s+/i, "").trim()}` } });
    const payload = (await response.json()) as { data?: Operations; error?: { message?: string }; ok: boolean };
    if (!response.ok || !payload.data) return setMessage(payload.error?.message ?? "Consulta não autorizada.");
    setData(payload.data);setMessage("Estado operacional atualizado.");
  }
  return <Card className="p-5 sm:p-6"><div className="flex flex-col gap-4 lg:flex-row lg:items-end"><div className="flex-1"><Label htmlFor="founder-operations-token">Token administrativo da Platform</Label><Input id="founder-operations-token" onChange={(e) => setToken(e.target.value)} type="password" value={token} /></div><Button disabled={!token.trim()} onClick={() => void load()}>Consultar benefícios e feedback</Button></div><p className="mt-3 text-sm text-content-secondary" role="status">{message}</p>{data ? <div className="mt-6 grid gap-6 lg:grid-cols-2"><div><h3 className="font-black">Memberships e benefícios</h3><div className="mt-3 grid gap-3">{data.memberships.map((item) => <div className="rounded-2xl border border-slate-200 p-4" key={item.ordinal}><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-bold">Founder {String(item.ordinal).padStart(3, "0")}/100</p><Badge variant={item.state === "ACTIVE" ? "success" : "secondary"}>{item.state}</Badge></div><p className="mt-2 text-sm text-content-secondary">Benefícios: {item.benefit_status} · FD35: {item.fd35_enabled ? "ATIVO" : "DESLIGADO"}</p></div>)}</div></div><div><h3 className="font-black">Feedback Founder privado</h3><div className="mt-3 grid gap-3">{data.founder_feedback.length ? data.founder_feedback.map((item) => <div className="rounded-2xl border border-slate-200 p-4" key={`${item.founder_ordinal}-${item.created_at}`}><p className="font-bold">{item.title}</p><p className="mt-1 text-sm text-content-secondary">Founder {String(item.founder_ordinal).padStart(3, "0")}/100 · {item.context ?? "Geral"} · {item.status}</p><p className="mt-2 text-xs font-bold text-content-muted">{item.visibility}</p></div>) : <p className="text-sm text-content-secondary">Nenhum feedback Founder registrado.</p>}</div></div></div> : null}</Card>;
}


"use client";

import Link from "next/link";
import { type FormEvent, useCallback, useEffect, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";

type Dashboard = {
  benefits: {
    benefit_eligible: boolean;
    early_access: { status: string };
    founder_discount: { activation_gate: string; enabled: false; percent: null; status: string };
    historical_recognition: { status: string };
    membership_status: "ACTIVE" | "CLOSED" | "SUSPENDED";
    pilot_gratuity_until_2026_12_31: { status: string };
    priority_feedback: { status: string };
  };
  founder: {
    display_name: null | string;
    founder_since: string;
    generation: string;
    number: string;
    ordinal: number;
    program: string;
    status: "ACTIVE" | "CLOSED" | "SUSPENDED";
  };
  recognition: {
    badge: { path: string; status: string };
    certificate: { status: string; verification_id: null | string };
  };
};

type FeedbackItem = {
  category: string;
  context: null | string;
  created_at: string;
  id: string;
  status: string;
  title: string;
  visibility: "PRIVATE";
};

const statusLabel = { ACTIVE: "Ativo", CLOSED: "Encerrado", SUSPENDED: "Suspenso" };
const date = (value: string) =>
  new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" }).format(new Date(value));

export function FounderDashboard() {
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [view, setView] = useState<"denied" | "loading" | "login" | "ready">("loading");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [badgeReady, setBadgeReady] = useState(false);
  const [certificateId, setCertificateId] = useState<null | string>(null);

  const load = useCallback(async () => {
    const response = await fetch("/api/v1/founders/session", { cache: "no-store" });
    if (response.status === 401) return setView("login");
    if (response.status === 404) return setView("denied");
    if (!response.ok) {
      setMessage("O painel está temporariamente indisponível.");
      return setView("login");
    }
    const value = (await response.json()) as Dashboard;
    setDashboard(value);
    setBadgeReady(value.recognition.badge.status === "ISSUED");
    setCertificateId(value.recognition.certificate.verification_id);
    setView("ready");
    const feedbackResponse = await fetch("/api/v1/founders/feedback", { cache: "no-store" });
    if (feedbackResponse.ok) setFeedback((await feedbackResponse.json()) as FeedbackItem[]);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    setMessage("Autenticando…");
    const response = await fetch("/api/v1/founders/session", {
      body: JSON.stringify({ email, password }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });
    setPassword("");
    if (!response.ok) return setMessage("Credenciais inválidas ou acesso indisponível.");
    setMessage("");
    await load();
  }

  async function signOut() {
    await fetch("/api/v1/founders/session", { method: "DELETE" });
    setDashboard(null);
    setView("login");
  }

  async function issue(kind: "badge" | "certificate") {
    setMessage(kind === "badge" ? "Preparando badge…" : "Preparando certificado…");
    const response = await fetch(`/api/v1/founders/${kind}`, {
      headers: { "Idempotency-Key": crypto.randomUUID() },
      method: "POST",
    });
    if (!response.ok) return setMessage("Não foi possível concluir a emissão.");
    const value = (await response.json()) as { verification_id?: string };
    if (kind === "badge") setBadgeReady(true);
    if (value.verification_id) setCertificateId(value.verification_id);
    setMessage(kind === "badge" ? "Badge disponível." : "Certificado disponível.");
  }

  async function sendFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setMessage("Enviando feedback privado…");
    const response = await fetch("/api/v1/founders/feedback", {
      body: JSON.stringify({
        category: data.get("category"),
        context: data.get("context"),
        description: data.get("description"),
        title: data.get("title"),
      }),
      headers: { "Content-Type": "application/json", "Idempotency-Key": crypto.randomUUID() },
      method: "POST",
    });
    if (!response.ok) return setMessage("Não foi possível enviar o feedback.");
    event.currentTarget.reset();
    setMessage("Feedback recebido e mantido privado.");
    const list = await fetch("/api/v1/founders/feedback", { cache: "no-store" });
    if (list.ok) setFeedback((await list.json()) as FeedbackItem[]);
  }

  if (view === "loading")
    return <p className="py-20 text-center text-content-secondary">Validando sua participação Founder…</p>;

  if (view === "login")
    return (
      <Card className="mx-auto max-w-lg p-7 sm:p-9">
        <Badge variant="primary">Área privada</Badge>
        <h1 className="mt-5 font-display text-3xl font-black text-content-primary">Acesse seu espaço Founder</h1>
        <p className="mt-3 leading-7 text-content-secondary">Use a conta já existente na NEXACT Platform. Suas credenciais não são armazenadas neste site.</p>
        <form className="mt-7 grid gap-4" onSubmit={signIn}>
          <div><Label htmlFor="founder-email">E-mail</Label><Input autoComplete="email" id="founder-email" onChange={(e) => setEmail(e.target.value)} required type="email" value={email} /></div>
          <div><Label htmlFor="founder-password">Senha</Label><Input autoComplete="current-password" id="founder-password" onChange={(e) => setPassword(e.target.value)} required type="password" value={password} /></div>
          <Button size="lg" type="submit">Entrar no espaço Founder</Button>
        </form>
        <p className="mt-4 text-sm text-content-secondary" role="status">{message}</p>
      </Card>
    );

  if (view === "denied")
    return (
      <Card className="mx-auto max-w-2xl p-8 text-center">
        <Badge variant="outline">Conta autenticada</Badge>
        <h1 className="mt-5 font-display text-3xl font-black">Founder Membership não encontrada</h1>
        <p className="mt-4 text-content-secondary">Esta conta não possui uma participação Founding 100 vinculada. Nenhum dado de outra pessoa foi exibido.</p>
        <Button className="mt-6" onClick={signOut} variant="outline">Sair</Button>
      </Card>
    );

  if (!dashboard) return null;
  const founder = dashboard.founder;
  const recognitionAvailable = dashboard.benefits.historical_recognition.status === "AVAILABLE";

  return (
    <div className="grid gap-8">
      <section className="relative overflow-hidden rounded-[2rem] bg-navy-950 p-7 text-white shadow-soft sm:p-10">
        <div aria-hidden className="absolute right-0 top-0 size-72 rounded-full bg-cyan-300/10 blur-3xl" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div><Badge className="border-cyan-300/20 bg-cyan-300/10 text-cyan-100">{founder.generation}</Badge><p className="mt-7 text-sm font-bold uppercase tracking-[0.25em] text-cyan-200">NEXACT Founder</p><h1 className="mt-2 font-display text-5xl font-black tracking-[-0.06em] sm:text-7xl">{founder.number}</h1><p className="mt-5 text-lg text-slate-300">{founder.display_name ?? "Founder"} · Founder Since {date(founder.founder_since)}</p></div>
          <div className="flex items-center gap-3"><Badge variant={founder.status === "ACTIVE" ? "success" : "secondary"}>{statusLabel[founder.status]}</Badge><Button onClick={signOut} variant="outline">Sair</Button></div>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <Card className="p-6 sm:p-8"><Badge variant="primary">Badge digital</Badge><h2 className="mt-4 text-2xl font-black">Sua marca Founding 100</h2><p className="mt-3 leading-7 text-content-secondary">Reconhecimento histórico derivado do registro autoritativo. Disponível mesmo quando benefícios comerciais estiverem inativos.</p>{badgeReady ? <object aria-label={`Badge NEXACT Founder ${founder.number}`} className="mt-6 w-full overflow-hidden rounded-2xl" data="/api/v1/founders/badge" type="image/svg+xml" /> : null}<Button className="mt-6" disabled={!recognitionAvailable} onClick={() => void issue("badge")}>{badgeReady ? "Reemitir badge" : "Obter badge"}</Button></Card>
        <Card className="founder-certificate p-6 sm:p-8"><Badge variant="secondary">Certificado digital</Badge><p className="mt-5 text-xs font-bold uppercase tracking-[0.24em] text-content-muted">NEXACT FOUNDERS · FOUNDING 100</p><h2 className="mt-3 font-display text-3xl font-black">{founder.display_name ?? "Founder reconhecido"}</h2><p className="mt-2 text-xl font-bold text-brand-700">NEXACT FOUNDER · {founder.number}</p><p className="mt-4 text-content-secondary">Participação histórica desde {date(founder.founder_since)}.</p>{certificateId ? <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm"><p className="font-semibold">Verificação pública</p><Link className="mt-2 block break-all text-brand-700 underline" href={`/founders/verify/${certificateId}`}>Validar certificado</Link></div> : null}<div className="mt-6 flex flex-wrap gap-3"><Button disabled={!recognitionAvailable} onClick={() => void issue("certificate")}>{certificateId ? "Reemitir certificado" : "Emitir certificado"}</Button>{certificateId ? <Button onClick={() => window.print()} variant="outline">Imprimir / salvar em PDF</Button> : null}</div></Card>
      </section>

      <section><div className="flex flex-wrap items-end justify-between gap-4"><div><Badge variant="outline">Benefícios</Badge><h2 className="mt-4 font-display text-3xl font-black">Estado atual dos benefícios</h2></div><p className="rounded-full bg-amber-50 px-4 py-2 text-sm font-bold text-amber-800">FD35 não ativado</p></div><div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4"><Benefit title="Reconhecimento histórico" status="Disponível" text="Badge e certificado vinculados à participação histórica." /><Benefit title="Founder Discount" status={dashboard.benefits.founder_discount.status === "COMING_SOON" ? "Em breve" : "Inativo"} text="35% homologado como direção condicional. Nenhum preço ou desconto está ativo." /><Benefit title="Early Access" status={dashboard.benefits.early_access.status === "PLANNED" ? "Planejado" : "Inativo"} text="Acesso condicionado à elegibilidade e à prontidão de cada produto." /><Benefit title="Feedback prioritário" status={dashboard.benefits.priority_feedback.status === "AVAILABLE" ? "Disponível" : "Inativo"} text="Canal privado para contexto, erros e melhorias." /></div><p className="mt-4 text-sm text-content-muted">A gratuidade do piloto até 31/12/2026 permanece como HUMAN_POLICY_INPUT_REQUIRED.</p></section>

      <section className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]"><Card className="p-6 sm:p-8"><Badge variant="primary">Canal Founder</Badge><h2 className="mt-4 text-2xl font-black">Enviar feedback</h2><p className="mt-3 text-content-secondary">O conteúdo é privado por padrão e não será publicado automaticamente.</p><form className="mt-6 grid gap-4" onSubmit={sendFeedback}><div><Label htmlFor="feedback-category">Categoria</Label><select className="min-h-11 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5" defaultValue="general" id="feedback-category" name="category"><option value="general">Feedback geral</option><option value="bug">Erro</option><option value="improvement">Melhoria</option><option value="question">Dúvida</option><option value="praise">Reconhecimento</option></select></div><div><Label htmlFor="feedback-context">Produto ou contexto</Label><Input id="feedback-context" maxLength={120} name="context" placeholder="Ex.: Founder Dashboard, NexactCAD PRO 2D" required /></div><div><Label htmlFor="feedback-title">Título</Label><Input id="feedback-title" maxLength={160} minLength={3} name="title" required /></div><div><Label htmlFor="feedback-description">Descrição</Label><Textarea id="feedback-description" maxLength={10000} minLength={3} name="description" required /></div><Button disabled={founder.status === "CLOSED"} type="submit">Enviar feedback privado</Button></form></Card><Card className="p-6 sm:p-8"><Badge variant="outline">Histórico privado</Badge><h2 className="mt-4 text-2xl font-black">Seus envios</h2><div className="mt-6 grid gap-3">{feedback.length ? feedback.map((item) => <div className="rounded-2xl border border-slate-200 p-4" key={item.id}><div className="flex items-center justify-between gap-3"><p className="font-bold">{item.title}</p><span className="text-xs font-bold text-emerald-700">{item.status}</span></div><p className="mt-2 text-sm text-content-secondary">{item.context ?? "Contexto geral"} · {date(item.created_at)}</p><p className="mt-2 text-xs font-bold text-content-muted">PRIVADO</p></div>) : <p className="text-content-secondary">Nenhum feedback enviado por esta conta.</p>}</div></Card></section>
      <p className="text-sm text-content-secondary" role="status">{message}</p>
    </div>
  );
}

function Benefit({ status, text, title }: { status: string; text: string; title: string }) {
  return <Card className="p-5"><p className="text-sm font-black text-content-primary">{title}</p><Badge className="mt-3" variant={status === "Disponível" ? "success" : "secondary"}>{status}</Badge><p className="mt-3 text-sm leading-6 text-content-secondary">{text}</p></Card>;
}

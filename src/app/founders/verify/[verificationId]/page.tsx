import type { Metadata } from "next";
import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { robots: { follow: false, index: false }, title: "Validar certificado Founder" };

type Verification = { founder_number: string; founder_since: string; generation: string; issued_at: string; program: string; recognition_status: string; valid: true };

export default async function FounderVerificationPage({ params }: { params: Promise<{ verificationId: string }> }) {
  const { verificationId } = await params;
  const base = process.env.PLATFORM_API_BASE_URL ?? "https://platform-api-pilot.up.railway.app";
  const response = await fetch(`${base.replace(/\/+$/, "")}/v1/founders/verify/${encodeURIComponent(verificationId)}`, { cache: "no-store" });
  const verification = response.ok ? ((await response.json()) as Verification) : null;
  return <main className="min-h-[70vh] py-28 sm:py-32"><Container><Card className="mx-auto max-w-2xl p-8 text-center sm:p-12">{verification ? <><Badge variant="success">Certificado verificado</Badge><p className="mt-8 text-xs font-black uppercase tracking-[0.24em] text-content-muted">{verification.program} · {verification.generation}</p><h1 className="mt-4 font-display text-5xl font-black tracking-[-0.06em]">{verification.founder_number}</h1><p className="mt-5 text-content-secondary">Participação histórica desde {new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" }).format(new Date(verification.founder_since))}.</p><p className="mt-3 text-sm text-content-muted">Esta validação confirma o registro histórico sem expor dados pessoais.</p></> : <><Badge variant="danger">Não verificado</Badge><h1 className="mt-6 font-display text-3xl font-black">Certificado não encontrado</h1><p className="mt-4 text-content-secondary">Confira o endereço de verificação informado no certificado.</p></>}<Link className="mt-8 inline-block font-bold text-brand-700 underline" href="/founders">Conhecer o Founding 100</Link></Card></Container></main>;
}


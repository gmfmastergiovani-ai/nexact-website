import type { Metadata } from "next";
import Link from "next/link";

import { FoundersInterestForm } from "@/components/founders/FoundersInterestForm";
import { LineIcon } from "@/components/marketing/LineIcon";
import { PageSchema } from "@/components/seo/PageSchema";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";

const title = "NEXACT Founders — Founding 100";
const description =
  "Programa histórico limitado às primeiras 100 posições Founder da NEXACT, atualmente em fase de piloto controlado.";

export const metadata: Metadata = {
  alternates: {
    canonical: "/founders",
  },
  description,
  openGraph: {
    description,
    title,
    type: "website",
    url: "https://nexact.com.br/founders",
  },
  title,
  twitter: {
    card: "summary_large_image",
    description,
    title,
  },
};

const principles = [
  "Apenas 100 posições históricas.",
  "Founder é uma pessoa física.",
  "Founder Number é pessoal, único e não reutilizável.",
  "Membership é separado da compra de produtos.",
  "Participação pode envolver testes, feedback e colaboração.",
] as const;

const benefits = [
  {
    icon: "shield",
    title: "Reconhecimento histórico",
    text: "Cada posição Founder marca uma participação única no início do ecossistema NEXACT.",
  },
  {
    icon: "message",
    title: "Proximidade com a evolução",
    text: "Founders poderão acompanhar ciclos iniciais, ideias e aprendizados relevantes da plataforma.",
  },
  {
    icon: "spark",
    title: "Feedback qualificado",
    text: "A participação poderá contribuir com percepções reais para melhorar produtos, fluxos e prioridades.",
  },
  {
    icon: "bolt",
    title: "Early Access condicionado",
    text: "Quando aplicável, determinados testes poderão priorizar participantes elegíveis do programa.",
  },
] as const;

const flow = [
  "Registro de interesse",
  "Análise",
  "Elegibilidade",
  "Admissão",
  "Founder Number",
] as const;

export default function FoundersPage() {
  return (
    <>
      <PageSchema description={description} name={title} path="/founders" />

      <main className="overflow-hidden bg-white">
        <section className="relative isolate pt-28 sm:pt-32 lg:pt-36">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 -z-10 h-[42rem] bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.20),transparent_32rem),linear-gradient(180deg,#f8fbff_0%,#ffffff_72%)]"
          />
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-24 -z-10 h-64 w-[56rem] -translate-x-1/2 rounded-full bg-cyan-300/20 blur-3xl"
          />

          <Container>
            <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant="primary">NEXACT FOUNDERS</Badge>
                  <Badge variant="outline">CONTROLLED PILOT</Badge>
                </div>

                <p className="mt-8 font-display text-sm font-black uppercase tracking-[0.28em] text-brand-700">
                  Founding 100
                </p>
                <Heading
                  as="h1"
                  className="mt-4 max-w-4xl text-5xl sm:text-6xl lg:text-7xl"
                >
                  Os primeiros a construir o futuro da NEXACT conosco.
                </Heading>
                <Paragraph className="mt-6 max-w-2xl" size="lg">
                  O NEXACT Founders é um programa histórico e limitado às
                  primeiras 100 posições Founder, criado para reconhecer pessoas
                  que acompanham a construção inicial do ecossistema NEXACT.
                </Paragraph>

                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <Link
                    className="inline-flex min-h-12 items-center justify-center rounded-md border border-navy-900 bg-navy-950 px-6 py-3 text-base font-semibold text-white shadow-soft transition duration-250 hover:-translate-y-0.5 hover:bg-navy-900"
                    href="/founders/me"
                  >
                    Acessar meu espaço Founder
                  </Link>
                  <Link
                    className="inline-flex min-h-12 items-center justify-center rounded-md border border-brand-600 bg-gradient-to-b from-brand-500 to-brand-700 px-6 py-3 text-base font-semibold text-white shadow-brand transition duration-250 hover:-translate-y-0.5 hover:border-brand-500 hover:from-brand-400 hover:to-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
                    href="#interest-list"
                  >
                    Quero fazer parte do Founding 100
                  </Link>
                  <Link
                    className="inline-flex min-h-12 items-center justify-center rounded-md border border-slate-300 bg-white/90 px-6 py-3 text-base font-semibold text-content-primary shadow-xs transition duration-250 hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
                    href="#status"
                  >
                    Ver status atual
                  </Link>
                </div>
              </div>

              <FoundersVisual />
            </div>
          </Container>
        </section>

        <Section id="founding-100">
          <Container>
            <div className="grid gap-8 lg:grid-cols-[0.82fr_1fr]">
              <div>
                <Badge variant="secondary">Programa</Badge>
                <Heading as="h2" className="mt-5" size="lg">
                  Founding 100
                </Heading>
                <Paragraph className="mt-4">
                  Cem posições numeradas, pessoais e históricas. Cada Founder
                  Number representa uma participação única na fase inicial da
                  NEXACT — sem escolha manual de número, transferência ou
                  reutilização.
                </Paragraph>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {principles.map((item) => (
                  <Card interactive key={item}>
                    <span className="grid size-10 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                      <LineIcon className="size-5" name="check" />
                    </span>
                    <p className="mt-4 text-sm font-semibold leading-6 text-content-primary">
                      {item}
                    </p>
                  </Card>
                ))}
              </div>
            </div>
          </Container>
        </Section>

        <Section className="bg-slate-50/80">
          <Container>
            <div className="mx-auto max-w-3xl text-center">
              <Badge variant="primary">Reconhecimento histórico</Badge>
              <Heading as="h2" className="mt-5" size="lg">
                De 001/100 a 100/100
              </Heading>
              <Paragraph className="mt-4">
                A sequência Founding 100 representa posições históricas únicas.
                O número só passa a existir após admissão formal no programa.
              </Paragraph>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {["001/100", "050/100", "100/100"].map((number, index) => (
                <Card
                  className="relative overflow-hidden p-7 text-center"
                  interactive
                  key={number}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300 to-transparent"
                  />
                  <p className="text-xs font-bold uppercase tracking-[0.24em] text-content-muted">
                    NEXACT FOUNDER
                  </p>
                  <p className="mt-4 font-display text-4xl font-black tracking-[-0.06em] text-content-primary">
                    {number}
                  </p>
                  <p className="mt-3 text-sm text-content-secondary">
                    {index === 0
                      ? "Founder 001/100 — posição atribuída"
                      : "Posição histórica única"}
                  </p>
                </Card>
              ))}
            </div>
          </Container>
        </Section>

        <Section>
          <Container>
            <div className="mx-auto max-w-3xl text-center">
              <Badge variant="secondary">Por que ser Founder?</Badge>
              <Heading as="h2" className="mt-5" size="lg">
                Participar do começo com responsabilidade
              </Heading>
              <Paragraph className="mt-4">
                O programa valoriza proximidade, aprendizado e contribuição sem
                prometer descontos específicos, acesso vitalício ou benefícios
                comerciais não ativados.
              </Paragraph>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {benefits.map((benefit) => (
                <Card interactive key={benefit.title}>
                  <span className="grid size-11 place-items-center rounded-2xl bg-navy-950 text-cyan-200">
                    <LineIcon className="size-5" name={benefit.icon as never} />
                  </span>
                  <h3 className="mt-5 text-lg font-bold tracking-[-0.02em] text-content-primary">
                    {benefit.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-content-secondary">
                    {benefit.text}
                  </p>
                </Card>
              ))}
            </div>
          </Container>
        </Section>

        <Section className="bg-navy-950 text-white" id="status">
          <Container>
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
              <div>
                <Badge className="border-cyan-300/20 bg-cyan-300/10 text-cyan-100">
                  Controlled Pilot
                </Badge>
                <Heading as="h2" className="mt-5 text-white" size="lg">
                  Fase inicial controlada
                </Heading>
                <p className="mt-4 text-base leading-8 text-slate-300">
                  O Founding 100 está atualmente em fase de piloto controlado.
                  As candidaturas públicas serão abertas progressivamente,
                  depois da conclusão das etapas legais e operacionais
                  necessárias.
                </p>
              </div>

              <Card className="border-white/10 bg-white/[0.04] p-6 text-white">
                <Heading as="h3" className="text-white" size="sm">
                  Como funcionará
                </Heading>
                <ol className="mt-6 grid gap-4">
                  {flow.map((step, index) => (
                    <li className="flex gap-4" key={step}>
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-cyan-300/15 text-sm font-black text-cyan-100">
                        {index + 1}
                      </span>
                      <div>
                        <p className="font-semibold text-white">{step}</p>
                        <p className="mt-1 text-sm leading-6 text-slate-400">
                          {index === 0
                            ? "Você pode registrar interesse para acompanhar a abertura."
                            : index === 4
                              ? "Número atribuído somente após admissão."
                              : "Etapa sujeita às regras do programa."}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </Card>
            </div>
          </Container>
        </Section>

        <Section>
          <Container>
            <Card
              className="relative overflow-hidden p-8 sm:p-10 lg:p-12"
              id="interest-list"
            >
              <div
                aria-hidden="true"
                className="absolute left-1/2 top-0 h-32 w-96 -translate-x-1/2 rounded-full bg-cyan-300/20 blur-3xl"
              />
              <div className="relative grid gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:items-start">
                <div>
                  <Badge variant="outline">Interest List</Badge>
                  <Heading as="h2" className="mt-5" size="lg">
                    Quero fazer parte do Founding 100
                  </Heading>
                  <Paragraph className="mt-4">
                    As candidaturas públicas ainda não estão abertas. Você pode
                    registrar seu interesse para acompanhar a abertura do
                    Founding 100 e receber novidades relacionadas ao programa.
                  </Paragraph>
                  <div className="mt-6 rounded-2xl border border-cyan-200 bg-cyan-50/70 p-5 text-sm leading-6 text-content-secondary">
                    A Interest List não é candidatura, reserva de vaga,
                    prioridade ordinal, admissão, Founder Membership ou Founder
                    Number. A sequência Founding 100 permanece preservada.
                  </div>
                </div>

                <FoundersInterestForm />
              </div>
            </Card>
          </Container>
        </Section>
      </main>
    </>
  );
}

function FoundersVisual() {
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div
        aria-hidden="true"
        className="absolute inset-10 rounded-full bg-brand-500/15 blur-3xl"
      />
      <div className="relative rounded-[2rem] border border-white/70 bg-white/75 p-5 shadow-[0_30px_120px_rgba(15,23,42,0.16)] backdrop-blur-xl">
        <div className="rounded-[1.55rem] border border-slate-200 bg-slate-950 p-6 text-white">
          <div className="flex items-center justify-between gap-4">
            <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-cyan-100">
              Founding 100
            </span>
            <span className="size-2 rounded-full bg-cyan-300 shadow-[0_0_30px_rgba(103,232,249,0.8)]" />
          </div>

          <div className="mt-12 grid place-items-center">
            <div className="relative grid size-56 place-items-center rounded-full border border-cyan-300/20 bg-[radial-gradient(circle,rgba(103,232,249,0.18),transparent_62%)]">
              <div
                aria-hidden="true"
                className="absolute inset-6 rounded-full border border-dashed border-cyan-200/25"
              />
              <div
                aria-hidden="true"
                className="absolute inset-14 rounded-full border border-white/10"
              />
              <div className="text-center">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-400">
                  NEXACT Founder
                </p>
                <p className="mt-2 font-display text-5xl font-black tracking-[-0.07em]">
                  001
                </p>
                <p className="mt-1 text-sm text-cyan-100">/100</p>
              </div>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-3 text-center text-xs">
            {["Personal", "Unique", "Historic"].map((label) => (
              <div
                className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-3 text-slate-300"
                key={label}
              >
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

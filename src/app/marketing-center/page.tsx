import type { Metadata } from "next";
import Link from "next/link";

import { PageContainer } from "@/components/page/PageContainer";
import { PageSchema } from "@/components/seo/PageSchema";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import {
  campaignWorkspaceItems,
  commercialPreviewCapabilities,
  fragmentedTools,
  marketingCenterCapabilities,
  marketingCenterFaqs,
  marketingCenterJourney,
  marketingCenterCtas,
  nmcApplicationUrl,
} from "@/data/marketing-center";

const description =
  "Centralize criação, campanhas, automações, relacionamento, performance e inteligência de marketing com o NEXACT Marketing Center.";

export const metadata: Metadata = {
  title: { absolute: "NEXACT Marketing Center | Marketing em um só lugar" },
  description,
  alternates: { canonical: "/marketing-center" },
  openGraph: {
    title: "NEXACT Marketing Center | Marketing em um só lugar",
    description,
    locale: "pt_BR",
    siteName: "NEXACT",
    type: "website",
    url: "/marketing-center",
    images: [
      {
        url: "/assets/social/opengraph/og-marketing-center.png",
        width: 1536,
        height: 1024,
        alt: "NEXACT Marketing Center — sua operação de marketing, em um só lugar",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NEXACT Marketing Center | Marketing em um só lugar",
    description,
    images: ["/assets/social/opengraph/og-marketing-center.png"],
  },
};

const externalCtaClasses =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-brand-500 bg-gradient-to-b from-brand-500 to-brand-700 px-6 py-3 font-semibold text-white shadow-brand transition duration-250 hover:-translate-y-0.5 hover:from-brand-400 hover:to-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 active:translate-y-0";

function AccessNmcLink({ className = "" }: { className?: string }) {
  return (
    <a
      className={`${externalCtaClasses} ${className}`}
      href={nmcApplicationUrl}
      rel="noopener noreferrer"
      target="_blank"
    >
      Acessar NMC <span aria-hidden="true">↗</span>
    </a>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-700">
      {children}
    </p>
  );
}

export default function MarketingCenterPage() {
  return (
    <>
      <PageSchema
        description={description}
        name="NEXACT Marketing Center"
        path="/marketing-center"
      />

      <header className="relative isolate overflow-hidden bg-[radial-gradient(circle_at_78%_16%,rgba(6,182,212,0.2),transparent_30%),linear-gradient(150deg,#071426_0%,#0b1f3a_58%,#071426_100%)] py-16 text-white sm:py-20 lg:py-28">
        <div
          aria-hidden="true"
          className="surface-grid absolute inset-0 -z-20 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]"
        />
        <div
          aria-hidden="true"
          className="absolute -right-40 top-0 -z-10 size-[34rem] rounded-full bg-brand-500/15 blur-[120px]"
        />
        <PageContainer>
          <nav aria-label="Breadcrumb" className="text-sm text-slate-400">
            <Link className="transition hover:text-white" href="/">
              Início
            </Link>
            <span aria-hidden="true" className="mx-2">
              /
            </span>
            <span aria-current="page">Marketing Center</span>
          </nav>

          <div className="mt-10 grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr]">
            <div>
              <Badge className="border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
                Commercial Preview
              </Badge>
              <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">
                NEXACT Marketing Center
              </p>
              <Heading as="h1" className="mt-4 text-white" size="xl">
                Sua operação de marketing, em um só lugar.
              </Heading>
              <Paragraph className="mt-6 max-w-2xl text-slate-300" size="lg">
                Crie, publique, automatize, relacione, meça, compreenda e decida
                com contexto compartilhado e governança.
              </Paragraph>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <LinkButton href={marketingCenterCtas.internal} size="lg">
                  Conheça o NMC <span aria-hidden="true">↓</span>
                </LinkButton>
                <AccessNmcLink />
              </div>
              <p className="mt-6 max-w-xl text-sm leading-relaxed text-slate-400">
                Disponível para demonstrações e usuários autorizados enquanto
                avançamos na preparação do piloto comercial.
              </p>
            </div>

            <div
              aria-label="Representação conceitual da Commercial Preview do NMC"
              className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] p-4 shadow-[0_35px_100px_-45px_rgba(6,182,212,0.75)] backdrop-blur sm:p-6"
              role="img"
            >
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-950">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="grid size-7 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-cyan-500 text-xs font-black">
                      N
                    </span>
                    <span className="text-sm font-semibold">NEXACT</span>
                  </div>
                  <span className="rounded-full bg-cyan-400/10 px-2.5 py-1 text-[0.625rem] font-bold uppercase tracking-wider text-cyan-300">
                    Preview
                  </span>
                </div>
                <div className="grid min-h-[22rem] grid-cols-[4.5rem_1fr] sm:grid-cols-[7rem_1fr]">
                  <div className="border-r border-white/10 p-3">
                    <div className="space-y-3">
                      {["Visão", "Criar", "Campanhas", "Inbox", "Dados"].map(
                        (item, index) => (
                          <div
                            className={`rounded-lg px-2 py-2 text-[0.625rem] sm:text-xs ${index === 0 ? "bg-brand-500/20 text-white" : "text-slate-500"}`}
                            key={item}
                          >
                            {item}
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                  <div className="p-4 sm:p-5">
                    <p className="text-xs text-slate-500">Visão geral</p>
                    <p className="mt-1 text-lg font-bold sm:text-xl">
                      Operação em contexto
                    </p>
                    <div className="mt-5 grid grid-cols-2 gap-3">
                      {[
                        "Campanhas",
                        "Publicações",
                        "Conversas",
                        "Automações",
                      ].map((item, index) => (
                        <div
                          className="rounded-xl border border-white/10 bg-white/[0.035] p-3"
                          key={item}
                        >
                          <span className="text-[0.625rem] text-slate-500 sm:text-xs">
                            {item}
                          </span>
                          <p className="mt-2 text-xl font-bold text-white">
                            {index + 1}
                          </p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 rounded-xl border border-white/10 bg-gradient-to-r from-brand-500/15 to-cyan-400/10 p-4">
                      <p className="text-xs font-semibold text-cyan-300">
                        Contexto compartilhado
                      </p>
                      <div
                        className="mt-3 flex items-end gap-2"
                        aria-hidden="true"
                      >
                        {[38, 64, 48, 78, 58, 88].map((height) => (
                          <span
                            className="flex-1 rounded-t bg-gradient-to-t from-brand-600 to-cyan-400"
                            key={height}
                            style={{ height }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <p className="mt-3 text-center text-xs text-slate-500">
                Representação conceitual baseada na Commercial Preview atual.
              </p>
            </div>
          </div>
        </PageContainer>
      </header>

      <Section className="bg-white" id="problema">
        <PageContainer>
          <div className="mx-auto max-w-4xl text-center">
            <Eyebrow>O problema</Eyebrow>
            <Heading className="mt-3">
              Marketing não deveria viver em ilhas.
            </Heading>
            <Paragraph className="mx-auto mt-5 max-w-3xl" size="lg">
              Operações fragmentadas geram retrabalho, perda de contexto e
              dificuldade para acompanhar resultados.
            </Paragraph>
          </div>
          <ul className="mx-auto mt-10 flex max-w-5xl flex-wrap justify-center gap-3">
            {fragmentedTools.map((tool) => (
              <li
                className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-content-secondary shadow-xs"
                key={tool}
              >
                {tool}
              </li>
            ))}
          </ul>
          <p className="mt-7 text-center text-sm font-semibold text-danger-700">
            Contexto espalhado em várias ferramentas
          </p>
        </PageContainer>
      </Section>

      <Section id="proposta" spacing="spacious">
        <PageContainer>
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div>
              <Eyebrow>A proposta NMC</Eyebrow>
              <Heading className="mt-3">Uma operação contínua.</Heading>
              <Paragraph className="mt-5" size="lg">
                O NEXACT Marketing Center conecta criação, publicação,
                campanhas, relacionamento, automação, análise e inteligência em
                uma única operação.
              </Paragraph>
            </div>
            <ol
              className="grid gap-3 sm:grid-cols-3"
              aria-label="Jornada do NMC"
            >
              {marketingCenterJourney.map((item, index) => (
                <li
                  className="group flex min-h-24 items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
                  key={item}
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm font-bold uppercase tracking-[0.08em] text-content-primary">
                    {item}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </PageContainer>
      </Section>

      <Section
        className="bg-navy-950 text-white"
        id="capacidades"
        spacing="spacious"
      >
        <PageContainer>
          <Eyebrow>Principais capacidades</Eyebrow>
          <Heading className="mt-3 max-w-3xl text-white">
            Do primeiro conteúdo à próxima decisão.
          </Heading>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {marketingCenterCapabilities.map((capability, index) => (
              <article
                className="rounded-2xl border border-white/10 bg-white/[0.035] p-6"
                key={capability.title}
              >
                <span className="text-xs font-bold text-cyan-300">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Heading as="h3" className="mt-3 text-white" size="sm">
                  {capability.title}
                </Heading>
                <Paragraph className="mt-3 text-slate-400" size="sm">
                  {capability.description}
                </Paragraph>
              </article>
            ))}
          </div>
        </PageContainer>
      </Section>

      <Section id="ia">
        <PageContainer>
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <Eyebrow>IA transversal</Eyebrow>
              <Heading className="mt-3">Inteligência onde ela é útil.</Heading>
              <Paragraph className="mt-5" size="lg">
                A inteligência artificial utiliza o contexto da operação para
                assistir criação, atendimento, análise e estratégia — sem
                prometer autonomia irrestrita.
              </Paragraph>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ["Criar", "IA para conteúdo"],
                ["Inbox", "IA para assistência"],
                ["Performance", "IA para análise"],
                ["Intelligence", "IA para estratégia"],
              ].map(([area, use]) => (
                <Card className="p-5" key={area} variant="primary">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
                    {area}
                  </p>
                  <p className="mt-2 font-semibold text-content-primary">
                    {use}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </PageContainer>
      </Section>

      <Section className="bg-white" id="campanhas" spacing="spacious">
        <PageContainer>
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <Eyebrow>Campanhas conectadas</Eyebrow>
              <Heading className="mt-3">A iniciativa vira workspace.</Heading>
              <Paragraph className="mt-5" size="lg">
                Campaign conecta objetivo, conteúdo, captura, relacionamento e
                resultado sem perder o contexto da iniciativa.
              </Paragraph>
            </div>
            <div className="rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50 via-white to-cyan-50 p-6 shadow-soft sm:p-8">
              <p className="text-center text-sm font-bold uppercase tracking-[0.18em] text-brand-800">
                Campaign
              </p>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {campaignWorkspaceItems.map((item) => (
                  <div
                    className="grid min-h-20 place-items-center rounded-xl border border-brand-100 bg-white px-3 text-center text-sm font-semibold text-content-primary"
                    key={item}
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </PageContainer>
      </Section>

      <Section id="operacao" spacing="spacious">
        <PageContainer>
          <div className="grid gap-5 lg:grid-cols-3">
            <Card className="p-7">
              <Eyebrow>Automação</Eyebrow>
              <Heading as="h2" className="mt-3" size="sm">
                Evento → Condição → Espera → Ação
              </Heading>
              <Paragraph className="mt-4">
                Automatize processos repetitivos sem perder governança e
                rastreabilidade. As ações disponíveis seguem o catálogo da
                Commercial Preview.
              </Paragraph>
            </Card>
            <Card className="p-7">
              <Eyebrow>Social Inbox</Eyebrow>
              <Heading as="h2" className="mt-3" size="sm">
                Conversas com contexto.
              </Heading>
              <Paragraph className="mt-4">
                Comentários, mensagens, responsáveis, notas e respostas em
                Conversations. O alcance depende das APIs de cada provider.
              </Paragraph>
            </Card>
            <Card className="p-7">
              <Eyebrow>Learning Center</Eyebrow>
              <Heading as="h2" className="mt-3" size="sm">
                Aprenda dentro do produto.
              </Heading>
              <Paragraph className="mt-4">
                A Commercial Preview possui onboarding, tour principal, guia,
                glossário e trilha de apresentação integrados.
              </Paragraph>
            </Card>
          </div>
        </PageContainer>
      </Section>

      <Section className="bg-white" id="inteligencia" spacing="spacious">
        <PageContainer>
          <div className="grid gap-8 lg:grid-cols-2">
            <Card className="p-7 sm:p-9" variant="primary">
              <Eyebrow>Performance</Eyebrow>
              <Heading className="mt-3">O que aconteceu?</Heading>
              <Paragraph className="mt-5">
                KPIs de Campaign, Channel e Funnel ajudam a comparar períodos e
                acompanhar attribution com definições consistentes.
              </Paragraph>
            </Card>
            <Card className="p-7 sm:p-9" variant="secondary">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-cyan-300">
                Intelligence
              </p>
              <Heading className="mt-3 text-white">
                O que esses dados podem indicar?
              </Heading>
              <Paragraph className="mt-5 text-slate-300">
                Evidence sustenta Findings de Opportunity, Risk ou Anomaly e
                recomendações que continuam sob decisão humana.
              </Paragraph>
            </Card>
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-7 sm:p-9">
            <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-center">
              <div>
                <Eyebrow>Scenario Planning</Eyebrow>
                <Heading className="mt-3">
                  Teste hipóteses. Não altere a operação.
                </Heading>
                <Paragraph className="mt-5">
                  Cenários aplicam fórmulas visíveis a dados disponíveis. São
                  simulações matemáticas, não previsões nem promessas de
                  resultado.
                </Paragraph>
              </div>
              <dl className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-white p-4 shadow-xs">
                  <dt className="text-xs text-content-muted">Atual</dt>
                  <dd className="mt-2 text-2xl font-bold">4%</dd>
                </div>
                <div className="rounded-xl bg-white p-4 shadow-xs">
                  <dt className="text-xs text-content-muted">Cenário</dt>
                  <dd className="mt-2 text-2xl font-bold text-brand-700">5%</dd>
                </div>
                <div className="rounded-xl bg-navy-950 p-4 text-white shadow-xs">
                  <dt className="text-xs text-slate-400">Resultado</dt>
                  <dd className="mt-2 text-sm font-bold">Simulado</dd>
                </div>
              </dl>
            </div>
          </div>
        </PageContainer>
      </Section>

      <Section id="governanca">
        <PageContainer>
          <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">
            <div>
              <Eyebrow>Segurança e governança</Eyebrow>
              <Heading className="mt-3">
                Controle faz parte da experiência.
              </Heading>
              <Paragraph className="mt-5" size="lg">
                Acesso controlado, separação por organização, permissões e
                operações governadas protegem o contexto de cada equipe.
              </Paragraph>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {[
                "Acesso controlado",
                "Multi-organização",
                "Permissões",
                "Rastreabilidade",
              ].map((item) => (
                <li
                  className="rounded-xl border border-slate-200 bg-white p-4 font-semibold text-content-primary shadow-xs"
                  key={item}
                >
                  <span aria-hidden="true" className="mr-2 text-success-700">
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </PageContainer>
      </Section>

      <Section
        className="bg-navy-950 text-white"
        id="preview"
        spacing="spacious"
      >
        <PageContainer>
          <div className="mx-auto max-w-4xl text-center">
            <Badge className="border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
              Commercial Preview
            </Badge>
            <Heading className="mt-5 text-white">Conheça o NMC.</Heading>
            <Paragraph
              className="mx-auto mt-5 max-w-2xl text-slate-300"
              size="lg"
            >
              Conheça a experiência atual do NEXACT Marketing Center em um
              ambiente controlado. O acesso continua sujeito à autenticação e
              autorização da aplicação.
            </Paragraph>
            <div className="mt-8 grid gap-3 text-left sm:grid-cols-3">
              {commercialPreviewCapabilities.map((capability) => (
                <article
                  className="rounded-xl border border-white/10 bg-white/[0.04] p-5"
                  key={capability.title}
                >
                  <h3 className="font-semibold text-white">
                    {capability.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {capability.description}
                  </p>
                </article>
              ))}
            </div>
            <p className="mx-auto mt-6 max-w-3xl rounded-xl border border-amber-300/20 bg-amber-300/[0.06] px-5 py-4 text-sm leading-relaxed text-amber-100">
              Publicações, envios, moderação, cobrança e outros efeitos externos
              permanecem desabilitados na Commercial Preview.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <AccessNmcLink />
              <LinkButton
                href={marketingCenterCtas.contact}
                size="lg"
                variant="outline"
              >
                Falar com a NEXACT
              </LinkButton>
            </div>
            <p className="mt-6 text-sm text-slate-500">
              Planos e condições comerciais estão em definição para o piloto.
            </p>
          </div>
        </PageContainer>
      </Section>

      <Section className="bg-white" id="faq" spacing="spacious">
        <PageContainer>
          <div className="mx-auto max-w-4xl">
            <Eyebrow>Perguntas frequentes</Eyebrow>
            <Heading className="mt-3">O estágio atual, com clareza.</Heading>
            <div className="mt-8 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              {marketingCenterFaqs.map((item) => (
                <details className="group p-6" key={item.question}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-content-primary">
                    {item.question}
                    <span
                      aria-hidden="true"
                      className="text-brand-700 transition group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <Paragraph className="mt-4">{item.answer}</Paragraph>
                </details>
              ))}
            </div>
          </div>
        </PageContainer>
      </Section>
    </>
  );
}

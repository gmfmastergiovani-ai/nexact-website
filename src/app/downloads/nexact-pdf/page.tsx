import type { Metadata } from "next";

import { PageContainer } from "@/components/page/PageContainer";
import { PageHero } from "@/components/page/PageHero";
import { PageSchema } from "@/components/seo/PageSchema";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import { nexactPdfDownload as release } from "@/data/nexact-pdf";

export const metadata: Metadata = {
  title: "NEXACT PDF — Early Access",
  description: release.description,
  alternates: { canonical: release.detailsHref },
  openGraph: {
    title: `NEXACT PDF ${release.version} — Early Access`,
    description: release.description,
    type: "website",
    url: release.detailsHref,
  },
};

export default async function NexactPdfDownloadPage({
  searchParams,
}: {
  searchParams: Promise<{ download?: string }>;
}) {
  const unavailable = (await searchParams).download === "unavailable";

  return (
    <>
      <PageSchema
        description={release.description}
        name={`${release.name} ${release.version}`}
        path={release.detailsHref}
      />
      <PageHero
        action={
          <div className="flex flex-col gap-3 sm:flex-row">
            <LinkButton
              href={release.href}
              download={release.fileName}
              size="lg"
            >
              Baixar para Windows
            </LinkButton>
            <LinkButton href="#limitacoes" variant="outline" size="lg">
              Conhecer limitações
            </LinkButton>
          </div>
        }
        breadcrumbs={[
          { href: "/downloads", label: "Downloads" },
          { label: release.name },
        ]}
        description={release.description}
        eyebrow={`${release.version} — Early Access`}
        title={release.name}
      />

      <Section spacing="spacious">
        <PageContainer>
          {unavailable ? (
            <div
              role="alert"
              className="mb-8 rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-950"
            >
              <p className="font-bold">Download temporariamente indisponível</p>
              <p className="mt-2">
                Não foi possível confirmar o instalador agora. Tente novamente
                ou consulte a publicação oficial alternativa.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <LinkButton href={release.href} download={release.fileName}>
                  Tentar novamente
                </LinkButton>
                <LinkButton href={release.releaseUrl} variant="outline">
                  Publicação oficial no GitHub
                </LinkButton>
              </div>
            </div>
          ) : null}

          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-10">
              <div>
                <Heading>PDFs no seu computador, sob seu controle</Heading>
                <Paragraph className="mt-4">
                  O fluxo básico de abertura, visualização, organização,
                  anotação e salvamento é processado localmente. Seus documentos
                  não são enviados para servidores externos sem uma ação
                  explícita sua.
                </Paragraph>
              </div>

              <div>
                <Heading>O que já está disponível</Heading>
                <ul className="mt-4 list-disc space-y-3 pl-5 text-content-secondary">
                  {release.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </div>

              <div id="limitacoes" className="scroll-mt-28">
                <Heading>Transparência do Early Access</Heading>
                <ul className="mt-4 list-disc space-y-3 pl-5 text-content-secondary">
                  {release.limitations.map((limitation) => (
                    <li key={limitation}>{limitation}</li>
                  ))}
                </ul>
                <Paragraph className="mt-4">
                  Consulte também a nossa{" "}
                  <a className="underline" href="/privacidade">
                    política de privacidade
                  </a>{" "}
                  e os{" "}
                  <a className="underline" href="/termos">
                    termos de uso
                  </a>
                  .
                </Paragraph>
              </div>
            </div>

            <aside className="space-y-6" aria-label="Download e suporte">
              <Card className="p-6">
                <Heading size="sm">Seu download</Heading>
                <dl className="mt-4 space-y-3 text-sm">
                  {[
                    ["Canal", release.channel],
                    ["Versão", release.version],
                    [
                      "Plataforma",
                      `${release.platform} · ${release.architecture}`,
                    ],
                    [
                      "Tamanho",
                      `${release.size} (${release.sizeBytes.toLocaleString("pt-BR")} bytes)`,
                    ],
                    ["Publicação", release.publishedAt],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="font-bold">{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                <Paragraph className="mt-5" size="sm">
                  Este instalador ainda não possui assinatura digital
                  Authenticode. O Windows pode exibir um aviso do SmartScreen e
                  permite que você decida se deseja continuar.
                </Paragraph>
                <details className="mt-5 text-sm">
                  <summary className="cursor-pointer rounded font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-500">
                    Verificar integridade
                  </summary>
                  <p className="mt-3">SHA-256 do instalador:</p>
                  <code className="mt-2 block break-all rounded bg-slate-100 p-3">
                    {release.sha256}
                  </code>
                </details>
              </Card>

              <Card className="p-6">
                <Heading size="sm">Requisitos e feedback</Heading>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-content-secondary">
                  {release.minimumRequirements.map((requirement) => (
                    <li key={requirement}>{requirement}</li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-col gap-3">
                  <LinkButton href={release.feedbackHref}>
                    Enviar feedback
                  </LinkButton>
                  <LinkButton href={release.releaseUrl} variant="outline">
                    Ver publicação oficial
                  </LinkButton>
                </div>
                <Paragraph className="mt-4" size="sm">
                  As recomendações de produtos e o diagnóstico de espaço em
                  disco usam apenas sinais locais agregados e podem ser
                  desativados. O NEXACT PDF não inclui telemetria neste Early
                  Access.
                </Paragraph>
              </Card>
            </aside>
          </div>
        </PageContainer>
      </Section>
    </>
  );
}

import type { Metadata } from "next";

import { PageContainer } from "@/components/page/PageContainer";
import { PageHero } from "@/components/page/PageHero";
import { PageSchema } from "@/components/seo/PageSchema";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import { nexactCadDownload } from "@/data/downloads";
import {
  formatDownloadCount,
  getNexactCadPublicDownloadStats,
} from "@/server/downloads/public-download-stats";

const description =
  "Baixe o instalador oficial do NexactCAD 0.2 Beta para Windows x64 e consulte requisitos, checksum e histórico de versões.";

export const metadata: Metadata = {
  title: "Download do NexactCAD Beta",
  description,
  alternates: { canonical: "/downloads/nexactcad" },
  openGraph: {
    title: "Download do NexactCAD Beta — NEXACT",
    description,
    type: "website",
    url: "/downloads/nexactcad",
  },
};

const releaseFacts = [
  ["Versão", nexactCadDownload.version],
  ["Publicação", nexactCadDownload.publishedAt],
  ["Sistema", nexactCadDownload.platform],
  ["Arquitetura", nexactCadDownload.architecture],
  ["Instalador", nexactCadDownload.size],
] as const;

export default async function NexactCadDownloadPage() {
  const downloadStats = await getNexactCadPublicDownloadStats();

  return (
    <>
      <PageSchema
        description={description}
        name="Download do NexactCAD Beta"
        path="/downloads/nexactcad"
      />
      <PageHero
        action={
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex flex-col gap-2">
              <LinkButton
                download={
                  nexactCadDownload.downloadAvailable
                    ? nexactCadDownload.fileName
                    : undefined
                }
                href={nexactCadDownload.href}
                size="lg"
              >
                {nexactCadDownload.downloadAvailable
                  ? "Baixar para Windows"
                  : "Solicitar download"}{" "}
                <span aria-hidden="true">↓</span>
              </LinkButton>
              <p className="text-center text-xs font-semibold text-content-muted sm:text-left">
                {formatDownloadCount(downloadStats.totalDownloads)} downloads
                nesta versão
              </p>
            </div>
            <LinkButton
              href={nexactCadDownload.downloadHistoryHref}
              size="lg"
              variant="outline"
            >
              Histórico de downloads
            </LinkButton>
            <LinkButton href="/feedback-beta" size="lg" variant="outline">
              Enviar feedback
            </LinkButton>
          </div>
        }
        breadcrumbs={[
          { href: "/downloads", label: "Downloads" },
          { label: "NexactCAD" },
        ]}
        description="A versão oficial para participantes do Beta, distribuída diretamente pela Plataforma NEXACT."
        eyebrow={`Beta · Build ${nexactCadDownload.build}`}
        title="Download do NexactCAD"
      />

      <Section id="detalhes" spacing="spacious">
        <PageContainer>
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {releaseFacts.map(([label, value]) => (
                  <Card className="p-5" key={label}>
                    <p className="text-xs font-bold uppercase tracking-[0.15em] text-content-muted">
                      {label}
                    </p>
                    <p className="mt-2 font-semibold text-content-primary">
                      {value}
                    </p>
                  </Card>
                ))}
              </div>

              <Card className="mt-6 border-brand-200 bg-brand-50 p-6">
                <Badge>Versão Beta</Badge>
                <Heading as="h2" className="mt-4" size="sm">
                  Antes de instalar
                </Heading>
                <Paragraph className="mt-3">
                  {nexactCadDownload.betaNotice}
                </Paragraph>
                <Paragraph className="mt-3" size="sm">
                  {nexactCadDownload.signatureNotice}
                </Paragraph>
              </Card>
            </div>

            <Card className="p-6">
              <Heading as="h2" size="sm">
                Requisitos mínimos
              </Heading>
              <ul className="mt-5 space-y-3 text-sm text-content-secondary">
                {nexactCadDownload.minimumRequirements.map((requirement) => (
                  <li className="flex gap-3" key={requirement}>
                    <span aria-hidden="true" className="text-success-700">
                      ✓
                    </span>
                    {requirement}
                  </li>
                ))}
              </ul>
              <div className="mt-6 border-t border-slate-200 pt-5">
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-content-muted">
                  SHA-256
                </p>
                <code className="mt-2 block break-all rounded-lg bg-slate-100 p-3 text-xs leading-relaxed text-content-secondary">
                  {nexactCadDownload.sha256}
                </code>
              </div>
            </Card>
          </div>
        </PageContainer>
      </Section>

      <Section className="bg-white" id="historico" spacing="spacious">
        <PageContainer>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-700">
            Atualizações
          </p>
          <Heading className="mt-3">Histórico de versões</Heading>
          <div className="mt-8 space-y-4">
            {nexactCadDownload.changelog.map((release) => (
              <Card className="p-6" key={release.version}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <Heading as="h3" size="sm">
                      {release.version}
                    </Heading>
                    <Paragraph className="mt-2">{release.summary}</Paragraph>
                  </div>
                  <time className="shrink-0 text-sm font-medium text-content-muted">
                    {release.date}
                  </time>
                </div>
              </Card>
            ))}
          </div>
        </PageContainer>
      </Section>

      <Section id="historico-downloads" spacing="spacious">
        <PageContainer>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-700">
                Termômetro público
              </p>
              <Heading className="mt-3">Histórico de downloads</Heading>
              <Paragraph className="mt-3 max-w-2xl">
                A contagem é consolidada pelos assets oficiais da versão
                publicada. À medida que novas versões forem lançadas, este
                painel permitirá comparar a adoção de cada build.
              </Paragraph>
            </div>
            <Card className="border-brand-200 bg-brand-50 p-5 text-center sm:min-w-56">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-content-muted">
                Versão atual
              </p>
              <p className="mt-2 text-3xl font-black text-brand-800">
                {formatDownloadCount(downloadStats.totalDownloads)}
              </p>
              <p className="mt-1 text-xs font-semibold text-content-muted">
                downloads · Build {downloadStats.build}
              </p>
            </Card>
          </div>

          <div className="mt-8 space-y-4">
            <Card className="p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <Heading as="h3" size="sm">
                    {downloadStats.version} · Build {downloadStats.build}
                  </Heading>
                  <Paragraph className="mt-2" size="sm">
                    Fonte:{" "}
                    {downloadStats.source === "github"
                      ? "GitHub Releases"
                      : "fallback local temporário"}
                    .
                  </Paragraph>
                </div>
                <p className="rounded-full border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-bold text-brand-800">
                  {formatDownloadCount(downloadStats.totalDownloads)} downloads
                </p>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="text-xs uppercase tracking-[0.14em] text-content-muted">
                    <tr>
                      <th className="border-b border-slate-200 py-3 pr-4">
                        Arquivo
                      </th>
                      <th className="border-b border-slate-200 py-3 text-right">
                        Downloads
                      </th>
                    </tr>
                  </thead>
                  <tbody className="text-content-secondary">
                    {downloadStats.assets.length > 0 ? (
                      downloadStats.assets.map((asset) => (
                        <tr key={asset.fileName}>
                          <td className="border-b border-slate-100 py-3 pr-4 font-medium">
                            {asset.fileName}
                          </td>
                          <td className="border-b border-slate-100 py-3 text-right font-bold text-content-primary">
                            {formatDownloadCount(asset.downloadCount)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          className="border-b border-slate-100 py-3 text-content-muted"
                          colSpan={2}
                        >
                          Estatística externa indisponível no momento. O
                          contador será atualizado automaticamente quando a API
                          pública responder.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </PageContainer>
      </Section>
    </>
  );
}

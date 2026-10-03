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
import { nexactStorageDownload } from "@/data/downloads";

const description =
  "Baixe o NEXACT Storage 0.2.0 Early Access para Windows x64 e entenda seu armazenamento antes de decidir o que remover.";

export const metadata: Metadata = {
  title: "Download do NEXACT Storage 0.2.0 Early Access",
  description,
  alternates: { canonical: "/downloads/nexact-storage" },
  openGraph: {
    title: "NEXACT Storage 0.2.0 Early Access — NEXACT",
    description,
    type: "website",
    url: "/downloads/nexact-storage",
  },
};

const facts = [
  ["Versão", nexactStorageDownload.version],
  ["Publicação", nexactStorageDownload.publishedAt],
  ["Plataforma", "Windows x64"],
  ["Modelo", "Local-first"],
  ["Assinatura", "UNSIGNED EARLY ACCESS"],
] as const;

const flow = [
  ["Analyze", "Mapeie volumes, pastas, hotspots e arquivos grandes."],
  ["Understand", "Use File Inspector, fontes e reconhecimento conservador."],
  ["Optimize", "Revise risco, consequência, terapia e Simulation."],
  ["Clean", "Execute somente regras LOW allowlisted, com confirmação."],
] as const;

export default function NexactStorageDownloadPage() {
  return (
    <>
      <PageSchema
        description={description}
        name="Download do NEXACT Storage 0.2.0 Early Access"
        path="/downloads/nexact-storage"
      />
      <PageHero
        action={
          <div className="flex flex-col gap-3 sm:flex-row">
            <LinkButton
              href={nexactStorageDownload.publicDownloadUrl}
              size="lg"
            >
              Baixar para Windows <span aria-hidden="true">↓</span>
            </LinkButton>
            <LinkButton
              href={nexactStorageDownload.publicProductUrl}
              size="lg"
              variant="outline"
            >
              Conhecer o produto
            </LinkButton>
          </div>
        }
        breadcrumbs={[
          { href: "/downloads", label: "Downloads" },
          { label: "NEXACT Storage" },
        ]}
        description="O NEXACT Storage não apenas mostra o que ocupa espaço. Ele ajuda a entender o que cada item é, o impacto de removê-lo e a forma apropriada de lidar com ele."
        eyebrow="0.2.0 Early Access · Windows x64"
        title="Entenda seu armazenamento antes de decidir o que remover."
      />

      <Section id="recursos" spacing="spacious">
        <PageContainer>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {facts.map(([label, value]) => (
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
            <Badge>Storage Advisor · modo local</Badge>
            <Heading as="h2" className="mt-4" size="sm">
              Diagnóstico → Prognóstico → Terapia → Método
            </Heading>
            <Paragraph className="mt-3">
              File Inspector, Official Knowledge e Storage Advisor explicam as
              evidências disponíveis. O Advisor não envia caminhos ou conteúdo
              de arquivos e não executa exclusão, movimentação ou limpeza.
            </Paragraph>
          </Card>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {flow.map(([title, text]) => (
              <Card className="p-6" key={title}>
                <Heading as="h3" size="sm">
                  {title}
                </Heading>
                <Paragraph className="mt-3" size="sm">
                  {text}
                </Paragraph>
              </Card>
            ))}
          </div>
        </PageContainer>
      </Section>

      <Section className="bg-white" spacing="spacious">
        <PageContainer>
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-700">
                Segurança e privacidade
              </p>
              <Heading className="mt-3">Conservador por projeto.</Heading>
              <Paragraph className="mt-4">
                Nenhuma limpeza é automática. Itens REVIEW, HIGH e UNKNOWN
                permanecem bloqueados para execução. Scanner, Inspector,
                reconhecimento, terapia e Advisor usam processamento local.
              </Paragraph>
              <Paragraph className="mt-3" size="sm">
                Pesquisa oficial externa, quando disponível, exige ação
                explícita e consentimento e usa somente termos técnicos
                genéricos e sanitizados.
              </Paragraph>
            </div>
            <Card className="p-6">
              <Heading as="h2" size="sm">
                Pacote publicado
              </Heading>
              <Paragraph className="mt-3" size="sm">
                {nexactStorageDownload.fileName} · {nexactStorageDownload.size}{" "}
                · {nexactStorageDownload.bytes.toLocaleString("pt-BR")} bytes
              </Paragraph>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.15em] text-content-muted">
                SHA-256
              </p>
              <code className="mt-2 block break-all rounded-lg bg-slate-100 p-3 text-xs leading-relaxed text-content-secondary">
                {nexactStorageDownload.sha256}
              </code>
              <LinkButton
                className="mt-5 w-full"
                download={nexactStorageDownload.fileName}
                href={nexactStorageDownload.publicDownloadUrl}
              >
                Baixar NEXACT Storage
              </LinkButton>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <LinkButton
                  className="w-full"
                  href={nexactStorageDownload.sha256SumsUrl}
                  size="sm"
                  variant="outline"
                >
                  SHA256SUMS
                </LinkButton>
                <LinkButton
                  className="w-full"
                  href={nexactStorageDownload.releaseNotesUrl}
                  size="sm"
                  variant="outline"
                >
                  Release notes
                </LinkButton>
              </div>
            </Card>
          </div>
        </PageContainer>
      </Section>

      <Section spacing="spacious">
        <PageContainer>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-700">
            Limitações conhecidas
          </p>
          <Heading className="mt-3">
            Early Access, com limites explícitos.
          </Heading>
          <ul className="mt-6 grid gap-3 text-content-secondary md:grid-cols-2">
            {[
              "Windows x64 inicialmente e build sem assinatura Authenticode.",
              "Cloud e histórico persistente ainda não foram implementados.",
              "Estado cloud-only, reconhecimento e fontes podem permanecer parciais ou UNKNOWN.",
              "A limpeza é restrita a temporários e caches conhecidos de baixo risco.",
            ].map((limitation) => (
              <li
                className="rounded-xl border border-slate-200 bg-white p-4"
                key={limitation}
              >
                {limitation}
              </li>
            ))}
          </ul>
        </PageContainer>
      </Section>
    </>
  );
}

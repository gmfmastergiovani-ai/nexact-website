import type { Metadata } from "next";

import { PageContainer } from "@/components/page/PageContainer";
import { PageHero } from "@/components/page/PageHero";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import { nexactStorageDownload } from "@/data/downloads";

export const metadata: Metadata = {
  title: "Release notes — NEXACT Storage 0.2.0 Early Access",
  description:
    "Notas oficiais da versão NEXACT Storage 0.2.0 Early Access para Windows x64.",
  alternates: { canonical: "/downloads/nexact-storage/release-notes" },
};

const highlights = [
  "File Inspector com análise local e identificação conservadora.",
  "Official Knowledge offline-first, com proveniência explícita.",
  "Storage Advisor com diagnóstico, prognóstico, terapia e método.",
  "Storage Analyzer e Optimization Center orientados à decisão.",
  "Limpeza restrita a regras LOW allowlisted e sempre confirmada.",
] as const;

export default function NexactStorageReleaseNotesPage() {
  return (
    <>
      <PageHero
        action={
          <LinkButton
            download={nexactStorageDownload.fileName}
            href={nexactStorageDownload.publicDownloadUrl}
            size="lg"
          >
            Baixar NEXACT Storage <span aria-hidden="true">↓</span>
          </LinkButton>
        }
        breadcrumbs={[
          { href: "/downloads", label: "Downloads" },
          { href: "/downloads/nexact-storage", label: "NEXACT Storage" },
          { label: "Release notes" },
        ]}
        description="Primeira versão pública consolidada do analisador local de armazenamento da NEXACT."
        eyebrow="0.2.0 Early Access · 2 de outubro de 2026"
        title="Release notes do NEXACT Storage"
      />

      <Section spacing="spacious">
        <PageContainer>
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <Heading as="h2">Destaques da versão</Heading>
              <ul className="mt-6 grid gap-3 text-content-secondary">
                {highlights.map((highlight) => (
                  <li
                    className="rounded-xl border border-slate-200 bg-white p-4"
                    key={highlight}
                  >
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>
            <Card className="p-6">
              <Heading as="h2" size="sm">
                Artefato homologado
              </Heading>
              <Paragraph className="mt-3" size="sm">
                {nexactStorageDownload.fileName}
              </Paragraph>
              <Paragraph className="mt-2" size="sm">
                {nexactStorageDownload.bytes.toLocaleString("pt-BR")} bytes ·
                Windows x64
              </Paragraph>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.15em] text-content-muted">
                SHA-256
              </p>
              <code className="mt-2 block break-all rounded-lg bg-slate-100 p-3 text-xs leading-relaxed text-content-secondary">
                {nexactStorageDownload.sha256}
              </code>
              <LinkButton
                className="mt-5 w-full"
                href={nexactStorageDownload.sha256SumsUrl}
                variant="outline"
              >
                Abrir SHA256SUMS
              </LinkButton>
            </Card>
          </div>
        </PageContainer>
      </Section>
    </>
  );
}

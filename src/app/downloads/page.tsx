import type { Metadata } from "next";

import { DownloadProductCard } from "@/components/downloads/DownloadProductCard";
import { PageContainer } from "@/components/page/PageContainer";
import { PageHero } from "@/components/page/PageHero";
import { PageSchema } from "@/components/seo/PageSchema";
import { Heading } from "@/components/ui/Heading";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import { downloadProducts, nexactCadDownload } from "@/data/downloads";
import { getNexactCadPublicDownloadStats } from "@/server/downloads/public-download-stats";

const description =
  "Central oficial de Downloads da NEXACT: NEXACT PDF, NexactCAD, NEXACT Storage e Vectorizer Early Access para Windows. Confira versões, capacidades e limitações.";

export const metadata: Metadata = {
  title: "Central de Downloads",
  description,
  alternates: { canonical: "/downloads" },
  openGraph: {
    title: "Central de Downloads — NEXACT",
    description,
    type: "website",
    url: "/downloads",
  },
};

export default async function DownloadsPage() {
  const nexactCadStats = await getNexactCadPublicDownloadStats();

  return (
    <>
      <PageSchema
        description={description}
        name="Central de Downloads NEXACT"
        path="/downloads"
        type="CollectionPage"
      />
      <PageHero
        action={
          <LinkButton href="/downloads/nexactcad" size="lg">
            Baixar NexactCAD Early Access <span aria-hidden="true">→</span>
          </LinkButton>
        }
        breadcrumbs={[{ label: "Downloads" }]}
        description="Encontre instaladores oficiais, confira requisitos e consulte o histórico de cada produto em um único lugar."
        eyebrow="Distribuição oficial"
        title="Central de Downloads"
      />

      <Section spacing="spacious">
        <PageContainer>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-700">
                Produtos
              </p>
              <Heading className="mt-3">
                Localize seu produto em segundos.
              </Heading>
              <Paragraph className="mt-3 max-w-2xl">
                Baixe o NEXACT PDF e o NexactCAD, conheça o NEXACT Storage ou
                acesse o instalador específico do Vectorizer Early Access.
                Confira o escopo e as limitações de cada versão.
              </Paragraph>
            </div>
            <p className="rounded-full border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700">
              NexactCAD {nexactCadDownload.version} disponível
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {downloadProducts.map((product) => (
              <DownloadProductCard
                currentDownloadCount={
                  product.name === "NexactCAD"
                    ? nexactCadStats.totalDownloads
                    : undefined
                }
                historyHref={
                  product.name === "NexactCAD"
                    ? nexactCadDownload.downloadHistoryHref
                    : undefined
                }
                key={product.name}
                product={product}
              />
            ))}
          </div>
        </PageContainer>
      </Section>
    </>
  );
}

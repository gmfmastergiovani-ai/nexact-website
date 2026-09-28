import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageSchema } from "@/components/seo/PageSchema";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import { createPageMetadata } from "@/lib/metadata";
import { ToolCatalog } from "@/modules/tools/catalog/ToolCatalog";
import { publishedTools, tools } from "@/modules/tools/catalog/registry";
import { isNexactToolsEnabled } from "@/server/config/feature-flags";

export const dynamic = "force-dynamic";

const description =
  "Ferramentas rápidas para engenharia, arquitetura, topografia, CAD e processamento técnico, com metodologia e privacidade explícitas.";

export function generateMetadata(): Metadata {
  return {
    ...createPageMetadata({
      title: "NEXACT Tools",
      description,
      path: "/tools",
    }),
    robots: {
      index: isNexactToolsEnabled() && publishedTools.length > 0,
      follow: isNexactToolsEnabled() && publishedTools.length > 0,
    },
  };
}

export default function ToolsPage() {
  if (!isNexactToolsEnabled()) notFound();

  return (
    <>
      <PageSchema
        description={description}
        name="NEXACT Tools"
        path="/tools"
        type="CollectionPage"
      />
      <header className="relative overflow-hidden bg-navy-950 py-16 text-white sm:py-20">
        <div
          aria-hidden="true"
          className="surface-grid absolute inset-0 opacity-40"
        />
        <Container className="relative">
          <Badge className="border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
            NEXACT Tools
          </Badge>
          <Heading as="h1" className="mt-5 max-w-4xl text-white" size="lg">
            Ferramentas técnicas rápidas, com contexto e transparência.
          </Heading>
          <Paragraph className="mt-5 max-w-3xl text-slate-300" size="lg">
            Use ferramentas locais e gratuitas ou explore as próximas entregas
            para engenharia, arquitetura, topografia e CAD.
          </Paragraph>
        </Container>
      </header>
      <Section>
        <Container>
          <div className="mb-8 max-w-3xl">
            <Heading as="h2" size="md">
              Catálogo NXT
            </Heading>
            <Paragraph className="mt-3">
              Busque por finalidade, código ou área profissional. Ferramentas
              disponíveis executam localmente; as demais mostram seu estágio com
              clareza.
            </Paragraph>
          </div>
          <ToolCatalog tools={tools} />
        </Container>
      </Section>
    </>
  );
}

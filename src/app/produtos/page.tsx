import type { Metadata } from "next";

import { ProductCatalog } from "@/components/products/ProductCatalog";
import { ProductHero } from "@/components/products/ProductHero";
import { ProductSection } from "@/components/products/ProductSection";
import { PageContainer } from "@/components/page/PageContainer";
import { PageSchema } from "@/components/seo/PageSchema";
import { Heading } from "@/components/ui/Heading";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import { brandAssetIds } from "@/data/brand-assets";
import { products } from "@/data/products";
import { createPageMetadata } from "@/lib/metadata";

const description =
  "Explore o catálogo oficial do Ecossistema Fácil: Agenda Fácil, Rotina Fácil, Checklist Fácil, Inventário Fácil, Obras Fácil, Financeiro Fácil e Fácil One.";

export const metadata: Metadata = createPageMetadata({
  title: "Catálogo de Produtos",
  description,
  path: "/produtos",
  imageAssetId: brandAssetIds.openGraph.products,
});

export default function ProductsPage() {
  const catalogData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Catálogo de Produtos NEXACT",
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: product.name,
      url: `https://nexact.com.br/produtos#${product.slug}`,
    })),
  };

  return (
    <>
      <PageSchema
        description={description}
        name="Catálogo de Produtos NEXACT"
        path="/produtos"
        type="CollectionPage"
      />
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogData) }}
        type="application/ld+json"
      />
      <ProductHero />
      <Section className="bg-white" spacing="compact">
        <PageContainer>
          <div className="grid gap-6 rounded-2xl border border-white/10 bg-navy-950 p-7 text-white shadow-soft sm:p-9 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">
                Commercial Preview
              </p>
              <Heading as="h2" className="mt-3 text-white" size="sm">
                NEXACT Marketing Center
              </Heading>
              <Paragraph className="mt-3 max-w-2xl text-slate-300">
                Criação, campanhas, automação, relacionamento, performance e
                inteligência em uma operação conectada.
              </Paragraph>
            </div>
            <LinkButton href="/marketing-center" size="lg">
              Conhecer o NMC <span aria-hidden="true">→</span>
            </LinkButton>
          </div>
        </PageContainer>
      </Section>
      <ProductSection>
        <ProductCatalog products={products} />
      </ProductSection>
    </>
  );
}

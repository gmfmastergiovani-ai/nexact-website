import type { Metadata } from "next";

import { ProductCatalog } from "@/components/products/ProductCatalog";
import { ProductHero } from "@/components/products/ProductHero";
import { ProductSection } from "@/components/products/ProductSection";
import { PageSchema } from "@/components/seo/PageSchema";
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
      <ProductSection>
        <ProductCatalog products={products} />
      </ProductSection>
    </>
  );
}

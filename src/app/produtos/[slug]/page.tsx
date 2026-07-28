import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DownloadCard } from "@/components/products/DownloadCard";
import { FAQAccordion } from "@/components/products/FAQAccordion";
import { ProductBenefits } from "@/components/products/ProductBenefits";
import { ProductFeatures } from "@/components/products/ProductFeatures";
import { ProductGallery } from "@/components/products/ProductGallery";
import { ProductHeader } from "@/components/products/ProductHeader";
import { ProductPlans } from "@/components/products/ProductPlans";
import { RelatedProducts } from "@/components/products/RelatedProducts";
import { VersionTimeline } from "@/components/products/VersionTimeline";
import { CTASection } from "@/components/page/CTASection";
import { PageContainer } from "@/components/page/PageContainer";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import {
  getProductBySlug,
  getRelatedProducts,
  products,
} from "@/data/products";
import { createPageMetadata } from "@/lib/metadata";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    return createPageMetadata({
      title: "Produto não encontrado",
      description: "Produto NEXACT não encontrado.",
      path: "/produtos",
    });
  }

  return createPageMetadata({
    title: product.name,
    description: product.shortDescription,
    path: `/produtos/${product.slug}`,
  });
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) notFound();

  const relatedProducts = getRelatedProducts(product);
  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: product.name,
    applicationCategory: product.category,
    operatingSystem: product.supportedSystems.join(", "),
    softwareVersion: product.version,
    description: product.shortDescription,
    url: `https://nexact.com.br/produtos/${product.slug}`,
    offers: product.plans.map((plan) => ({
      "@type": "Offer",
      name: plan.name,
      description: plan.description,
      price: "0",
      priceCurrency: "BRL",
      availability: "https://schema.org/PreOrder",
    })),
  };

  return (
    <>
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
        type="application/ld+json"
      />
      <ProductHeader product={product} />

      <Section spacing="spacious">
        <PageContainer>
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <Card className="p-7 sm:p-8">
              <Badge variant="outline">Descrição</Badge>
              <Heading as="h2" className="mt-5" size="md">
                O que é o {product.name}
              </Heading>
              <Paragraph className="mt-4" size="lg">
                {product.longDescription}
              </Paragraph>
              <div className="mt-6 flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </Card>
            <Card className="p-7 sm:p-8">
              <Badge variant="outline">Público-alvo</Badge>
              <ul className="mt-6 space-y-3 text-sm text-content-secondary">
                {product.targetAudience.map((audience) => (
                  <li className="flex gap-3" key={audience}>
                    <span
                      aria-hidden="true"
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-600"
                    />
                    {audience}
                  </li>
                ))}
              </ul>
              <div className="mt-7 border-t border-slate-200 pt-6">
                <p className="text-sm font-semibold text-content-primary">
                  Compatibilidade
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.supportedSystems.map((system) => (
                    <Badge key={system} variant="outline">
                      {system}
                    </Badge>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </PageContainer>
      </Section>

      <Section className="bg-white" spacing="spacious">
        <PageContainer>
          <ProductGallery product={product} />
        </PageContainer>
      </Section>

      <Section spacing="spacious">
        <PageContainer>
          <ProductFeatures product={product} />
        </PageContainer>
      </Section>

      <Section className="bg-white" spacing="spacious">
        <PageContainer>
          <ProductBenefits product={product} />
        </PageContainer>
      </Section>

      <Section spacing="spacious">
        <PageContainer>
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <Heading as="h2" size="md">
                Como funciona
              </Heading>
              <Paragraph className="mt-3">
                Um fluxo simples para demonstrar a jornada principal do produto.
              </Paragraph>
            </div>
            <ol className="grid gap-4 sm:grid-cols-2">
              {product.workflow.map((step, index) => (
                <li
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
                  key={step}
                >
                  <span className="text-sm font-bold text-brand-700">
                    0{index + 1}
                  </span>
                  <p className="mt-2 font-semibold text-content-primary">
                    {step}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </PageContainer>
      </Section>

      <Section className="bg-white" id="downloads" spacing="spacious">
        <PageContainer>
          <Heading as="h2" size="md">
            Downloads e disponibilidade
          </Heading>
          <Paragraph className="mt-3">
            Área preparada para distribuição futura em Android, iOS, Web,
            Windows, macOS e Linux.
          </Paragraph>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {product.downloads.map((download) => (
              <DownloadCard download={download} key={download.label} />
            ))}
          </div>
        </PageContainer>
      </Section>

      <Section spacing="spacious">
        <PageContainer>
          <ProductPlans product={product} />
        </PageContainer>
      </Section>

      <Section className="bg-white" spacing="spacious">
        <PageContainer>
          <div className="grid gap-12 lg:grid-cols-2">
            <VersionTimeline updates={product.updateHistory} />
            <FAQAccordion items={product.faq} />
          </div>
        </PageContainer>
      </Section>

      <Section spacing="spacious">
        <PageContainer>
          <CTASection
            title={`Quer conhecer o ${product.name}?`}
            description="A página já está preparada para distribuição, licenciamento e downloads reais em etapas futuras. Por enquanto, fale com a NEXACT para acompanhar a evolução."
            actionHref="/contato"
            actionLabel="Entrar em contato"
          />
        </PageContainer>
      </Section>

      <Section className="bg-white" spacing="spacious">
        <PageContainer>
          <RelatedProducts products={relatedProducts} />
        </PageContainer>
      </Section>
    </>
  );
}

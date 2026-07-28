import type { Metadata } from "next";

import { brandAssetIds } from "@/data/brand-assets";
import { BenefitsSection } from "@/components/marketing/BenefitsSection";
import { BetaSection } from "@/components/marketing/BetaSection";
import { DifferentialsSection } from "@/components/marketing/DifferentialsSection";
import { FinalCtaSection } from "@/components/marketing/FinalCtaSection";
import { HeroSection } from "@/components/marketing/HeroSection";
import { HowItWorksSection } from "@/components/marketing/HowItWorksSection";
import { MetricsSection } from "@/components/marketing/MetricsSection";
import { ProductsSection } from "@/components/marketing/ProductsSection";
import { resolveMetadataImage } from "@/lib/assets";

const homeOgImage = resolveMetadataImage(brandAssetIds.openGraph.home);

export const metadata: Metadata = {
  title: "Tecnologia inteligente para resultados reais",
  description:
    "A NEXACT cria aplicativos inteligentes para produtividade, engenharia, inspeções, gestão e automação de processos.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "NEXACT — Tecnologia inteligente para resultados reais",
    description:
      "Aplicativos inteligentes para transformar processos complexos em fluxos digitais simples, seguros e mensuráveis.",
    locale: "pt_BR",
    siteName: "NEXACT",
    type: "website",
    url: "/",
    images: homeOgImage
      ? [{ url: homeOgImage, width: 1200, height: 630 }]
      : undefined,
  },
  twitter: {
    card: "summary_large_image",
    title: "NEXACT — Tecnologia inteligente para resultados reais",
    description:
      "Aplicativos inteligentes para transformar processos complexos em fluxos digitais simples, seguros e mensuráveis.",
    images: homeOgImage ? [homeOgImage] : undefined,
  },
};

export default function HomePage() {
  const organizationData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "NEXACT",
    url: "https://nexact.com.br",
    description:
      "Empresa de tecnologia especializada em aplicativos inteligentes para produtividade, engenharia, inspeções, gestão e automação de processos.",
  };

  return (
    <>
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationData) }}
        type="application/ld+json"
      />
      <HeroSection />
      <DifferentialsSection />
      <ProductsSection />
      <HowItWorksSection />
      <BenefitsSection />
      <MetricsSection />
      <BetaSection />
      <FinalCtaSection />
    </>
  );
}

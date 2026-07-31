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
  title: "NexactCAD Beta — Download oficial e novidades",
  description:
    "Conheça e baixe o NexactCAD Beta para Windows no portal oficial da NEXACT. Consulte o status dos produtos e envie seu feedback.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "NexactCAD Beta — Portal oficial NEXACT",
    description:
      "Baixe o NexactCAD Beta, conheça o software e participe da evolução do produto com seu feedback.",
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
    title: "NexactCAD Beta — Portal oficial NEXACT",
    description:
      "Baixe o NexactCAD Beta, conheça o software e participe da evolução do produto com seu feedback.",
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
      "Portal oficial do NexactCAD Beta e dos produtos digitais do ecossistema NEXACT.",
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

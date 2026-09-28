import type { Metadata, Viewport } from "next";

import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { brandAssetIds } from "@/data/brand-assets";
import { resolveMetadataImage } from "@/lib/assets";

import "./globals.css";

const defaultOgImage = resolveMetadataImage(brandAssetIds.openGraph.default);
const faviconIco = resolveMetadataImage(brandAssetIds.favicon.ico);
const faviconSvg = resolveMetadataImage(brandAssetIds.favicon.svg);
const appleTouchIcon = resolveMetadataImage(brandAssetIds.icon.appleTouch);

export const metadata: Metadata = {
  metadataBase: new URL("https://nexact.com.br"),
  title: {
    default: "NEXACT — Tecnologia inteligente para resultados reais",
    template: "%s | NEXACT",
  },
  description:
    "Ecossistema Fácil da NEXACT: aplicativos para agenda, rotina, checklists, inventário, obras, financeiro e serviços conectados.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      ...(faviconIco ? [{ url: faviconIco }] : []),
      ...(faviconSvg ? [{ url: faviconSvg, type: "image/svg+xml" }] : []),
    ],
    apple: appleTouchIcon ? [{ url: appleTouchIcon }] : undefined,
  },
  openGraph: {
    description:
      "Ecossistema Fácil da NEXACT: aplicativos para agenda, rotina, checklists, inventário, obras, financeiro e serviços conectados.",
    locale: "pt_BR",
    siteName: "NEXACT",
    title: "NEXACT — Tecnologia inteligente para resultados reais",
    type: "website",
    images: defaultOgImage
      ? [{ url: defaultOgImage, width: 1200, height: 630 }]
      : undefined,
  },
  twitter: {
    card: "summary_large_image",
    description:
      "Ecossistema Fácil da NEXACT: aplicativos para agenda, rotina, checklists, inventário, obras, financeiro e serviços conectados.",
    images: defaultOgImage ? [defaultOgImage] : undefined,
    title: "NEXACT — Tecnologia inteligente para resultados reais",
  },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#071426",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="flex min-h-screen flex-col bg-surface text-content-primary antialiased">
        <a className="skip-link" href="#conteudo-principal">
          Ir para o conteúdo principal
        </a>
        <Header />
        <main id="conteudo-principal" className="flex-1" tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { bdDeployment, bdAssetUrl, bdAbsoluteUrl } from "./deployment";
export const bdMetadata: Metadata = {
  metadataBase: bdDeployment.publicOrigin
    ? new URL(bdDeployment.publicOrigin)
    : undefined,
  title: {
    absolute: "Beyond Discovery — A descoberta é apenas o começo.",
    template: "%s | Beyond Discovery",
  },
  description:
    "Experiências físicas de exploração, interpretação e descoberta. Um arquivo digital para apoiar sua expedição.",
  robots: { index: false, follow: false },
  manifest: null,
  icons: { icon: bdAssetUrl("mark.svg"), apple: [] },
  openGraph: {
    title: "BEYOND DISCOVERY",
    siteName: bdDeployment.brandName,
    description: "A descoberta é apenas o começo.",
    images: [],
    ...(bdDeployment.publicOrigin ? { url: bdAbsoluteUrl() } : {}),
  },
  twitter: {
    card: "summary",
    title: "BEYOND DISCOVERY",
    description: "A descoberta é apenas o começo.",
    images: [],
  },
};
// No future canonical is published. Route canonicals can be enabled after domain activation.
export const bdViewport: Viewport = {
  themeColor: "#1c211f",
  colorScheme: "light",
};

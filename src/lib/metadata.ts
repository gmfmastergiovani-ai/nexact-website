import type { Metadata } from "next";

import { brandAssetIds } from "@/data/brand-assets";
import { resolveMetadataImage } from "@/lib/assets";

type PageMetadataInput = {
  description: string;
  imageAssetId?: string;
  path: string;
  title: string;
};

export function createPageMetadata({
  description,
  imageAssetId = brandAssetIds.openGraph.default,
  path,
  title,
}: PageMetadataInput): Metadata {
  const image = resolveMetadataImage(imageAssetId);
  const images = image ? [{ url: image, width: 1200, height: 630 }] : undefined;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | NEXACT`,
      description,
      locale: "pt_BR",
      siteName: "NEXACT",
      type: "website",
      url: path,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | NEXACT`,
      description,
      images: image ? [image] : undefined,
    },
  };
}

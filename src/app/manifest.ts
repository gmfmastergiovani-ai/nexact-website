import type { MetadataRoute } from "next";

import { brandAssetIds } from "@/data/brand-assets";
import { getRegisteredAssetPath } from "@/lib/assets";

export default function manifest(): MetadataRoute.Manifest {
  const icon192 = getRegisteredAssetPath(brandAssetIds.pwa.icon192);
  const icon512 = getRegisteredAssetPath(brandAssetIds.pwa.icon512);
  const maskable512 = getRegisteredAssetPath(brandAssetIds.pwa.maskable512);

  return {
    name: "NEXACT",
    short_name: "NEXACT",
    description:
      "Ecossistema Fácil da NEXACT: aplicativos para agenda, rotina, checklists, inventário, obras, financeiro e serviços conectados.",
    start_url: "/",
    display: "standalone",
    background_color: "#071426",
    theme_color: "#071426",
    icons: [
      ...(icon192
        ? [{ src: icon192, sizes: "192x192", type: "image/png" }]
        : []),
      ...(icon512
        ? [{ src: icon512, sizes: "512x512", type: "image/png" }]
        : []),
      ...(maskable512
        ? [
            {
              src: maskable512,
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable" as const,
            },
          ]
        : []),
    ],
  };
}

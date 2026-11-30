import type { MetadataRoute } from "next";

import { publishedTools } from "@/modules/tools/catalog/registry";
import { isNexactToolsEnabled } from "@/server/config/feature-flags";

export default function robots(): MetadataRoute.Robots {
  const toolsArePublic = isNexactToolsEnabled() && publishedTools.length > 0;

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/cliente",
          "/dashboard",
          "/login",
          ...(toolsArePublic ? [] : ["/tools"]),
        ],
      },
    ],
    sitemap: "https://nexact.com.br/sitemap.xml",
  };
}

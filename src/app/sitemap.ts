import type { MetadataRoute } from "next";

import { blogPosts } from "@/data/blog";
import { products } from "@/data/products";
import { toolCategories } from "@/modules/tools/catalog/categories";
import { publishedTools } from "@/modules/tools/catalog/registry";
import { isNexactToolsEnabled } from "@/server/config/feature-flags";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://nexact.com.br";
  const routes = [
    "",
    "/produtos",
    "/downloads",
    "/downloads/nexact-pdf",
    "/downloads/nexactcad",
    "/downloads/nexact-storage",
    "/downloads/nexactcad-vectorizer",
    "/compatibilidade/dwg",
    "/nexactcad",
    "/marketing-center",
    "/solucoes",
    "/blog",
    "/feedback-beta",
    "/sobre",
    "/contato",
    "/privacidade",
    "/termos",
    "/desenvolvedores",
    "/desenvolvedores/api",
    "/desenvolvedores/guias",
    "/desenvolvedores/arquitetura",
  ];
  const toolsEnabled = isNexactToolsEnabled();
  const publishedCategories = new Set(
    publishedTools.map((tool) => tool.category),
  );
  const toolRoutes =
    toolsEnabled && publishedTools.length > 0
      ? [
          {
            url: `${baseUrl}/tools`,
            lastModified: new Date(),
            changeFrequency: "weekly" as const,
            priority: 0.85,
          },
          ...toolCategories
            .filter((category) => publishedCategories.has(category.slug))
            .map((category) => ({
              url: `${baseUrl}/tools/categoria/${category.slug}`,
              lastModified: new Date(),
              changeFrequency: "monthly" as const,
              priority: 0.75,
            })),
          ...publishedTools.map((tool) => ({
            url: `${baseUrl}/tools/${tool.slug}`,
            lastModified: new Date(),
            changeFrequency: "monthly" as const,
            priority: 0.8,
          })),
        ]
      : [];

  return [
    ...routes.map((route) => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
      changeFrequency:
        route === "" ? ("weekly" as const) : ("monthly" as const),
      priority: route === "" ? 1 : 0.8,
    })),
    ...blogPosts.map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...products.map((product) => ({
      url: `${baseUrl}/produtos/${product.slug}`,
      lastModified: new Date(product.lastUpdated),
      changeFrequency: "monthly" as const,
      priority: product.featured ? 0.85 : 0.75,
    })),
    ...toolRoutes,
  ];
}

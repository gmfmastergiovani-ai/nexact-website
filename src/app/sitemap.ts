import type { MetadataRoute } from "next";

import { blogPosts } from "@/data/blog";
import { products } from "@/data/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://nexact.com.br";
  const routes = [
    "",
    "/produtos",
    "/downloads",
    "/downloads/nexactcad",
    "/downloads/nexactcad-vectorizer",
    "/compatibilidade/dwg",
    "/nexactcad",
    "/marketing-center",
    "/solucoes",
    "/blog",
    "/feedback-beta",
    "/founders",
    "/sobre",
    "/contato",
    "/privacidade",
    "/termos",
    "/desenvolvedores",
    "/desenvolvedores/api",
    "/desenvolvedores/guias",
    "/desenvolvedores/arquitetura",
  ];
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
  ];
}

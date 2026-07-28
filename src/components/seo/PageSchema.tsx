type PageSchemaProps = {
  description: string;
  name: string;
  path: string;
  type?: "AboutPage" | "Blog" | "ContactPage" | "CollectionPage" | "WebPage";
};

export function PageSchema({
  description,
  name,
  path,
  type = "WebPage",
}: PageSchemaProps) {
  const data = {
    "@context": "https://schema.org",
    "@type": type,
    name,
    description,
    url: `https://nexact.com.br${path}`,
    isPartOf: {
      "@type": "WebSite",
      name: "NEXACT",
      url: "https://nexact.com.br",
    },
  };

  return (
    <script
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
      type="application/ld+json"
    />
  );
}

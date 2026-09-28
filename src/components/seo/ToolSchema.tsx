type ToolSchemaProps = {
  description: string;
  features: readonly string[];
  name: string;
  path: string;
};

export function ToolSchema({
  description,
  features,
  name,
  path,
}: ToolSchemaProps) {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    applicationCategory: "EngineeringApplication",
    browserRequirements: "Requires JavaScript",
    description,
    featureList: features,
    isAccessibleForFree: true,
    name,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "BRL",
    },
    operatingSystem: "Any",
    url: `https://nexact.com.br${path}`,
  };

  return (
    <script
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
      type="application/ld+json"
    />
  );
}

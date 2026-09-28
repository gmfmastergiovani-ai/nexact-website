import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Breadcrumb } from "@/components/navigation/Breadcrumb";
import { PageSchema } from "@/components/seo/PageSchema";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import { createPageMetadata } from "@/lib/metadata";
import { getToolCategory } from "@/modules/tools/catalog/categories";
import { ToolCatalog } from "@/modules/tools/catalog/ToolCatalog";
import {
  getToolsByCategory,
  publishedTools,
} from "@/modules/tools/catalog/registry";
import { isNexactToolsEnabled } from "@/server/config/feature-flags";

export const dynamic = "force-dynamic";

type ToolCategoryPageProps = {
  params: Promise<{ categoria: string }>;
};

export async function generateMetadata({
  params,
}: ToolCategoryPageProps): Promise<Metadata> {
  const { categoria } = await params;
  const category = getToolCategory(categoria);
  const path = category ? `/tools/categoria/${category.slug}` : "/tools";
  return {
    ...createPageMetadata({
      title: category
        ? `${category.label} — NEXACT Tools`
        : "Categoria não encontrada",
      description:
        category?.description ?? "Categoria do NEXACT Tools não encontrada.",
      path,
    }),
    robots: {
      index: Boolean(
        category &&
        isNexactToolsEnabled() &&
        publishedTools.some((tool) => tool.category === category.slug),
      ),
      follow: Boolean(
        category &&
        isNexactToolsEnabled() &&
        publishedTools.some((tool) => tool.category === category.slug),
      ),
    },
  };
}

export default async function ToolCategoryPage({
  params,
}: ToolCategoryPageProps) {
  if (!isNexactToolsEnabled()) notFound();
  const { categoria } = await params;
  const category = getToolCategory(categoria);
  if (!category) notFound();
  const categoryTools = getToolsByCategory(category.slug);

  return (
    <>
      <PageSchema
        description={category.description}
        name={`${category.label} — NEXACT Tools`}
        path={`/tools/categoria/${category.slug}`}
        type="CollectionPage"
      />
      <header className="bg-navy-950 py-12 text-white sm:py-16">
        <Container>
          <Breadcrumb
            inverse
            items={[
              { href: "/tools", label: "NEXACT Tools" },
              { label: category.label },
            ]}
          />
          <Heading as="h1" className="mt-8 text-white" size="lg">
            {category.label}
          </Heading>
          <Paragraph className="mt-4 max-w-3xl text-slate-300" size="lg">
            {category.description} Consulte ferramentas disponíveis e próximas
            entregas desta categoria.
          </Paragraph>
        </Container>
      </header>
      <Section>
        <Container>
          <ToolCatalog initialCategory={category.slug} tools={categoryTools} />
        </Container>
      </Section>
    </>
  );
}

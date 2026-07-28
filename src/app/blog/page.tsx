import type { Metadata } from "next";
import Link from "next/link";

import { PageContainer } from "@/components/page/PageContainer";
import { PageHeader } from "@/components/page/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import { PageSchema } from "@/components/seo/PageSchema";
import { blogPosts } from "@/data/blog";
import { createPageMetadata } from "@/lib/metadata";

const description =
  "Conteúdo NEXACT sobre o Ecossistema Fácil, produtividade, operações digitais, segurança e evolução de produtos SaaS.";
export const metadata: Metadata = createPageMetadata({
  title: "Blog",
  description,
  path: "/blog",
});

export default function BlogPage() {
  return (
    <>
      <PageSchema
        description={description}
        name="Blog NEXACT"
        path="/blog"
        type="Blog"
      />
      <PageHeader
        breadcrumbs={[{ label: "Blog" }]}
        eyebrow="Conhecimento aplicado"
        title="Conteúdo para operações mais inteligentes."
        description="Artigos, guias e aprendizados sobre o Ecossistema Fácil, aplicativos conectados, operação digital, segurança e evolução de produtos SaaS."
      />
      <Section spacing="spacious">
        <PageContainer>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {blogPosts.map((post) => (
              <article key={post.slug}>
                <Card className="group flex h-full flex-col">
                  <div>
                    <Badge>{post.category}</Badge>
                    <Heading as="h2" className="mt-5" size="sm">
                      <Link
                        className="transition group-hover:text-brand-700"
                        href={`/blog/${post.slug}`}
                      >
                        {post.title}
                      </Link>
                    </Heading>
                    <Paragraph className="mt-3">{post.excerpt}</Paragraph>
                  </div>
                  <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-content-muted">
                    <span>{post.date}</span>
                    <span>{post.readingTime}</span>
                  </div>
                </Card>
              </article>
            ))}
          </div>
        </PageContainer>
      </Section>
    </>
  );
}

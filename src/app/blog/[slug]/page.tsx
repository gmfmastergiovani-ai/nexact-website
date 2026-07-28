import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Breadcrumb } from "@/components/navigation/Breadcrumb";
import { PageContainer } from "@/components/page/PageContainer";
import { Badge } from "@/components/ui/Badge";
import { Heading } from "@/components/ui/Heading";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import { blogPosts, findBlogPost } from "@/data/blog";
import { createPageMetadata } from "@/lib/metadata";

type BlogPostPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = findBlogPost(slug);
  if (!post) return {};
  return createPageMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
  });
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = findBlogPost(slug);
  if (!post) notFound();

  const articleData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    url: `https://nexact.com.br/blog/${post.slug}`,
    publisher: { "@type": "Organization", name: "NEXACT" },
  };

  return (
    <>
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleData) }}
        type="application/ld+json"
      />
      <article>
        <header className="bg-navy-950 py-14 text-white sm:py-18 lg:py-22">
          <PageContainer size="narrow">
            <Breadcrumb
              inverse
              items={[{ href: "/blog", label: "Blog" }, { label: post.title }]}
            />
            <Badge className="mt-8 border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
              {post.category}
            </Badge>
            <Heading as="h1" className="mt-5 text-white" size="lg">
              {post.title}
            </Heading>
            <Paragraph className="mt-5 text-slate-300" size="lg">
              {post.excerpt}
            </Paragraph>
            <div className="mt-6 flex gap-4 text-sm text-slate-400">
              <span>{post.date}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readingTime}</span>
            </div>
          </PageContainer>
        </header>
        <Section spacing="spacious">
          <PageContainer size="narrow">
            <div className="space-y-6 text-lg leading-relaxed text-content-secondary">
              <p>
                Este artigo faz parte da estrutura editorial inicial da NEXACT.
                O conteúdo completo será produzido e revisado em uma próxima
                etapa do projeto.
              </p>
              <p>
                A base já está preparada para autoria, categorias, datas de
                revisão, leitura confortável e dados estruturados.
              </p>
            </div>
            <div className="mt-10 border-t border-slate-200 pt-8">
              <LinkButton href="/blog" variant="outline">
                ← Voltar ao blog
              </LinkButton>
            </div>
          </PageContainer>
        </Section>
      </article>
    </>
  );
}

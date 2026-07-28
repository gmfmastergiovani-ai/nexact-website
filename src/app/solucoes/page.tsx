import type { Metadata } from "next";

import { solutionSegments } from "@/data/institutional";
import { LineIcon } from "@/components/marketing/LineIcon";
import { CTASection } from "@/components/page/CTASection";
import { PageContainer } from "@/components/page/PageContainer";
import { PageHero } from "@/components/page/PageHero";
import { SectionTitle } from "@/components/page/SectionTitle";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { IconBox } from "@/components/ui/IconBox";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import { PageSchema } from "@/components/seo/PageSchema";
import { createPageMetadata } from "@/lib/metadata";

const description =
  "Soluções digitais NEXACT organizadas pelo Ecossistema Fácil, seus aplicativos, pacotes comerciais e o serviço Fácil One.";

export const metadata: Metadata = createPageMetadata({
  title: "Soluções",
  description,
  path: "/solucoes",
});

export default function SolutionsPage() {
  return (
    <>
      <PageSchema
        description={description}
        name="Soluções NEXACT"
        path="/solucoes"
        type="CollectionPage"
      />
      <PageHero
        breadcrumbs={[{ label: "Soluções" }]}
        eyebrow="Tecnologia aplicada"
        title="Soluções digitais conectadas pelo Ecossistema Fácil."
        description="A NEXACT organiza aplicativos individuais, pacotes Fácil Life e Fácil Pro, planos Fácil Plus, Fácil Max e Fácil 360, além do serviço Fácil One."
        action={
          <LinkButton href="/produtos" size="lg">
            Explorar produtos
          </LinkButton>
        }
      />
      <Section spacing="spacious">
        <PageContainer>
          <SectionTitle
            eyebrow="Áreas de atuação"
            title="Uma arquitetura comercial preparada para crescer"
            description="Cada operação pode começar com um aplicativo individual e evoluir para pacotes, ecossistemas e serviços conectados conforme amadurece."
          />
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {solutionSegments.map((segment) => (
              <Card
                className="group relative overflow-hidden p-7 sm:p-8"
                interactive
                key={segment.title}
              >
                <div
                  aria-hidden="true"
                  className="absolute -right-16 -top-16 size-48 rounded-full bg-cyan-400/5 transition duration-500 group-hover:scale-125"
                />
                <div className="relative flex flex-col gap-6 md:flex-row">
                  <IconBox className="shrink-0 group-hover:border-cyan-200 group-hover:bg-cyan-50 group-hover:text-cyan-700">
                    <LineIcon className="size-6" name={segment.icon} />
                  </IconBox>
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Heading as="h2" size="sm">
                        {segment.title}
                      </Heading>
                      <Badge variant="outline">Segmento</Badge>
                    </div>
                    <Paragraph className="mt-3">
                      {segment.description}
                    </Paragraph>
                    <div className="mt-6 grid gap-5 sm:grid-cols-2">
                      <div>
                        <p className="text-sm font-semibold text-content-primary">
                          Benefícios
                        </p>
                        <ul className="mt-3 space-y-2 text-sm text-content-secondary">
                          {segment.benefits.map((benefit) => (
                            <li className="flex gap-2" key={benefit}>
                              <span
                                aria-hidden="true"
                                className="mt-1 grid size-4 shrink-0 place-items-center rounded-full bg-success-50 text-[0.625rem] text-success-700"
                              >
                                ✓
                              </span>
                              {benefit}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-content-primary">
                          Exemplos de aplicação
                        </p>
                        <ul className="mt-3 space-y-2 text-sm text-content-secondary">
                          {segment.examples.map((example) => (
                            <li className="flex gap-2" key={example}>
                              <span
                                aria-hidden="true"
                                className="mt-2 size-1.5 shrink-0 rounded-full bg-cyan-500"
                              />
                              {example}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-16">
            <CTASection
              title="Seu processo merece uma solução clara, segura e escalável."
              description="Conte o que hoje gera retrabalho, risco ou falta de visibilidade. A NEXACT ajuda a identificar o caminho digital mais simples para começar."
              actionLabel="Conversar sobre soluções"
            />
          </div>
        </PageContainer>
      </Section>
    </>
  );
}

import type { Metadata } from "next";

import { aboutCommitments, companyProfile } from "@/data/institutional";
import { LineIcon } from "@/components/marketing/LineIcon";
import { CTASection } from "@/components/page/CTASection";
import { FeatureGrid } from "@/components/page/FeatureGrid";
import { PageContainer } from "@/components/page/PageContainer";
import { PageHeader } from "@/components/page/PageHeader";
import { SectionTitle } from "@/components/page/SectionTitle";
import { Timeline } from "@/components/page/Timeline";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import { PageSchema } from "@/components/seo/PageSchema";
import { createPageMetadata } from "@/lib/metadata";

const description =
  "Conheça a história, missão, visão, valores e compromissos da NEXACT com inovação, segurança e evolução contínua.";
export const metadata: Metadata = createPageMetadata({
  title: "Sobre",
  description,
  path: "/sobre",
});

const values = [
  {
    title: "Simplicidade",
    description:
      "Transformamos processos complexos em experiências claras, para que tecnologia seja apoio — não obstáculo.",
    icon: <LineIcon className="size-6" name="spark" />,
  },
  {
    title: "Precisão",
    description:
      "Cada detalhe visual, fluxo e decisão técnica deve aumentar a confiança na execução.",
    icon: <LineIcon className="size-6" name="search" />,
  },
  {
    title: "Segurança",
    description:
      "Proteção, privacidade e responsabilidade fazem parte do produto desde o primeiro desenho.",
    icon: <LineIcon className="size-6" name="shield" />,
  },
  {
    title: "Evolução",
    description:
      "Escutar, medir, aprender e melhorar continuamente é parte essencial do nosso método.",
    icon: <LineIcon className="size-6" name="refresh" />,
  },
  {
    title: "Resultado",
    description:
      "Software só tem valor quando reduz ruído, melhora decisões e entrega impacto concreto.",
    icon: <LineIcon className="size-6" name="chart" />,
  },
  {
    title: "Proximidade",
    description:
      "Produtos melhores nascem da compreensão profunda do contexto, da rotina e do usuário.",
    icon: <LineIcon className="size-6" name="message" />,
  },
] as const;

export default function AboutPage() {
  return (
    <>
      <PageSchema
        description={description}
        name="Sobre a NEXACT"
        path="/sobre"
        type="AboutPage"
      />
      <PageHeader
        breadcrumbs={[{ label: "Sobre" }]}
        eyebrow="Quem somos"
        title="Uma empresa de tecnologia construída para resolver processos reais."
        description={`${companyProfile.description} ${companyProfile.positioning}`}
      />
      <Section spacing="spacious">
        <PageContainer>
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <SectionTitle
              eyebrow="Nossa história"
              title="A NEXACT nasce onde processos precisam de clareza"
              description="A origem da NEXACT está na observação de rotinas críticas que dependiam de papel, planilhas dispersas, comunicação fragmentada e pouca visibilidade sobre resultados."
            />
            <Timeline
              items={[
                {
                  title: "O problema observado",
                  description:
                    "Empresas e profissionais precisavam executar melhor, mas as ferramentas disponíveis não conversavam com a realidade operacional.",
                },
                {
                  title: "A visão de produto",
                  description:
                    "Unir arquitetura de software, design de experiência e pensamento operacional em aplicativos simples, seguros e evolutivos.",
                },
                {
                  title: "O ecossistema NEXACT",
                  description:
                    "Criar o Ecossistema Fácil com aplicativos individuais, pacotes comerciais e o serviço Fácil One como base de conta, nuvem, histórico e licenciamento.",
                },
                {
                  title: "O próximo ciclo",
                  description:
                    "Evoluir a plataforma com feedback beta, dados reais e recursos inteligentes, sem perder simplicidade e confiança.",
                },
              ]}
            />
          </div>
        </PageContainer>
      </Section>
      <Section className="bg-white" spacing="spacious">
        <PageContainer>
          <div className="grid gap-5 md:grid-cols-2">
            <Card className="p-8" variant="primary">
              <p className="text-sm font-bold uppercase tracking-wider text-brand-700">
                Missão
              </p>
              <Heading as="h2" className="mt-4" size="sm">
                Simplificar processos complexos com aplicativos inteligentes.
              </Heading>
              <Paragraph className="mt-4">
                Ajudamos organizações e profissionais a executar com mais
                clareza, reduzir falhas e conectar agenda, rotina, checklists,
                inventário, obras e financeiro em uma experiência mensurável.
              </Paragraph>
            </Card>
            <Card className="p-8" variant="secondary">
              <p className="text-sm font-bold uppercase tracking-wider text-cyan-300">
                Visão
              </p>
              <Heading as="h2" className="mt-4 text-white" size="sm">
                Ser referência em software inteligente para operações modernas.
              </Heading>
              <Paragraph className="mt-4 text-slate-300">
                Queremos construir um ecossistema de produtos confiáveis,
                elegantes e escaláveis, com Fácil Life, Fácil Pro, Fácil Plus,
                Fácil Max, Fácil 360 e Fácil One acompanhando empresas em
                diferentes estágios de maturidade digital.
              </Paragraph>
            </Card>
          </div>
        </PageContainer>
      </Section>
      <Section spacing="spacious">
        <PageContainer>
          <SectionTitle
            eyebrow="Nossos valores"
            title="Princípios que orientam cada decisão"
            description="Do primeiro wireframe à operação em produção, cada produto NEXACT é guiado por princípios simples, porém inegociáveis."
          />
          <div className="mt-10">
            <FeatureGrid items={values} />
          </div>
        </PageContainer>
      </Section>
      <Section className="bg-white" id="filosofia" spacing="spacious">
        <PageContainer>
          <div className="grid gap-10 lg:grid-cols-2">
            <SectionTitle
              eyebrow="Nossa filosofia"
              title="Software deve desaparecer atrás de um trabalho melhor."
              description="A NEXACT acredita que tecnologia madura não precisa ser barulhenta. Ela deve organizar, proteger, acelerar e orientar — sempre respeitando o tempo, o contexto e a inteligência das pessoas."
            />
            <SectionTitle
              eyebrow="Nossa tecnologia"
              title="Uma base modular para produtos que crescem"
              description="A plataforma é pensada para evolução: componentes reutilizáveis, design system consistente, performance, acessibilidade, SEO e arquitetura preparada para integrações futuras."
            />
          </div>
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {aboutCommitments.map((item) => (
              <Card className="p-7" interactive key={item.title}>
                <LineIcon className="size-7 text-brand-700" name={item.icon} />
                <Heading as="h3" className="mt-5" size="sm">
                  {item.title}
                </Heading>
                <Paragraph className="mt-3">{item.description}</Paragraph>
              </Card>
            ))}
          </div>
          <div className="mt-14">
            <CTASection
              title="Pronto para transformar um processo em produto digital?"
              description="Conheça o catálogo NEXACT ou converse conosco sobre o desafio operacional que sua equipe precisa resolver."
              actionLabel="Falar com a NEXACT"
            />
          </div>
        </PageContainer>
      </Section>
    </>
  );
}

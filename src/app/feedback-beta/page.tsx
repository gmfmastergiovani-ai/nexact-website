import type { Metadata } from "next";

import { LineIcon } from "@/components/marketing/LineIcon";
import { CTASection } from "@/components/page/CTASection";
import { FeatureGrid } from "@/components/page/FeatureGrid";
import { PageContainer } from "@/components/page/PageContainer";
import { PageHero } from "@/components/page/PageHero";
import { SectionTitle } from "@/components/page/SectionTitle";
import { Timeline } from "@/components/page/Timeline";
import { LinkButton } from "@/components/ui/LinkButton";
import { Section } from "@/components/ui/Section";
import { PageSchema } from "@/components/seo/PageSchema";
import { createPageMetadata } from "@/lib/metadata";

const description =
  "Participe do programa Beta NEXACT e ajude a evoluir os aplicativos do Ecossistema Fácil e o serviço Fácil One.";
export const metadata: Metadata = createPageMetadata({
  title: "Feedback Beta",
  description,
  path: "/feedback-beta",
});

const benefits = [
  {
    title: "Acesso antecipado",
    description:
      "Conheça aplicativos, fluxos e melhorias antes do lançamento público.",
    icon: <LineIcon className="size-6" name="spark" />,
  },
  {
    title: "Influência real",
    description:
      "Seu contexto ajuda a priorizar recursos úteis para operações reais.",
    icon: <LineIcon className="size-6" name="message" />,
  },
  {
    title: "Evolução conjunta",
    description:
      "Acompanhe como feedbacks se transformam em evolução de produto.",
    icon: <LineIcon className="size-6" name="refresh" />,
  },
] as const;

const steps = [
  {
    title: "Demonstre interesse",
    description: "Entre em contato e conte quais desafios deseja resolver.",
  },
  {
    title: "Receba o convite",
    description:
      "Quando houver um programa compatível, enviaremos as orientações.",
  },
  {
    title: "Teste em seu contexto",
    description:
      "Use o produto em cenários reais, com transparência sobre o estágio beta.",
  },
  {
    title: "Compartilhe sua experiência",
    description:
      "Relate sugestões, dificuldades e resultados pelos canais oficiais.",
  },
] as const;

export default function FeedbackBetaPage() {
  return (
    <>
      <PageSchema
        description={description}
        name="Programa Beta NEXACT"
        path="/feedback-beta"
      />
      <PageHero
        breadcrumbs={[{ label: "Feedback Beta" }]}
        eyebrow="Construa conosco"
        title="Ajude a evoluir o Ecossistema Fácil."
        description="O programa Beta aproxima a NEXACT de empresas e profissionais que desejam testar aplicativos em evolução, validar pacotes comerciais e contribuir para produtos mais úteis, seguros e inteligentes."
        action={
          <LinkButton
            href="mailto:contato@nexact.com.br?subject=Programa%20Beta%20NEXACT"
            size="lg"
          >
            Quero participar
          </LinkButton>
        }
      />
      <Section spacing="spacious">
        <PageContainer>
          <SectionTitle
            eyebrow="Benefícios"
            title="Mais que testar: participar da construção"
            description="Uma relação transparente, colaborativa e orientada a valor real — sem promessas vagas e sem funcionalidades invisíveis."
          />
          <div className="mt-10">
            <FeatureGrid items={benefits} />
          </div>
        </PageContainer>
      </Section>
      <Section className="bg-white" spacing="spacious">
        <PageContainer>
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <SectionTitle
              eyebrow="Como participar"
              title="Um processo simples e cuidadoso"
              description="O centro funcional de feedback será implementado em etapa futura. Neste momento, a participação começa por contato direto e curadoria de contexto."
            />
            <Timeline items={steps} />
          </div>
        </PageContainer>
      </Section>
      <Section>
        <PageContainer>
          <CTASection
            title="Sua perspectiva pode mudar o próximo lançamento."
            description="Participe do programa beta e ajude a NEXACT a evoluir Agenda Fácil, Rotina Fácil, Checklist Fácil, Inventário Fácil, Obras Fácil, Financeiro Fácil e Fácil One."
            actionHref="mailto:contato@nexact.com.br?subject=Programa%20Beta%20NEXACT"
            actionLabel="Participar do Beta"
          />
        </PageContainer>
      </Section>
    </>
  );
}

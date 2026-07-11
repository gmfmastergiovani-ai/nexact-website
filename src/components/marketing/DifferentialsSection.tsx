import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { IconBox } from "@/components/ui/IconBox";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import { landingContent } from "@/data/landing";

import { LineIcon } from "./LineIcon";
import { MotionReveal } from "./MotionReveal";
import { SectionIntro } from "./SectionIntro";

export function DifferentialsSection() {
  return (
    <Section id="diferenciais" spacing="spacious">
      <Container>
        <MotionReveal>
          <SectionIntro
            align="center"
            eyebrow="Por que NEXACT"
            title="Maturidade técnica com simplicidade de uso."
            description="Cada decisão de produto combina arquitetura, design, segurança e performance para gerar valor desde o primeiro uso."
          />
        </MotionReveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {landingContent.differentiators.map((item, index) => (
            <MotionReveal delay={index * 0.05} key={item.title}>
              <Card className="group h-full p-6 hover:bg-white" interactive>
                <IconBox className="transition duration-250 group-hover:border-cyan-200 group-hover:bg-cyan-50 group-hover:text-cyan-700">
                  <LineIcon className="size-6" name={item.icon} />
                </IconBox>
                <Heading as="h3" className="mt-5" size="sm">
                  {item.title}
                </Heading>
                <Paragraph className="mt-3">{item.description}</Paragraph>
              </Card>
            </MotionReveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}

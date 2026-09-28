import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import { landingContent } from "@/data/landing";

import { MotionReveal } from "./MotionReveal";
import { SectionIntro } from "./SectionIntro";

export function HowItWorksSection() {
  return (
    <Section id="como-funciona" spacing="spacious">
      <Container>
        <MotionReveal>
          <SectionIntro
            align="center"
            eyebrow="Como participar"
            title="Do primeiro contato ao feedback, em quatro passos."
            description="Uma jornada objetiva para conhecer, baixar e experimentar o NexactCAD 3D Early Access pelo canal oficial."
          />
        </MotionReveal>
        <ol className="relative mt-14 grid gap-8 md:grid-cols-4 md:gap-4">
          <div
            aria-hidden="true"
            className="absolute left-[12.5%] right-[12.5%] top-6 hidden h-px bg-gradient-to-r from-brand-200 via-cyan-300 to-brand-200 md:block"
          />
          {landingContent.steps.map((step, index) => (
            <li className="relative" key={step.number}>
              <MotionReveal delay={index * 0.1}>
                <div className="flex gap-5 md:flex-col md:items-center md:text-center">
                  <span className="relative z-10 grid size-12 shrink-0 place-items-center rounded-full border border-brand-200 bg-white text-sm font-bold text-brand-700 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:border-cyan-300 hover:text-cyan-700">
                    {step.number}
                  </span>
                  <div className="md:mt-2">
                    <Heading as="h3" size="sm">
                      {step.title}
                    </Heading>
                    <Paragraph className="mt-2">{step.description}</Paragraph>
                  </div>
                </div>
              </MotionReveal>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}

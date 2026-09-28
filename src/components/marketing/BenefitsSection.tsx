import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { landingContent } from "@/data/landing";

import { MotionReveal } from "./MotionReveal";
import { SectionIntro } from "./SectionIntro";

type ComparisonCardProps = {
  items: readonly string[];
  tone: "before" | "after";
};

function ComparisonCard({ items, tone }: ComparisonCardProps) {
  const isAfter = tone === "after";
  return (
    <Card
      className={
        isAfter
          ? "relative overflow-hidden border-brand-200 bg-navy-950 p-7 text-white shadow-brand"
          : "border-slate-200 bg-slate-50 p-7"
      }
    >
      {isAfter ? (
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-20 size-56 rounded-full bg-cyan-400/10 blur-3xl"
        />
      ) : null}
      <div className="relative">
        <p
          className={`text-xs font-bold uppercase tracking-[0.18em] ${isAfter ? "text-cyan-300" : "text-slate-500"}`}
        >
          {isAfter ? "Com o portal NEXACT" : "Sem um canal central"}
        </p>
        <Heading
          as="h3"
          className={`mt-4 ${isAfter ? "text-white" : ""}`}
          size="sm"
        >
          {isAfter
            ? "Acesso oficial e participação clara"
            : "Experiência fragmentada"}
        </Heading>
        <ul className="mt-6 space-y-4">
          {items.map((item) => (
            <li
              className={`flex gap-3 text-sm leading-relaxed ${isAfter ? "text-slate-200" : "text-content-secondary"}`}
              key={item}
            >
              <span
                aria-hidden="true"
                className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-xs ${isAfter ? "bg-cyan-400/15 text-cyan-300" : "bg-slate-200 text-slate-500"}`}
              >
                {isAfter ? "✓" : "×"}
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

export function BenefitsSection() {
  return (
    <Section className="bg-white" id="beneficios" spacing="spacious">
      <Container>
        <MotionReveal>
          <SectionIntro
            align="center"
            eyebrow="Portal oficial"
            title="Uma referência confiável para o NexactCAD Early Access."
            description="Informação atualizada, acesso ao produto e feedback reunidos em uma jornada simples."
          />
        </MotionReveal>
        <div className="mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-2">
          <MotionReveal>
            <ComparisonCard items={landingContent.before} tone="before" />
          </MotionReveal>
          <MotionReveal delay={0.1}>
            <ComparisonCard items={landingContent.after} tone="after" />
          </MotionReveal>
        </div>
      </Container>
    </Section>
  );
}

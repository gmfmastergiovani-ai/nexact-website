import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { landingContent } from "@/data/landing";

import { MotionReveal } from "./MotionReveal";

export function MetricsSection() {
  return (
    <Section
      className="relative overflow-hidden bg-navy-950 text-white"
      id="numeros"
      spacing="compact"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/40 to-transparent"
      />
      <Container>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 lg:grid-cols-4">
          {landingContent.metrics.map((metric, index) => (
            <MotionReveal
              className="bg-navy-950/90 p-6 transition duration-300 hover:-translate-y-0.5 hover:bg-white/[0.04] sm:p-8"
              delay={index * 0.06}
              key={metric.label}
            >
              <p className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                {metric.value}
              </p>
              <p className="mt-2 text-sm text-slate-400">{metric.label}</p>
            </MotionReveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}

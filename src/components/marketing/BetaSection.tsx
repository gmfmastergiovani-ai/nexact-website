import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";

import { MotionReveal } from "./MotionReveal";

export function BetaSection() {
  return (
    <Section id="beta" spacing="spacious">
      <Container>
        <MotionReveal>
          <div className="relative overflow-hidden rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50 via-white to-cyan-50 p-7 shadow-[0_24px_80px_-48px_rgba(37,99,235,0.75)] sm:p-10 lg:p-14">
            <div
              aria-hidden="true"
              className="absolute -right-20 -top-20 size-64 rounded-full border-[3rem] border-cyan-400/[0.06]"
            />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-700">
                  NexactCAD 3D Early Access
                </p>
                <Heading className="mt-4 max-w-3xl">
                  Teste, explore e ajude a evoluir o NexactCAD.
                </Heading>
                <Paragraph className="mt-4 max-w-2xl" size="lg">
                  O Early Access aproxima usuários e equipe de produto. Envie
                  sugestões, relate comportamentos inesperados e compartilhe o
                  contexto dos seus fluxos 2D e 3D.
                </Paragraph>
              </div>
              <LinkButton href="/feedback-beta" size="lg">
                Enviar feedback <span aria-hidden="true">→</span>
              </LinkButton>
            </div>
          </div>
        </MotionReveal>
      </Container>
    </Section>
  );
}

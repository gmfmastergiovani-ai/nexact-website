import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";

import { MotionReveal } from "./MotionReveal";

export function FinalCtaSection() {
  return (
    <Section
      className="relative isolate overflow-hidden bg-navy-950 text-white"
      id="contato"
      spacing="spacious"
    >
      <div
        aria-hidden="true"
        className="surface-grid absolute inset-0 -z-20 opacity-40 [mask-image:radial-gradient(circle_at_center,black,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -z-10 h-64 w-[44rem] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500/20 blur-[100px]"
      />
      <Container>
        <MotionReveal className="mx-auto max-w-4xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">
            Comece pelo NexactCAD 3D Early Access
          </p>
          <Heading className="mt-5 text-white" size="lg">
            Baixe, conheça e participe da evolução do produto.
          </Heading>
          <Paragraph
            className="mx-auto mt-5 max-w-2xl text-slate-300"
            size="lg"
          >
            Acesse o canal oficial de distribuição, entenda a proposta do
            NexactCAD e envie feedback diretamente à equipe NEXACT.
          </Paragraph>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <LinkButton href="/downloads/nexactcad" size="lg">
              Download do NexactCAD <span aria-hidden="true">→</span>
            </LinkButton>
            <LinkButton
              className="border-white/20 bg-white/[0.04] text-white hover:border-white/35 hover:bg-white/10 hover:text-white"
              href="#nexactcad"
              size="lg"
              variant="outline"
            >
              Conhecer o NexactCAD
            </LinkButton>
            <LinkButton
              className="border-white/20 bg-white/[0.04] text-white hover:border-white/35 hover:bg-white/10 hover:text-white"
              href="/feedback-beta"
              size="lg"
              variant="outline"
            >
              Enviar feedback
            </LinkButton>
          </div>
        </MotionReveal>
      </Container>
    </Section>
  );
}

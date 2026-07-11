import { Container } from "@/components/ui/Container";
import { LinkButton } from "@/components/ui/LinkButton";
import { landingContent } from "@/data/landing";

import { HeroVisual } from "./HeroVisual";
import { MotionReveal } from "./MotionReveal";

export function HeroSection() {
  const { hero } = landingContent;

  return (
    <section className="relative isolate overflow-hidden bg-[radial-gradient(circle_at_20%_0%,rgba(37,99,235,0.26),transparent_34%),radial-gradient(circle_at_84%_12%,rgba(6,182,212,0.16),transparent_30%),linear-gradient(180deg,#071426_0%,#08172a_55%,#071426_100%)] pb-20 pt-16 text-white sm:pb-24 sm:pt-20 lg:min-h-[calc(100svh-4.5rem)] lg:pb-24 lg:pt-24">
      <div
        aria-hidden="true"
        className="surface-grid absolute inset-0 -z-20 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_90%)]"
      />
      <div
        aria-hidden="true"
        className="absolute -left-40 top-20 -z-10 size-[28rem] rounded-full bg-brand-600/20 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="absolute -right-40 top-0 -z-10 size-[32rem] rounded-full bg-cyan-500/10 blur-[130px]"
      />

      <Container className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        <MotionReveal>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-300 shadow-inset">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-cyan-400 opacity-50 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-cyan-400" />
            </span>
            {hero.eyebrow}
          </div>
          <h1 className="mt-7 max-w-3xl text-balance text-5xl font-bold leading-[1.02] tracking-[-0.055em] sm:text-6xl lg:text-[4.75rem]">
            Aplicativos inteligentes para operações que{" "}
            <span className="bg-gradient-to-r from-brand-300 via-cyan-300 to-cyan-400 bg-clip-text text-transparent">
              precisam evoluir.
            </span>
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-slate-300 sm:text-xl">
            {hero.description}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <LinkButton href={hero.primaryAction.href} size="lg">
              {hero.primaryAction.label}
              <span aria-hidden="true">→</span>
            </LinkButton>
            <LinkButton
              className="border-white/20 bg-white/[0.04] text-white hover:border-white/35 hover:bg-white/10 hover:text-white"
              href={hero.secondaryAction.href}
              size="lg"
              variant="outline"
            >
              {hero.secondaryAction.label}
            </LinkButton>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-5 gap-y-3 text-sm text-slate-400">
            {[
              "Segurança desde a concepção",
              "Arquitetura escalável",
              "Design orientado à adoção",
            ].map((item) => (
              <span className="flex items-center gap-2" key={item}>
                <span
                  aria-hidden="true"
                  className="grid size-4 place-items-center rounded-full bg-cyan-400/10 text-[0.625rem] text-cyan-300"
                >
                  ✓
                </span>
                {item}
              </span>
            ))}
          </div>
          <div className="mt-10 grid max-w-2xl gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 text-sm shadow-[0_24px_80px_-48px_rgba(103,232,249,0.85)] sm:grid-cols-3">
            {[
              ["Foco", "Processos reais"],
              ["Base", "Produtos escaláveis"],
              ["Entrega", "Resultado mensurável"],
            ].map(([label, value]) => (
              <div className="bg-white/[0.045] p-4 backdrop-blur" key={label}>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
                  {label}
                </p>
                <p className="mt-2 font-semibold text-white">{value}</p>
              </div>
            ))}
          </div>
        </MotionReveal>
        <MotionReveal className="lg:pl-4" delay={0.15}>
          <HeroVisual />
        </MotionReveal>
      </Container>
    </section>
  );
}

import { PageContainer } from "@/components/page/PageContainer";
import { Heading } from "@/components/ui/Heading";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";

export function NotFoundContent() {
  return (
    <section className="relative isolate grid min-h-[70svh] place-items-center overflow-hidden bg-navy-950 py-20 text-white">
      <div
        aria-hidden="true"
        className="surface-grid absolute inset-0 -z-20 opacity-40 [mask-image:radial-gradient(circle_at_center,black,transparent_70%)]"
      />
      <PageContainer className="text-center" size="narrow">
        <p className="font-mono text-sm font-bold tracking-[0.3em] text-cyan-300">
          ERRO 404
        </p>
        <Heading as="h1" className="mt-5 text-white" size="lg">
          Esta rota ainda não existe.
        </Heading>
        <Paragraph className="mx-auto mt-5 max-w-xl text-slate-300" size="lg">
          O caminho pode ter mudado ou o conteúdo ainda está sendo construído.
          Vamos levar você de volta a uma área segura.
        </Paragraph>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <LinkButton href="/" size="lg">
            Voltar para Home
          </LinkButton>
          <LinkButton
            className="border-white/20 bg-white/[0.04] text-white hover:border-white/35 hover:bg-white/10 hover:text-white"
            href="/contato"
            size="lg"
            variant="outline"
          >
            Entrar em contato
          </LinkButton>
        </div>
      </PageContainer>
    </section>
  );
}

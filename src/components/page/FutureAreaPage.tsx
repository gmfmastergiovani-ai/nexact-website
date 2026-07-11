import { PageContainer } from "@/components/page/PageContainer";
import { Badge } from "@/components/ui/Badge";
import { Heading } from "@/components/ui/Heading";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";

type FutureAreaPageProps = {
  description: string;
  label: string;
  title: string;
};

export function FutureAreaPage({
  description,
  label,
  title,
}: FutureAreaPageProps) {
  return (
    <section className="relative isolate grid min-h-[calc(100svh-4.5rem)] place-items-center overflow-hidden bg-navy-950 py-20 text-white">
      <div
        aria-hidden="true"
        className="surface-grid absolute inset-0 -z-20 opacity-40 [mask-image:radial-gradient(circle_at_center,black,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -z-10 size-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500/20 blur-[120px]"
      />
      <PageContainer className="text-center" size="narrow">
        <Badge className="border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
          {label}
        </Badge>
        <Heading as="h1" className="mt-6 text-white" size="lg">
          {title}
        </Heading>
        <Paragraph className="mx-auto mt-5 max-w-xl text-slate-300" size="lg">
          {description}
        </Paragraph>
        <div className="mt-8 flex justify-center">
          <LinkButton href="/" size="lg">
            Voltar para o site
          </LinkButton>
        </div>
      </PageContainer>
    </section>
  );
}

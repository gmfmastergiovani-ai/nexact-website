import { Heading } from "@/components/ui/Heading";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";

type CTASectionProps = {
  actionHref?: string;
  actionLabel?: string;
  description: string;
  title: string;
};

export function CTASection({
  actionHref = "/contato",
  actionLabel = "Começar agora",
  description,
  title,
}: CTASectionProps) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-navy-950 p-7 text-white shadow-brand sm:p-10 lg:p-14">
      <div
        aria-hidden="true"
        className="absolute -right-20 -top-20 size-64 rounded-full bg-cyan-400/10 blur-3xl"
      />
      <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <Heading className="text-white">{title}</Heading>
          <Paragraph className="mt-4 text-slate-300" size="lg">
            {description}
          </Paragraph>
        </div>
        <LinkButton href={actionHref} size="lg">
          {actionLabel}
          <span aria-hidden="true">→</span>
        </LinkButton>
      </div>
    </section>
  );
}

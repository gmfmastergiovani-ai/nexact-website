import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import type { ProductFaq } from "@/types/product";

type FAQAccordionProps = {
  items: readonly ProductFaq[];
};

export function FAQAccordion({ items }: FAQAccordionProps) {
  return (
    <div>
      <Heading as="h2" size="md">
        Perguntas frequentes
      </Heading>
      <Paragraph className="mt-3">
        Dúvidas comuns sobre disponibilidade, planos e estágio do produto.
      </Paragraph>
      <div className="mt-8 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {items.map((item) => (
          <details className="group p-6" key={item.question}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-content-primary">
              {item.question}
              <span
                aria-hidden="true"
                className="text-brand-700 transition group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <Paragraph className="mt-4">{item.answer}</Paragraph>
          </details>
        ))}
      </div>
    </div>
  );
}

import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import type { Product } from "@/types/product";

type ProductBenefitsProps = {
  product: Product;
};

export function ProductBenefits({ product }: ProductBenefitsProps) {
  return (
    <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <Heading as="h2" size="md">
          Benefícios e casos de uso
        </Heading>
        <Paragraph className="mt-3">
          A página do produto já nasce pronta para comunicar resultado,
          aplicação prática e público-alvo.
        </Paragraph>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <Card className="p-6">
          <Heading as="h3" size="sm">
            Benefícios
          </Heading>
          <ul className="mt-5 space-y-3 text-sm text-content-secondary">
            {product.benefits.map((benefit) => (
              <li className="flex gap-3" key={benefit}>
                <span
                  aria-hidden="true"
                  className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success-50 text-xs text-success-700"
                >
                  ✓
                </span>
                {benefit}
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-6">
          <Heading as="h3" size="sm">
            Casos de uso
          </Heading>
          <ul className="mt-5 space-y-3 text-sm text-content-secondary">
            {product.useCases.map((useCase) => (
              <li className="flex gap-3" key={useCase}>
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-cyan-500"
                />
                {useCase}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

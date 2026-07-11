import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import type { Product } from "@/types/product";

type ProductPlansProps = {
  product: Product;
};

export function ProductPlans({ product }: ProductPlansProps) {
  return (
    <div>
      <Heading as="h2" size="md">
        Planos preparados
      </Heading>
      <Paragraph className="mt-3">
        Estrutura visual para evolução comercial futura, sem pagamentos ou
        licenciamento nesta etapa.
      </Paragraph>
      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        {product.plans.map((plan) => (
          <Card
            className={`p-7 ${plan.highlighted ? "border-brand-200 shadow-brand" : ""}`}
            interactive
            key={plan.name}
          >
            <div className="flex items-center justify-between gap-3">
              <Heading as="h3" size="sm">
                {plan.name}
              </Heading>
              {plan.highlighted ? <Badge>Mais preparado</Badge> : null}
            </div>
            <p className="mt-4 text-2xl font-bold tracking-tight text-content-primary">
              {plan.priceLabel}
            </p>
            <Paragraph className="mt-3">{plan.description}</Paragraph>
            <ul className="mt-6 space-y-3 text-sm text-content-secondary">
              {plan.features.map((feature) => (
                <li className="flex gap-2" key={feature}>
                  <span aria-hidden="true" className="text-brand-700">
                    ✓
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}

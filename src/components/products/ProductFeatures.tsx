import { LineIcon } from "@/components/marketing/LineIcon";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { IconBox } from "@/components/ui/IconBox";
import { Paragraph } from "@/components/ui/Paragraph";
import type { Product } from "@/types/product";

type ProductFeaturesProps = {
  product: Product;
};

export function ProductFeatures({ product }: ProductFeaturesProps) {
  return (
    <div>
      <Heading as="h2" size="md">
        Recursos principais
      </Heading>
      <Paragraph className="mt-3">
        Funcionalidades preparadas para apresentar o valor do aplicativo e
        orientar integrações futuras.
      </Paragraph>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {product.features.map((feature) => (
          <Card className="p-6" interactive key={feature}>
            <IconBox>
              <LineIcon className="size-5" name="spark" />
            </IconBox>
            <Heading as="h3" className="mt-5" size="sm">
              {feature}
            </Heading>
          </Card>
        ))}
      </div>
    </div>
  );
}

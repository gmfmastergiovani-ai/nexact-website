import { ProductCard } from "@/components/products/ProductCard";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import type { Product } from "@/types/product";

type RelatedProductsProps = {
  products: readonly Product[];
};

export function RelatedProducts({ products }: RelatedProductsProps) {
  if (!products.length) return null;

  return (
    <div>
      <Heading as="h2" size="md">
        Produtos relacionados
      </Heading>
      <Paragraph className="mt-3">
        Aplicativos que podem complementar este fluxo dentro do ecossistema
        NEXACT.
      </Paragraph>
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

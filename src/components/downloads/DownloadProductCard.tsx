import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";
import type { DownloadProduct } from "@/data/downloads";

type DownloadProductCardProps = {
  product: DownloadProduct;
};

export function DownloadProductCard({ product }: DownloadProductCardProps) {
  const available = product.name === "NexactCAD";

  return (
    <Card
      className={`flex h-full flex-col p-6 ${available ? "border-brand-200 bg-gradient-to-br from-brand-50 to-white shadow-brand" : "bg-slate-50"}`}
      interactive={available}
    >
      <div className="flex items-start justify-between gap-4">
        <Heading as="h2" size="sm">
          {product.name}
        </Heading>
        <Badge variant={available ? "primary" : "outline"}>
          {product.status}
        </Badge>
      </div>
      <Paragraph className="mt-3" size="sm">
        {product.description}
      </Paragraph>
      <p className="mt-4 text-sm font-semibold text-content-primary">
        {product.version ? `Versão ${product.version}` : "Download futuro"}
      </p>
      <div className="mt-auto flex flex-col gap-2 pt-6 sm:flex-row">
        {available ? (
          <>
            <LinkButton href="/downloads/nexactcad" size="sm">
              Download
            </LinkButton>
            <LinkButton
              href="/downloads/nexactcad#detalhes"
              size="sm"
              variant="outline"
            >
              Mais informações
            </LinkButton>
          </>
        ) : (
          <span className="inline-flex min-h-10 items-center text-sm font-medium text-content-muted">
            Estrutura preparada
          </span>
        )}
      </div>
    </Card>
  );
}

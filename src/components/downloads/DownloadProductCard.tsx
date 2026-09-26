import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";
import type { DownloadProduct } from "@/data/downloads";
import { formatDownloadCount } from "@/server/downloads/public-download-stats";

type DownloadProductCardProps = {
  currentDownloadCount?: number;
  historyHref?: string;
  product: DownloadProduct;
};

export function DownloadProductCard({
  currentDownloadCount,
  historyHref,
  product,
}: DownloadProductCardProps) {
  const available = Boolean(product.href);

  return (
    <Card
      className={`flex h-full flex-col p-6 ${available ? "border-brand-200 bg-gradient-to-br from-brand-50 to-white shadow-brand" : "bg-slate-50"}`}
      interactive={available}
    >
      <div className="flex items-start justify-between gap-4">
        <Heading as="h2" size="sm">
          {product.displayName ?? product.name}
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
      {product.platform ? (
        <p className="mt-2 text-sm text-content-muted">{product.platform}</p>
      ) : null}
      {available && typeof currentDownloadCount === "number" ? (
        <div className="mt-4 rounded-2xl border border-brand-100 bg-white/80 p-4">
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-content-muted">
            Downloads da versão atual
          </p>
          <p className="mt-1 text-2xl font-black text-brand-800">
            {formatDownloadCount(currentDownloadCount)}
          </p>
        </div>
      ) : null}
      <div className="mt-auto flex flex-col gap-2 pt-6 sm:flex-row">
        {available ? (
          <>
            <LinkButton
              href={product.downloadHref ?? product.href!}
              download={product.fileName}
              size="sm"
            >
              {product.downloadHref ? "Baixar" : "Download"}
            </LinkButton>
            <LinkButton
              href={historyHref ?? product.href!}
              size="sm"
              variant="outline"
            >
              {historyHref ? "Histórico" : "Saiba mais"}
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

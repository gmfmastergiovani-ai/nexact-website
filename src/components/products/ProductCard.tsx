import Image from "next/image";

import { LineIcon } from "@/components/marketing/LineIcon";
import { StatusBadge } from "@/components/products/StatusBadge";
import { Heading } from "@/components/ui/Heading";
import { IconBox } from "@/components/ui/IconBox";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";
import type { Product } from "@/types/product";

type ProductCardProps = { product: Product };

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-[0_24px_70px_-36px_rgba(37,99,235,0.55)]">
      <div className="relative aspect-[16/8] overflow-hidden border-b border-slate-200 bg-navy-950">
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 bg-gradient-to-t from-navy-950/45 via-transparent to-transparent opacity-70 transition duration-500 group-hover:opacity-40"
        />
        <Image
          alt={`Capa do produto ${product.name}`}
          className="object-cover transition duration-500 group-hover:scale-[1.03]"
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          src={product.coverImage}
        />
        {product.featured ? (
          <span className="absolute left-4 top-4 z-20 rounded-full border border-white/15 bg-navy-950/70 px-3 py-1 text-xs font-semibold text-cyan-200 backdrop-blur">
            Destaque
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-4">
          <IconBox className="size-11">
            <LineIcon className="size-5" name={product.icon} />
          </IconBox>
          <StatusBadge status={product.status} />
        </div>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
          {product.category}
        </p>
        <Heading as="h2" className="mt-2" size="sm">
          {product.name}
        </Heading>
        <Paragraph className="mt-3 flex-1">
          {product.shortDescription}
        </Paragraph>
        <div
          className="mt-5 flex flex-wrap gap-1.5"
          aria-label="Sistemas compatíveis"
        >
          {product.supportedSystems.map((system) => (
            <span
              className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
              key={system}
            >
              {system}
            </span>
          ))}
        </div>
        <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-200 pt-5">
          <span className="font-mono text-xs text-content-muted">
            v{product.version}
          </span>
          <LinkButton href={`/produtos/${product.slug}`} size="sm">
            Conhecer <span aria-hidden="true">→</span>
          </LinkButton>
        </div>
      </div>
    </article>
  );
}

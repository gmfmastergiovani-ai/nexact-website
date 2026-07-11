import Image from "next/image";

import { LineIcon } from "@/components/marketing/LineIcon";
import { StatusBadge } from "@/components/products/StatusBadge";
import { Breadcrumb } from "@/components/navigation/Breadcrumb";
import { PageContainer } from "@/components/page/PageContainer";
import { Badge } from "@/components/ui/Badge";
import { Heading } from "@/components/ui/Heading";
import { IconBox } from "@/components/ui/IconBox";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";
import type { Product } from "@/types/product";

type ProductHeaderProps = {
  product: Product;
};

export function ProductHeader({ product }: ProductHeaderProps) {
  return (
    <header className="relative isolate overflow-hidden bg-[radial-gradient(circle_at_80%_0%,rgba(6,182,212,0.17),transparent_30%),linear-gradient(180deg,#071426_0%,#08172a_65%,#071426_100%)] py-14 text-white sm:py-18 lg:py-22">
      <div
        aria-hidden="true"
        className="surface-grid absolute inset-0 -z-20 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="absolute -right-36 top-0 -z-10 size-[30rem] rounded-full bg-cyan-400/15 blur-[120px]"
      />
      <PageContainer>
        <Breadcrumb
          inverse
          items={[
            { href: "/produtos", label: "Produtos" },
            { label: product.name },
          ]}
        />
        <div className="mt-10 grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <IconBox className="border-white/10 bg-white/10 text-cyan-300">
                <LineIcon className="size-6" name={product.icon} />
              </IconBox>
              <Badge className="border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
                {product.category}
              </Badge>
              <StatusBadge status={product.status} />
            </div>
            <Heading as="h1" className="mt-6 text-white" size="lg">
              {product.name}
            </Heading>
            <Paragraph className="mt-5 max-w-2xl text-slate-300" size="lg">
              {product.longDescription}
            </Paragraph>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <LinkButton href="#downloads" size="lg">
                Ver disponibilidade <span aria-hidden="true">→</span>
              </LinkButton>
              <LinkButton
                className="border-white/20 bg-white/[0.04] text-white hover:border-white/35 hover:bg-white/10 hover:text-white"
                href="/contato"
                size="lg"
                variant="outline"
              >
                Falar com a NEXACT
              </LinkButton>
            </div>
            <dl className="mt-8 grid max-w-xl gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-3">
              {[
                ["Versão", `v${product.version}`],
                ["Atualização", product.lastUpdated],
                ["Sistemas", product.supportedSystems.join(", ")],
              ].map(([label, value]) => (
                <div className="bg-white/[0.035] p-4" key={label}>
                  <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-300">
                    {label}
                  </dt>
                  <dd className="mt-2 text-sm font-semibold text-white">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-brand-500/20 to-cyan-400/10 blur-2xl" />
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] shadow-[0_28px_90px_-42px_rgba(6,182,212,0.7)]">
              <Image
                alt={`Capa do aplicativo ${product.name}`}
                className="h-auto w-full object-cover"
                height={640}
                priority
                src={product.coverImage}
                width={1200}
              />
            </div>
          </div>
        </div>
      </PageContainer>
    </header>
  );
}

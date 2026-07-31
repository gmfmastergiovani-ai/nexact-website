import type { Metadata } from "next";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LineIcon } from "@/components/marketing/LineIcon";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Input } from "@/components/ui/Input";
import { Paragraph } from "@/components/ui/Paragraph";
import { catalogListQuerySchema, catalogService } from "@/server/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Produtos",
  description:
    "Catálogo central de produtos, serviços, módulos, recursos e pacotes comerciais da Plataforma NEXACT.",
};

type AdminProductsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type ProductRow = {
  catalogKindLabel?: string;
  category: string;
  description: string;
  features?: { key: string; module?: null | string; name: string }[];
  featuresCount?: number;
  id: string;
  internalCode?: null | string;
  licensesCount?: number;
  minimumVersion?: null | string;
  name: string;
  packagesCount?: number;
  releasesCount?: number;
  slug: string;
  status?: string;
  supportedPlatforms?: string[];
  version?: string;
};

type FeatureRow = {
  appName?: string;
  enabled?: boolean;
  exclusive?: boolean;
  id: string;
  key: string;
  module?: null | string;
  name: string;
  plansCount?: number;
};

type PackageRow = {
  id: string;
  name: string;
  plansCount?: number;
  productsCount?: number;
  slug: string;
  status?: string;
  typeLabel?: string;
};

const statusVariant = {
  AVAILABLE: "success",
  BETA: "primary",
  COMING_SOON: "secondary",
  DISCONTINUED: "danger",
  active: "success",
  archived: "outline",
  inactive: "secondary",
  pending: "primary",
  suspended: "danger",
} as const;

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function readable(value?: string | null) {
  return value?.toLowerCase().replaceAll("_", " ") ?? "pendente";
}

export default async function AdminProductsPage({
  searchParams,
}: AdminProductsPageProps) {
  const params = await searchParams;
  const parsed = catalogListQuerySchema.partial().safeParse({
    category: firstParam(params.category),
    kind: firstParam(params.kind),
    order: firstParam(params.order) ?? "asc",
    q: firstParam(params.q),
    sort: firstParam(params.sort) ?? "order",
    status: firstParam(params.status),
  });

  const filters = parsed.success ? parsed.data : {};
  const [productsResult, featuresResult, packagesResult] = await Promise.all([
    catalogService.listProducts(filters),
    catalogService.listFeatures({ order: "asc" }),
    catalogService.listPackages({ order: "asc" }),
  ]);

  const products = (
    productsResult.ok ? productsResult.data.data : []
  ) as ProductRow[];
  const features = (
    featuresResult.ok ? featuresResult.data.data : []
  ) as FeatureRow[];
  const packages = (
    packagesResult.ok ? packagesResult.data.data : []
  ) as PackageRow[];

  const metrics = [
    ["Produtos", String(products.length), "Apps, serviços e módulos", "layers"],
    [
      "Recursos",
      String(features.length),
      "Funcionalidades controláveis por plano",
      "spark",
    ],
    ["Pacotes", String(packages.length), "Bundles comerciais", "chart"],
    [
      "Licenças",
      String(
        products.reduce(
          (total, product) => total + (product.licensesCount ?? 0),
          0,
        ),
      ),
      "Vínculos comerciais ativos/preparados",
      "shield",
    ],
  ];

  return (
    <div>
      <AdminPageHeader
        description="Administre produtos, serviços, módulos, recursos e pacotes comerciais a partir de um catálogo único consumido por APIs, licenciamento, downloads e releases."
        eyebrow="Catálogo Central"
        title="Produtos"
      />

      <section
        aria-label="Indicadores do catálogo de produtos"
        className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
      >
        {metrics.map(([label, value, meta, icon]) => (
          <Card className="p-5" interactive key={label}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-content-muted">
                  {label}
                </p>
                <p className="mt-2 font-display text-3xl font-bold tracking-[-0.04em] text-content-primary">
                  {value}
                </p>
              </div>
              <span className="grid size-10 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                <LineIcon className="size-5" name={icon as never} />
              </span>
            </div>
            <p className="mt-4 text-sm text-content-secondary">{meta}</p>
          </Card>
        ))}
      </section>

      <Card className="mt-6">
        <form className="grid gap-4 lg:grid-cols-[1fr_12rem_12rem_12rem_auto]">
          <label className="grid gap-2 text-sm font-semibold text-content-secondary">
            Pesquisa
            <Input
              aria-label="Pesquisar produtos"
              defaultValue={filters.q}
              name="q"
              placeholder="Produto, código, categoria ou recurso"
            />
          </label>
          <CatalogSelect
            defaultValue={filters.kind}
            label="Tipo"
            name="kind"
            options={[
              ["product", "Produto"],
              ["service", "Serviço"],
              ["module", "Módulo"],
            ]}
          />
          <CatalogSelect
            defaultValue={filters.status}
            label="Status"
            name="status"
            options={[
              ["active", "Ativo"],
              ["pending", "Pendente"],
              ["inactive", "Inativo"],
              ["archived", "Arquivado"],
            ]}
          />
          <CatalogSelect
            defaultValue={filters.sort}
            label="Ordenar"
            name="sort"
            options={[
              ["order", "Prioridade"],
              ["name", "Nome"],
              ["createdAt", "Criação"],
            ]}
          />
          <div className="flex items-end gap-2">
            <Button className="w-full lg:w-auto" type="submit">
              Filtrar
            </Button>
            <Link
              className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-slate-300 bg-white/90 px-5 py-2.5 text-sm font-semibold text-content-primary shadow-xs transition hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 lg:w-auto"
              href="/admin/products"
            >
              Limpar
            </Link>
          </div>
        </form>
      </Card>

      <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <Card className="overflow-hidden p-0">
          <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-5 md:flex-row md:items-center md:justify-between">
            <div>
              <Heading as="h2" size="sm">
                Produtos cadastrados
              </Heading>
              <Paragraph className="mt-2" size="sm">
                Base oficial para catálogo público, releases, downloads,
                licenciamento e futuros SDKs.
              </Paragraph>
            </div>
            <Badge variant="primary">API-first</Badge>
          </div>

          <div className="divide-y divide-slate-200">
            {products.map((product) => (
              <article
                className="grid gap-5 px-6 py-5 transition hover:bg-brand-50/45 xl:grid-cols-[1fr_auto]"
                key={product.id}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        statusVariant[
                          product.status as keyof typeof statusVariant
                        ] ?? "outline"
                      }
                    >
                      {readable(product.status)}
                    </Badge>
                    <Badge variant="outline">
                      {product.catalogKindLabel ?? "product"}
                    </Badge>
                    <Badge variant="secondary">{product.category}</Badge>
                  </div>
                  <h3 className="mt-4 text-lg font-bold tracking-[-0.02em] text-content-primary">
                    {product.name}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-content-muted">
                    {product.internalCode ?? product.slug}
                  </p>
                  <p className="mt-3 max-w-3xl text-sm leading-6 text-content-secondary">
                    {product.description}
                  </p>
                  <dl className="mt-4 grid gap-3 text-xs text-content-muted sm:grid-cols-2 lg:grid-cols-5">
                    <ProductMeta
                      label="Versão"
                      value={product.version ?? "0.0.0"}
                    />
                    <ProductMeta
                      label="Mínima"
                      value={product.minimumVersion ?? "Não definida"}
                    />
                    <ProductMeta
                      label="Plataformas"
                      value={
                        (product.supportedPlatforms ?? []).join(", ") || "—"
                      }
                    />
                    <ProductMeta
                      label="Recursos"
                      value={String(product.featuresCount ?? 0)}
                    />
                    <ProductMeta
                      label="Pacotes"
                      value={String(product.packagesCount ?? 0)}
                    />
                  </dl>
                </div>
                <div className="flex flex-col items-start gap-2 xl:items-end">
                  <Badge variant="success">
                    {product.releasesCount ?? 0} release(s)
                  </Badge>
                  <Badge variant="outline">
                    {product.licensesCount ?? 0} licença(s)
                  </Badge>
                </div>
              </article>
            ))}
          </div>
        </Card>

        <aside className="grid content-start gap-6">
          <Card variant="secondary">
            <Badge className="border-cyan-300/20 bg-cyan-300/10 text-cyan-100">
              Feature Flags comerciais
            </Badge>
            <Heading as="h2" className="mt-4 text-white" size="sm">
              Recursos governados pelo catálogo
            </Heading>
            <Paragraph className="mt-3 text-slate-300" size="sm">
              Apps podem consultar licenças assinadas e ativar recursos por
              plano sem alterar código do produto.
            </Paragraph>
          </Card>

          <Card>
            <Heading as="h2" size="sm">
              Recursos
            </Heading>
            <div className="mt-4 grid gap-3">
              {features.map((feature) => (
                <div
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                  key={feature.id}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={feature.enabled ? "success" : "secondary"}>
                      {feature.enabled ? "ativo" : "inativo"}
                    </Badge>
                    {feature.exclusive ? (
                      <Badge variant="primary">exclusivo</Badge>
                    ) : null}
                  </div>
                  <p className="mt-3 font-semibold text-content-primary">
                    {feature.name}
                  </p>
                  <p className="mt-1 text-sm text-content-secondary">
                    {feature.appName ?? "Produto"} · {feature.module ?? "Geral"}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <Heading as="h2" size="sm">
              Pacotes
            </Heading>
            <div className="mt-4 grid gap-3">
              {packages.map((item) => (
                <div
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                  key={item.id}
                >
                  <p className="font-semibold text-content-primary">
                    {item.name}
                  </p>
                  <p className="mt-1 text-sm text-content-secondary">
                    {item.typeLabel ?? "bundle"} · {item.productsCount ?? 0}{" "}
                    produto(s)
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <Heading as="h2" size="sm">
              Endpoints
            </Heading>
            <div className="mt-4 grid gap-3 text-sm">
              {[
                "GET /api/admin/products",
                "POST /api/admin/products",
                "GET /api/admin/catalog/features",
                "POST /api/admin/catalog/packages",
                "GET /api/v1/products",
              ].map((endpoint) => (
                <code
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-content-secondary"
                  key={endpoint}
                >
                  {endpoint}
                </code>
              ))}
            </div>
          </Card>
        </aside>
      </section>
    </div>
  );
}

function CatalogSelect({
  defaultValue,
  label,
  name,
  options,
}: {
  defaultValue?: string;
  label: string;
  name: string;
  options: [string, string][];
}) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-content-secondary">
      {label}
      <select
        className="min-h-11 rounded-md border border-slate-300 bg-white px-3 text-sm text-content-primary shadow-xs outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-cyan-500/25"
        defaultValue={defaultValue ?? ""}
        name={name}
      >
        <option value="">Todos</option>
        {options.map(([value, optionLabel]) => (
          <option key={value} value={value}>
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  );
}

function ProductMeta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-semibold uppercase tracking-[0.16em]">{label}</dt>
      <dd className="mt-1 break-words font-medium text-content-secondary">
        {value}
      </dd>
    </div>
  );
}

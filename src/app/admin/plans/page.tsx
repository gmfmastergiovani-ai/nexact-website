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
  title: "Planos",
  description:
    "Administração central de planos, recursos, benefícios, limites e licenças da Plataforma NEXACT.",
};

type AdminPlansPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type PlanRow = {
  benefits?: { description: string; title: string }[];
  benefitsCount?: number;
  currency?: string;
  description: string;
  deviceLimit?: null | number;
  featureLinksCount?: number;
  features?: string[];
  id: string;
  internalCode?: null | string;
  licensesCount?: number;
  name: string;
  packagesCount?: number;
  priceCents?: null | number;
  seats?: null | number;
  slug?: string;
  status?: string;
  trialDays?: null | number;
  typeLabel?: string;
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function formatPrice(value?: null | number, currency = "BRL") {
  if (value === null || value === undefined) return "Sob consulta";
  if (value === 0) return "Gratuito";
  return new Intl.NumberFormat("pt-BR", {
    currency,
    style: "currency",
  }).format(value / 100);
}

export default async function AdminPlansPage({
  searchParams,
}: AdminPlansPageProps) {
  const params = await searchParams;
  const parsed = catalogListQuerySchema.partial().safeParse({
    order: firstParam(params.order) ?? "asc",
    q: firstParam(params.q),
    sort: firstParam(params.sort) ?? "priceCents",
    status: firstParam(params.status),
    type: firstParam(params.type),
  });

  const filters = parsed.success ? parsed.data : {};
  const result = await catalogService.listPlans(filters);
  const plans = (result.ok ? result.data.data : []) as PlanRow[];

  const metrics = [
    [
      "Planos",
      String(plans.length),
      "Tipos comerciais configuráveis",
      "layers",
    ],
    [
      "Recursos",
      String(
        plans.reduce((total, plan) => total + (plan.featureLinksCount ?? 0), 0),
      ),
      "Associações recurso/plano",
      "spark",
    ],
    [
      "Benefícios",
      String(
        plans.reduce((total, plan) => total + (plan.benefitsCount ?? 0), 0),
      ),
      "Condições e diferenciais",
      "check",
    ],
    [
      "Licenças",
      String(
        plans.reduce((total, plan) => total + (plan.licensesCount ?? 0), 0),
      ),
      "Geradas a partir do catálogo",
      "shield",
    ],
  ];

  return (
    <div>
      <AdminPageHeader
        description="Gerencie planos Free, Beta, Trial, Mensal, Anual, Vitalício, Corporativo, Educacional e personalizados com recursos, limites, benefícios e políticas comerciais."
        eyebrow="Catálogo Comercial"
        title="Planos"
      />

      <section
        aria-label="Indicadores de planos"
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
        <form className="grid gap-4 lg:grid-cols-[1fr_12rem_12rem_auto]">
          <label className="grid gap-2 text-sm font-semibold text-content-secondary">
            Pesquisa
            <Input
              aria-label="Pesquisar planos"
              defaultValue={filters.q}
              name="q"
              placeholder="Plano, código, tipo ou benefício"
            />
          </label>
          <PlanSelect
            defaultValue={filters.type}
            label="Tipo"
            name="type"
            options={[
              ["free", "Free"],
              ["beta", "Beta"],
              ["trial", "Trial"],
              ["monthly", "Mensal"],
              ["annual", "Anual"],
              ["lifetime", "Vitalício"],
              ["corporate", "Corporativo"],
              ["educational", "Educacional"],
              ["custom", "Custom"],
            ]}
          />
          <PlanSelect
            defaultValue={filters.sort}
            label="Ordenar"
            name="sort"
            options={[
              ["priceCents", "Preço"],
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
              href="/admin/plans"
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
                Planos comerciais
              </Heading>
              <Paragraph className="mt-2" size="sm">
                Estrutura oficial para limites, benefícios, recursos,
                elegibilidade, renovação e geração de licenças.
              </Paragraph>
            </div>
            <Badge variant="primary">Licensing-ready</Badge>
          </div>

          <div className="grid gap-4 p-6 lg:grid-cols-2">
            {plans.map((plan) => (
              <Card className="p-5" interactive key={plan.id}>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="primary">{plan.typeLabel ?? "custom"}</Badge>
                  <Badge variant="outline">{plan.status ?? "active"}</Badge>
                </div>
                <h3 className="mt-4 text-lg font-bold tracking-[-0.02em] text-content-primary">
                  {plan.name}
                </h3>
                <p className="mt-1 font-mono text-xs text-content-muted">
                  {plan.internalCode ?? plan.slug ?? plan.id}
                </p>
                <p className="mt-3 text-sm leading-6 text-content-secondary">
                  {plan.description}
                </p>
                <p className="mt-5 font-display text-3xl font-bold tracking-[-0.04em] text-content-primary">
                  {formatPrice(plan.priceCents, plan.currency)}
                </p>
                <dl className="mt-5 grid gap-3 text-xs text-content-muted sm:grid-cols-2">
                  <PlanMeta
                    label="Dispositivos"
                    value={String(plan.deviceLimit ?? "Livre")}
                  />
                  <PlanMeta
                    label="Assentos"
                    value={String(plan.seats ?? "Livre")}
                  />
                  <PlanMeta
                    label="Trial"
                    value={`${plan.trialDays ?? 0} dias`}
                  />
                  <PlanMeta
                    label="Licenças"
                    value={String(plan.licensesCount ?? 0)}
                  />
                </dl>
                <div className="mt-5 flex flex-wrap gap-2">
                  {(plan.features ?? []).slice(0, 5).map((feature) => (
                    <Badge key={feature} variant="secondary">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </Card>

        <aside className="grid content-start gap-6">
          <Card variant="secondary">
            <Badge className="border-cyan-300/20 bg-cyan-300/10 text-cyan-100">
              Recursos por licença
            </Badge>
            <Heading as="h2" className="mt-4 text-white" size="sm">
              Licenças herdam recursos do plano
            </Heading>
            <Paragraph className="mt-3 text-slate-300" size="sm">
              Ao criar licença sem lista explícita de recursos, o serviço de
              licenciamento resolve os recursos configurados no catálogo.
            </Paragraph>
          </Card>

          <Card>
            <Heading as="h2" size="sm">
              Benefícios preparados
            </Heading>
            <ul className="mt-4 grid gap-3 text-sm text-content-secondary">
              {[
                "Prioridade de suporte por plano.",
                "Limites de dispositivos e assentos.",
                "Elegibilidade por produto, organização ou pacote.",
                "Políticas de renovação e validade.",
              ].map((item) => (
                <li className="flex gap-2" key={item}>
                  <span className="text-brand-700">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <Heading as="h2" size="sm">
              Endpoints
            </Heading>
            <div className="mt-4 grid gap-3 text-sm">
              {[
                "GET /api/admin/plans",
                "POST /api/admin/plans",
                "POST /api/admin/catalog/plan-features",
                "GET /api/admin/licenses",
                "POST /api/v1/licensing/validate",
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

function PlanSelect({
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

function PlanMeta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-semibold uppercase tracking-[0.16em]">{label}</dt>
      <dd className="mt-1 break-words font-medium text-content-secondary">
        {value}
      </dd>
    </div>
  );
}

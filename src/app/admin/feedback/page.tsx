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
import { cn } from "@/lib/cn";
import {
  feedbackCenterService,
  feedbackListQuerySchema,
} from "@/server/feedback";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Painel Central de Feedback",
  description:
    "Triagem centralizada de sugestões, bugs, dúvidas e solicitações dos produtos NEXACT.",
};

type AdminFeedbackPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const statusLabels = {
  archived: "Arquivado",
  "in-development": "Em desenvolvimento",
  "in-review": "Em análise",
  new: "Novo",
  published: "Publicado",
  resolved: "Resolvido",
} as const;

const categoryLabels = {
  bug: "Bug",
  interface: "Interface",
  licensing: "Licenciamento",
  other: "Outro",
  performance: "Desempenho",
  praise: "Elogio",
  question: "Dúvida",
  suggestion: "Sugestão",
  update: "Atualização",
} as const;

const priorityLabels = {
  critical: "Crítica",
  high: "Alta",
  low: "Baixa",
  medium: "Média",
} as const;

const channelLabels = {
  beta: "Beta",
  development: "Development",
  preview: "Preview",
  stable: "Stable",
} as const;

const statusTone = {
  archived: "outline",
  "in-development": "primary",
  "in-review": "secondary",
  new: "danger",
  published: "success",
  resolved: "success",
} as const;

const priorityTone = {
  critical: "danger",
  high: "danger",
  low: "outline",
  medium: "secondary",
} as const;

const statusOptions = Object.keys(statusLabels);
const categoryOptions = Object.keys(categoryLabels);
const priorityOptions = Object.keys(priorityLabels);
const channelOptions = Object.keys(channelLabels);

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function getTextValue(item: Record<string, unknown>, key: string) {
  const value = item[key];
  return typeof value === "string" ? value : null;
}

function getAppName(item: Record<string, unknown>) {
  const app = item.app;
  if (app && typeof app === "object" && "name" in app) {
    const name = (app as { name?: unknown }).name;
    if (typeof name === "string") return name;
  }

  return getTextValue(item, "appId") ?? "Produto não informado";
}

function formatDate(value: unknown) {
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) return "Data indisponível";

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

function buildFilterHref(key: string, value: string) {
  const params = new URLSearchParams();
  params.set(key, value);
  return `/admin/feedback?${params.toString()}`;
}

export default async function AdminFeedbackPage({
  searchParams,
}: AdminFeedbackPageProps) {
  const params = await searchParams;
  const parsed = feedbackListQuerySchema.partial().safeParse({
    category: firstParam(params.category),
    channel: firstParam(params.channel),
    order: firstParam(params.order) ?? "desc",
    platform: firstParam(params.platform),
    priority: firstParam(params.priority),
    product: firstParam(params.product),
    q: firstParam(params.q),
    sort: firstParam(params.sort) ?? "createdAt",
    status: firstParam(params.status),
  });

  const filters = parsed.success ? parsed.data : {};
  const result = await feedbackCenterService.listFeedbacks(filters);
  const feedbacks = result.ok ? result.data.data : [];
  const total = result.ok ? result.data.total : 0;
  const items = feedbacks as unknown as Record<string, unknown>[];

  const counts = {
    archived: items.filter(
      (item) => getTextValue(item, "statusLabel") === "archived",
    ).length,
    critical: items.filter(
      (item) => getTextValue(item, "priority") === "critical",
    ).length,
    inReview: items.filter(
      (item) => getTextValue(item, "statusLabel") === "in-review",
    ).length,
    new: items.filter((item) => getTextValue(item, "statusLabel") === "new")
      .length,
  };

  return (
    <div>
      <AdminPageHeader
        description="Centralize bugs, sugestões, dúvidas e diagnósticos enviados pelos produtos NEXACT, com triagem, prioridade, origem técnica e histórico auditável."
        eyebrow="NEXACT Admin · Feedback Center"
        title="Painel Central de Feedback"
      />

      <section
        aria-label="Indicadores do feedback"
        className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
      >
        {[
          ["Feedbacks", String(total), "Recebidos pela plataforma", "message"],
          ["Novos", String(counts.new), "Aguardando triagem inicial", "spark"],
          [
            "Em análise",
            String(counts.inReview),
            "Sob avaliação da equipe",
            "search",
          ],
          ["Críticos", String(counts.critical), "Prioridade máxima", "shield"],
        ].map(([label, value, meta, icon]) => (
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
        <form className="grid gap-4 lg:grid-cols-[1.5fr_repeat(4,minmax(0,1fr))_auto]">
          <label className="grid gap-2 text-sm font-semibold text-content-secondary">
            Pesquisa
            <Input
              aria-label="Pesquisar feedbacks"
              defaultValue={filters.q}
              name="q"
              placeholder="Buscar por título, descrição ou produto"
            />
          </label>

          <FeedbackSelect
            defaultValue={filters.status}
            label="Status"
            name="status"
            options={statusOptions.map((value) => [
              value,
              statusLabels[value as keyof typeof statusLabels],
            ])}
          />
          <FeedbackSelect
            defaultValue={filters.category}
            label="Categoria"
            name="category"
            options={categoryOptions.map((value) => [
              value,
              categoryLabels[value as keyof typeof categoryLabels],
            ])}
          />
          <FeedbackSelect
            defaultValue={filters.priority}
            label="Prioridade"
            name="priority"
            options={priorityOptions.map((value) => [
              value,
              priorityLabels[value as keyof typeof priorityLabels],
            ])}
          />
          <FeedbackSelect
            defaultValue={filters.channel}
            label="Canal"
            name="channel"
            options={channelOptions.map((value) => [
              value,
              channelLabels[value as keyof typeof channelLabels],
            ])}
          />

          <div className="flex items-end gap-2">
            <Button className="w-full lg:w-auto" type="submit">
              Filtrar
            </Button>
            <Link
              aria-label="Limpar filtros de feedback"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-slate-300 bg-white/90 px-5 py-2.5 text-sm font-semibold text-content-primary shadow-xs transition hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 lg:w-auto"
              href="/admin/feedback"
            >
              Limpar
            </Link>
          </div>
        </form>
      </Card>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Card className="overflow-hidden p-0">
          <div className="border-b border-slate-200 px-6 py-5">
            <Heading as="h2" size="sm">
              Caixa de entrada operacional
            </Heading>
            <Paragraph className="mt-2">
              Pesquisa, filtros e ordenação prontos para consumo pelas APIs
              centrais e pelo NEXACT Admin.
            </Paragraph>
          </div>

          {items.length > 0 ? (
            <div className="divide-y divide-slate-200">
              {items.map((item) => {
                const id = getTextValue(item, "id") ?? crypto.randomUUID();
                const status =
                  (getTextValue(item, "statusLabel") as
                    keyof typeof statusLabels | null) ?? "new";
                const priority =
                  (getTextValue(item, "priority") as
                    keyof typeof priorityLabels | null) ?? "medium";
                const category =
                  (getTextValue(item, "category") as
                    keyof typeof categoryLabels | null) ?? "other";
                const channel =
                  (getTextValue(item, "channel") as
                    keyof typeof channelLabels | null) ?? null;

                return (
                  <article
                    className="group grid gap-4 px-6 py-5 transition hover:bg-brand-50/45 xl:grid-cols-[1fr_auto]"
                    key={id}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={statusTone[status]}>
                          {statusLabels[status]}
                        </Badge>
                        <Badge variant={priorityTone[priority]}>
                          Prioridade {priorityLabels[priority]}
                        </Badge>
                        <Badge variant="outline">
                          {categoryLabels[category]}
                        </Badge>
                        {channel ? (
                          <Badge variant="ghost">
                            {channelLabels[channel]}
                          </Badge>
                        ) : null}
                      </div>

                      <h3 className="mt-4 text-lg font-bold tracking-[-0.02em] text-content-primary">
                        {getTextValue(item, "title") ?? "Feedback sem título"}
                      </h3>
                      <p className="mt-2 max-w-3xl text-sm leading-6 text-content-secondary">
                        {getTextValue(item, "description") ??
                          "Descrição ainda não disponível."}
                      </p>

                      <dl className="mt-4 grid gap-3 text-xs text-content-muted sm:grid-cols-2 lg:grid-cols-4">
                        <FeedbackMeta
                          label="Produto"
                          value={getAppName(item)}
                        />
                        <FeedbackMeta
                          label="Versão"
                          value={getTextValue(item, "productVersion") ?? "—"}
                        />
                        <FeedbackMeta
                          label="Plataforma"
                          value={getTextValue(item, "platform") ?? "—"}
                        />
                        <FeedbackMeta
                          label="Recebido"
                          value={formatDate(item.createdAt)}
                        />
                      </dl>
                    </div>

                    <div className="flex items-start justify-start xl:justify-end">
                      <Link
                        className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-content-primary shadow-xs transition hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
                        href={`/api/admin/feedback/${id}`}
                      >
                        Ver via API
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto grid size-14 place-items-center rounded-3xl bg-brand-50 text-brand-700">
                <LineIcon className="size-6" name="message" />
              </div>
              <Heading as="h3" className="mt-5" size="sm">
                Nenhum feedback encontrado
              </Heading>
              <Paragraph className="mx-auto mt-2 max-w-xl">
                Ajuste os filtros ou aguarde os produtos enviarem novos
                registros para a central de feedback.
              </Paragraph>
            </div>
          )}
        </Card>

        <aside className="grid content-start gap-6">
          <Card variant="secondary">
            <Badge className="border-cyan-300/20 bg-cyan-300/10 text-cyan-100">
              Fluxo oficial
            </Badge>
            <Heading as="h2" className="mt-4 text-white" size="sm">
              Triagem padronizada
            </Heading>
            <ol className="mt-5 grid gap-3 text-sm text-slate-300">
              {[
                "Novo feedback recebido pela API central.",
                "Equipe classifica categoria, prioridade e origem.",
                "Status evolui até resolução, publicação ou arquivamento.",
                "Histórico e observações internas permanecem auditáveis.",
              ].map((item, index) => (
                <li className="flex gap-3" key={item}>
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-cyan-300/15 text-xs font-bold text-cyan-100">
                    {index + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </Card>

          <Card>
            <Heading as="h2" size="sm">
              Filtros rápidos
            </Heading>
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                ["status", "new", "Novos"],
                ["status", "in-review", "Em análise"],
                ["priority", "critical", "Críticos"],
                ["category", "bug", "Bugs"],
                ["channel", "beta", "Beta"],
              ].map(([key, value, label]) => (
                <Link
                  className={cn(
                    "rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-content-secondary transition",
                    "hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700",
                  )}
                  href={buildFilterHref(key, value)}
                  key={`${key}-${value}`}
                >
                  {label}
                </Link>
              ))}
            </div>
          </Card>

          <Card>
            <Heading as="h2" size="sm">
              Endpoints do módulo
            </Heading>
            <div className="mt-4 grid gap-3 text-sm">
              {[
                "GET /api/v1/feedbacks",
                "POST /api/v1/feedbacks",
                "GET /api/admin/feedback",
                "PATCH /api/admin/feedback/:id",
                "GET /api/admin/feedback/:id/history",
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
      </div>
    </div>
  );
}

function FeedbackSelect({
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

function FeedbackMeta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-semibold uppercase tracking-[0.16em]">{label}</dt>
      <dd className="mt-1 font-medium text-content-secondary">{value}</dd>
    </div>
  );
}

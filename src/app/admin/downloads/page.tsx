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
  downloadCenterQuerySchema,
  downloadCenterService,
} from "@/server/downloads";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Central de Downloads",
  description:
    "Central oficial de instaladores, atualizações, utilitários, documentações e release notes da Plataforma NEXACT.",
};

type AdminDownloadsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const platformLabels = {
  android: "Android",
  ios: "iOS",
  linux: "Linux",
  macos: "macOS",
  web: "Web",
  windows: "Windows",
} as const;

const channelLabels = {
  beta: "Beta",
  development: "Development",
  preview: "Preview",
  stable: "Stable",
} as const;

const accessLabels = {
  admin: "Admin",
  authenticated: "Autenticado",
  license: "Licença",
  public: "Público",
} as const;

const categoryLabels = {
  documentation: "Documentação",
  driver: "Driver",
  installer: "Instalador",
  manual: "Manual",
  "release-notes": "Release Notes",
  tool: "Ferramenta",
  update: "Atualização",
  utility: "Utilitário",
} as const;

const statusVariant = {
  archived: "outline",
  blocked: "danger",
  draft: "secondary",
  "in-review": "primary",
  published: "success",
} as const;

const accessVariant = {
  admin: "danger",
  authenticated: "primary",
  license: "secondary",
  public: "success",
} as const;

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function formatBytes(value: number | null) {
  if (!value) return "Tamanho pendente";
  const units = ["B", "KB", "MB", "GB"];
  let size = value;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }
  return `${size.toFixed(size >= 10 ? 0 : 1)} ${units[unitIndex]}`;
}

function formatDate(value: string | null) {
  if (!value) return "Publicação pendente";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(
    new Date(value),
  );
}

function buildFilterHref(key: string, value: string) {
  const params = new URLSearchParams();
  params.set(key, value);
  return `/admin/downloads?${params.toString()}`;
}

export default async function AdminDownloadsPage({
  searchParams,
}: AdminDownloadsPageProps) {
  const params = await searchParams;
  const parsed = downloadCenterQuerySchema.partial().safeParse({
    access: firstParam(params.access),
    architecture: firstParam(params.architecture),
    category: firstParam(params.category),
    channel: firstParam(params.channel),
    includeUnavailable: firstParam(params.includeUnavailable) ?? "true",
    order: firstParam(params.order) ?? "desc",
    platform: firstParam(params.platform),
    product: firstParam(params.product),
    q: firstParam(params.q),
    recommendedOnly: firstParam(params.recommendedOnly),
    sort: firstParam(params.sort) ?? "publishedAt",
  });

  const filters = parsed.success ? parsed.data : {};
  const [catalogResult, historyResult] = await Promise.all([
    downloadCenterService.getCatalog(filters),
    downloadCenterService.getHistory(filters.product),
  ]);
  const catalog = catalogResult.ok ? catalogResult.data : null;
  const downloads = catalog?.data ?? [];
  const history = historyResult.ok ? historyResult.data : [];
  const recommended = catalog?.recommended ?? [];

  const metrics = [
    [
      "Arquivos",
      String(catalog?.total ?? 0),
      "Itens no catálogo oficial",
      "refresh",
    ],
    ["Recomendados", String(recommended.length), "Versões indicadas", "check"],
    [
      "Protegidos",
      String(downloads.filter((item) => item.accessLevel !== "public").length),
      "Controlados por sessão/licença",
      "shield",
    ],
    [
      "Downloads",
      String(downloads.reduce((total, item) => total + item.downloadCount, 0)),
      "Eventos auditados",
      "chart",
    ],
  ];

  return (
    <div>
      <AdminPageHeader
        description="Distribua instaladores, atualizações, utilitários, drivers, manuais e release notes por produto, plataforma, canal, arquitetura e licença."
        eyebrow="Distribuição Oficial"
        title="Central de Downloads"
      />

      <section
        aria-label="Indicadores da central de downloads"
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
        <form className="grid gap-4 lg:grid-cols-[1.5fr_repeat(5,minmax(0,1fr))_auto]">
          <label className="grid gap-2 text-sm font-semibold text-content-secondary">
            Pesquisa
            <Input
              aria-label="Pesquisar downloads"
              defaultValue={filters.q}
              name="q"
              placeholder="Produto, arquivo, versão ou canal"
            />
          </label>

          <DownloadSelect
            defaultValue={filters.platform}
            label="Plataforma"
            name="platform"
            options={Object.entries(platformLabels)}
          />
          <DownloadSelect
            defaultValue={filters.channel}
            label="Canal"
            name="channel"
            options={Object.entries(channelLabels)}
          />
          <DownloadSelect
            defaultValue={filters.category}
            label="Categoria"
            name="category"
            options={Object.entries(categoryLabels)}
          />
          <DownloadSelect
            defaultValue={filters.access}
            label="Acesso"
            name="access"
            options={Object.entries(accessLabels)}
          />
          <DownloadSelect
            defaultValue={filters.architecture}
            label="Arquitetura"
            name="architecture"
            options={[
              ["x64", "x64"],
              ["x86", "x86"],
              ["arm64", "ARM64"],
              ["universal", "Universal"],
            ]}
          />

          <div className="flex items-end gap-2">
            <Button className="w-full lg:w-auto" type="submit">
              Filtrar
            </Button>
            <Link
              className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-slate-300 bg-white/90 px-5 py-2.5 text-sm font-semibold text-content-primary shadow-xs transition hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 lg:w-auto"
              href="/admin/downloads"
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
                Catálogo oficial
              </Heading>
              <Paragraph className="mt-2" size="sm">
                Itens servidos por `/api/v1/downloads`, integrados a releases,
                licenciamento e auditoria.
              </Paragraph>
            </div>
            <Badge variant="primary">NexactCAD pronto para integração</Badge>
          </div>

          <div className="divide-y divide-slate-200">
            {downloads.length > 0 ? (
              downloads.map((download) => (
                <article
                  className="grid gap-5 px-6 py-5 transition hover:bg-brand-50/45 2xl:grid-cols-[1fr_auto]"
                  key={download.id}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {download.recommended ? (
                        <Badge variant="success">Recomendado</Badge>
                      ) : null}
                      <Badge variant={statusVariant[download.status]}>
                        {download.status}
                      </Badge>
                      <Badge variant={accessVariant[download.accessLevel]}>
                        {accessLabels[download.accessLevel]}
                      </Badge>
                      <Badge variant="outline">
                        {channelLabels[download.channel]}
                      </Badge>
                    </div>

                    <h3 className="mt-4 text-lg font-bold tracking-[-0.02em] text-content-primary">
                      {download.productName} {download.version}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-content-muted">
                      {download.fileName}
                    </p>
                    <p className="mt-3 max-w-3xl text-sm leading-6 text-content-secondary">
                      {download.releaseNotes ??
                        "Release notes ainda não publicadas para esta versão."}
                    </p>

                    <dl className="mt-4 grid gap-3 text-xs text-content-muted sm:grid-cols-2 lg:grid-cols-4">
                      <DownloadMeta
                        label="Plataforma"
                        value={platformLabels[download.platform]}
                      />
                      <DownloadMeta
                        label="Arquitetura"
                        value={download.architecture.toUpperCase()}
                      />
                      <DownloadMeta
                        label="Build"
                        value={download.buildNumber ?? "—"}
                      />
                      <DownloadMeta
                        label="Publicado em"
                        value={formatDate(download.publishedAt)}
                      />
                      <DownloadMeta
                        label="Tamanho"
                        value={formatBytes(download.sizeBytes)}
                      />
                      <DownloadMeta
                        label="Checksum"
                        value={download.checksum ?? "Pendente"}
                      />
                      <DownloadMeta
                        label="Assinatura"
                        value={download.digitalSignature ?? "Pendente"}
                      />
                      <DownloadMeta
                        label="Downloads"
                        value={String(download.downloadCount)}
                      />
                    </dl>
                  </div>

                  <div className="flex flex-col items-start gap-2 2xl:items-end">
                    <Link
                      className={cn(
                        "inline-flex min-h-10 items-center justify-center rounded-md border px-4 py-2 text-sm font-semibold shadow-xs transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500",
                        download.available
                          ? "border-brand-600 bg-brand-600 text-white hover:-translate-y-0.5 hover:bg-brand-700"
                          : "border-slate-300 bg-white text-content-secondary",
                      )}
                      href={`/api/v1/downloads/${download.id}`}
                    >
                      {download.available ? "Baixar" : "Arquivo pendente"}
                    </Link>
                    <Link
                      className="text-sm font-semibold text-brand-700 hover:text-brand-800"
                      href={`/api/v1/downloads/history?product=${download.productSlug}`}
                    >
                      Histórico da versão
                    </Link>
                  </div>
                </article>
              ))
            ) : (
              <div className="px-6 py-16 text-center">
                <div className="mx-auto grid size-14 place-items-center rounded-3xl bg-brand-50 text-brand-700">
                  <LineIcon className="size-6" name="refresh" />
                </div>
                <Heading as="h3" className="mt-5" size="sm">
                  Nenhum download encontrado
                </Heading>
                <Paragraph className="mx-auto mt-2 max-w-xl">
                  Ajuste os filtros ou publique uma release com instaladores
                  vinculados para alimentar a Central de Downloads.
                </Paragraph>
              </div>
            )}
          </div>
        </Card>

        <aside className="grid content-start gap-6">
          <Card variant="secondary">
            <Badge className="border-cyan-300/20 bg-cyan-300/10 text-cyan-100">
              Versão recomendada
            </Badge>
            <Heading as="h2" className="mt-4 text-white" size="sm">
              Download mais seguro primeiro
            </Heading>
            <Paragraph className="mt-3 text-slate-300" size="sm">
              A Central destaca automaticamente releases `Stable` publicadas e
              disponíveis como recomendadas para cada produto.
            </Paragraph>
          </Card>

          <Card>
            <Heading as="h2" size="sm">
              Filtros rápidos
            </Heading>
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                ["platform", "windows", "Windows"],
                ["channel", "stable", "Stable"],
                ["access", "license", "Com licença"],
                ["category", "installer", "Instaladores"],
                ["recommendedOnly", "true", "Recomendados"],
              ].map(([key, value, label]) => (
                <Link
                  className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-content-secondary transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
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
              Histórico por produto
            </Heading>
            <div className="mt-4 grid gap-3">
              {history.map((entry) => (
                <div
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                  key={entry.productSlug}
                >
                  <p className="font-semibold text-content-primary">
                    {entry.productName}
                  </p>
                  <p className="mt-1 text-sm text-content-secondary">
                    {entry.versions.length} versão(ões) preparada(s)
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
                "GET /api/v1/downloads",
                "GET /api/v1/downloads/latest",
                "GET /api/v1/downloads/history",
                "GET /api/v1/downloads/:id",
                "GET /api/admin/downloads",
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

function DownloadSelect({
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

function DownloadMeta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-semibold uppercase tracking-[0.16em]">{label}</dt>
      <dd className="mt-1 break-words font-medium text-content-secondary">
        {value}
      </dd>
    </div>
  );
}

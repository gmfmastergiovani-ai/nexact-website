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
import {
  identityListQuerySchema,
  identityManagementService,
} from "@/server/identity-management";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Usuários",
  description:
    "Gerenciamento central de usuários, vínculos, produtos, licenças, dispositivos e histórico do NEXACT ID.",
};

type AdminUsersPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type AdminUserRow = {
  createdAt?: Date | string;
  devicesCount?: number;
  email: string;
  feedbacksCount?: number;
  fullName: string;
  id: string;
  licensesCount?: number;
  membershipsCount?: number;
  organizationName?: string | null;
  role: string;
  status: string;
};

const statusVariant = {
  ACTIVE: "success",
  active: "success",
  ARCHIVED: "outline",
  archived: "outline",
  INACTIVE: "secondary",
  inactive: "secondary",
  PENDING: "primary",
  pending: "primary",
  SUSPENDED: "danger",
  suspended: "danger",
} as const;

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function formatDate(value?: Date | string) {
  if (!value) return "Sem histórico";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(
    new Date(value),
  );
}

function normalizeStatus(status: string) {
  return status.toLowerCase();
}

export default async function AdminUsersPage({
  searchParams,
}: AdminUsersPageProps) {
  const params = await searchParams;
  const parsed = identityListQuerySchema.partial().safeParse({
    order: firstParam(params.order) ?? "desc",
    q: firstParam(params.q),
    sort: firstParam(params.sort) ?? "createdAt",
    status: firstParam(params.status),
  });
  const filters = parsed.success ? parsed.data : {};
  const result = await identityManagementService.listUsers(filters);
  const users = (result.ok ? result.data.data : []) as AdminUserRow[];

  const metrics = [
    [
      "Usuários",
      String(users.length),
      "Contas consultáveis pelo Admin",
      "layers",
    ],
    [
      "Ativos",
      String(
        users.filter((user) => normalizeStatus(user.status) === "active")
          .length,
      ),
      "Sessões e contas em operação",
      "check",
    ],
    [
      "Dispositivos",
      String(
        users.reduce((total, user) => total + (user.devicesCount ?? 0), 0),
      ),
      "Equipamentos vinculados",
      "shield",
    ],
    [
      "Licenças",
      String(
        users.reduce((total, user) => total + (user.licensesCount ?? 0), 0),
      ),
      "Vínculos preparados",
      "chart",
    ],
  ];

  return (
    <div>
      <AdminPageHeader
        description="Consulte contas NEXACT ID, vínculos com organizações, licenças, dispositivos, produtos e histórico operacional sem acesso direto ao banco."
        eyebrow="Identidade Central"
        title="Usuários"
      />

      <section
        aria-label="Indicadores de usuários"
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
              aria-label="Pesquisar usuários"
              defaultValue={filters.q}
              name="q"
              placeholder="Nome, e-mail ou organização"
            />
          </label>
          <UserSelect
            defaultValue={filters.status}
            label="Status"
            name="status"
            options={[
              ["active", "Ativo"],
              ["pending", "Pendente"],
              ["suspended", "Suspenso"],
              ["inactive", "Inativo"],
              ["archived", "Arquivado"],
            ]}
          />
          <UserSelect
            defaultValue={filters.sort}
            label="Ordenar por"
            name="sort"
            options={[
              ["createdAt", "Cadastro"],
              ["name", "Nome"],
              ["email", "E-mail"],
              ["status", "Status"],
            ]}
          />
          <div className="flex items-end gap-2">
            <Button className="w-full lg:w-auto" type="submit">
              Filtrar
            </Button>
            <Link
              className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-slate-300 bg-white/90 px-5 py-2.5 text-sm font-semibold text-content-primary shadow-xs transition hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 lg:w-auto"
              href="/admin/users"
            >
              Limpar
            </Link>
          </div>
        </form>
      </Card>

      <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <Card className="overflow-hidden p-0">
          <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-5 md:flex-row md:items-center md:justify-between">
            <div>
              <Heading as="h2" size="sm">
                Contas centralizadas
              </Heading>
              <Paragraph className="mt-2" size="sm">
                Visão operacional preparada para CRUD, bloqueio, histórico,
                vínculos e permissões administrativas.
              </Paragraph>
            </div>
            <Badge variant="primary">NEXACT ID</Badge>
          </div>

          <div className="divide-y divide-slate-200">
            {users.length > 0 ? (
              users.map((user) => (
                <article
                  className="grid gap-5 px-6 py-5 transition hover:bg-brand-50/45 xl:grid-cols-[1fr_auto]"
                  key={user.id}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          statusVariant[
                            user.status as keyof typeof statusVariant
                          ] ?? "outline"
                        }
                      >
                        {normalizeStatus(user.status)}
                      </Badge>
                      <Badge variant="outline">{user.role}</Badge>
                      <Badge variant="secondary">
                        {user.organizationName ?? "Sem organização principal"}
                      </Badge>
                    </div>
                    <h3 className="mt-4 text-lg font-bold tracking-[-0.02em] text-content-primary">
                      {user.fullName}
                    </h3>
                    <p className="mt-1 break-words text-sm text-content-secondary">
                      {user.email}
                    </p>
                    <dl className="mt-4 grid gap-3 text-xs text-content-muted sm:grid-cols-2 lg:grid-cols-4">
                      <UserMeta
                        label="Cadastro"
                        value={formatDate(user.createdAt)}
                      />
                      <UserMeta
                        label="Organizações"
                        value={String(user.membershipsCount ?? 0)}
                      />
                      <UserMeta
                        label="Licenças"
                        value={String(user.licensesCount ?? 0)}
                      />
                      <UserMeta
                        label="Dispositivos"
                        value={String(user.devicesCount ?? 0)}
                      />
                    </dl>
                  </div>
                  <div className="flex flex-col items-start gap-2 xl:items-end">
                    <Badge variant="success">Histórico auditável</Badge>
                    <span className="text-xs text-content-muted">
                      ID: {user.id}
                    </span>
                  </div>
                </article>
              ))
            ) : (
              <div className="px-6 py-16 text-center">
                <div className="mx-auto grid size-14 place-items-center rounded-3xl bg-brand-50 text-brand-700">
                  <LineIcon className="size-6" name="search" />
                </div>
                <Heading as="h3" className="mt-5" size="sm">
                  Nenhum usuário encontrado
                </Heading>
                <Paragraph className="mx-auto mt-2 max-w-xl">
                  Ajuste os filtros ou aguarde novos cadastros pelo NEXACT ID.
                </Paragraph>
              </div>
            )}
          </div>
        </Card>

        <aside className="grid content-start gap-6">
          <Card variant="secondary">
            <Badge className="border-cyan-300/20 bg-cyan-300/10 text-cyan-100">
              Governança
            </Badge>
            <Heading as="h2" className="mt-4 text-white" size="sm">
              Uma conta para todo o ecossistema
            </Heading>
            <Paragraph className="mt-3 text-slate-300" size="sm">
              Usuários são gerenciados a partir do NEXACT ID e vinculados a
              organizações, equipes, licenças, dispositivos e produtos.
            </Paragraph>
          </Card>

          <Card>
            <Heading as="h2" size="sm">
              Ações preparadas
            </Heading>
            <ul className="mt-4 grid gap-3 text-sm text-content-secondary">
              {[
                "Pesquisa e filtros administrativos.",
                "Bloqueio, suspensão e reativação futura.",
                "Consulta de licenças, dispositivos e produtos.",
                "Histórico e auditoria para eventos críticos.",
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
              {["GET /api/admin/users", "GET /api/v1/users"].map((endpoint) => (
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

function UserSelect({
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

function UserMeta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-semibold uppercase tracking-[0.16em]">{label}</dt>
      <dd className="mt-1 break-words font-medium text-content-secondary">
        {value}
      </dd>
    </div>
  );
}

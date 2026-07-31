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
  invitationListQuerySchema,
} from "@/server/identity-management";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Organizações",
  description:
    "Gerenciamento central de organizações, equipes, convites e membros da Plataforma NEXACT.",
};

type AdminOrganizationsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type OrganizationRow = {
  billingEmail?: string | null;
  createdAt?: Date | string;
  id: string;
  invitationsCount?: number;
  licensesCount?: number;
  membersCount?: number;
  name: string;
  ownerName?: string | null;
  productsCount?: number;
  slug: string;
  status: string;
  teamsCount?: number;
  type?: string;
  typeLabel?: string;
};

type TeamRow = {
  companyName?: string;
  id: string;
  membersCount?: number;
  name: string;
  ownerName?: string | null;
  slug: string;
  status?: string;
  statusLabel?: string;
};

type InvitationRow = {
  companyName?: string;
  email: string;
  expiresAt?: Date | string;
  id: string;
  role?: string;
  roleLabel?: string;
  status?: string;
  statusLabel?: string;
};

const statusVariant = {
  ACTIVE: "success",
  active: "success",
  ARCHIVED: "outline",
  archived: "outline",
  CANCELED: "outline",
  canceled: "outline",
  EXPIRED: "danger",
  expired: "danger",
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
  if (!value) return "Não informado";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(
    new Date(value),
  );
}

function readableStatus(value?: string) {
  return value?.toLowerCase() ?? "pending";
}

export default async function AdminOrganizationsPage({
  searchParams,
}: AdminOrganizationsPageProps) {
  const params = await searchParams;
  const organizationFilters = identityListQuerySchema.partial().safeParse({
    order: firstParam(params.order) ?? "desc",
    q: firstParam(params.q),
    sort: firstParam(params.sort) ?? "createdAt",
    status: firstParam(params.status),
    type: firstParam(params.type),
  });
  const invitationFilters = invitationListQuerySchema.partial().safeParse({
    order: "desc",
    status: "pending",
  });

  const filters = organizationFilters.success ? organizationFilters.data : {};
  const [organizationsResult, teamsResult, invitationsResult] =
    await Promise.all([
      identityManagementService.listOrganizations(filters),
      identityManagementService.listTeams({ order: "desc" }),
      identityManagementService.listInvitations(
        invitationFilters.success ? invitationFilters.data : {},
      ),
    ]);

  const organizations = (
    organizationsResult.ok ? organizationsResult.data.data : []
  ) as OrganizationRow[];
  const teams = (teamsResult.ok ? teamsResult.data.data : []) as TeamRow[];
  const invitations = (
    invitationsResult.ok ? invitationsResult.data.data : []
  ) as InvitationRow[];

  const metrics = [
    [
      "Organizações",
      String(organizations.length),
      "Workspaces e empresas gerenciáveis",
      "layers",
    ],
    [
      "Membros",
      String(
        organizations.reduce(
          (total, organization) => total + (organization.membersCount ?? 0),
          0,
        ),
      ),
      "Vínculos ativos e preparados",
      "shield",
    ],
    ["Equipes", String(teams.length), "Grupos internos organizados", "chart"],
    [
      "Convites",
      String(invitations.length),
      "Entrada controlada por e-mail",
      "message",
    ],
  ];

  return (
    <div>
      <AdminPageHeader
        description="Administre organizações, equipes, convites e membros com rastreabilidade, validação server-side e integração com NEXACT ID, licenciamento e dispositivos."
        eyebrow="Governança Organizacional"
        title="Organizações"
      />

      <section
        aria-label="Indicadores de organizações"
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
              aria-label="Pesquisar organizações"
              defaultValue={filters.q}
              name="q"
              placeholder="Nome, slug, proprietário ou e-mail"
            />
          </label>
          <OrganizationSelect
            defaultValue={filters.type}
            label="Tipo"
            name="type"
            options={[
              ["individual", "Pessoa"],
              ["company", "Empresa"],
              ["office", "Escritório"],
              ["institution", "Instituição"],
              ["custom", "Custom"],
            ]}
          />
          <OrganizationSelect
            defaultValue={filters.status}
            label="Status"
            name="status"
            options={[
              ["active", "Ativa"],
              ["pending", "Pendente"],
              ["suspended", "Suspensa"],
              ["inactive", "Inativa"],
              ["archived", "Arquivada"],
            ]}
          />
          <OrganizationSelect
            defaultValue={filters.sort}
            label="Ordenar"
            name="sort"
            options={[
              ["createdAt", "Criação"],
              ["name", "Nome"],
              ["status", "Status"],
            ]}
          />
          <div className="flex items-end gap-2">
            <Button className="w-full lg:w-auto" type="submit">
              Filtrar
            </Button>
            <Link
              className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-slate-300 bg-white/90 px-5 py-2.5 text-sm font-semibold text-content-primary shadow-xs transition hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 lg:w-auto"
              href="/admin/organizations"
            >
              Limpar
            </Link>
          </div>
        </form>
      </Card>

      <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="grid gap-6">
          <Card className="overflow-hidden p-0">
            <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-5 md:flex-row md:items-center md:justify-between">
              <div>
                <Heading as="h2" size="sm">
                  Organizações registradas
                </Heading>
                <Paragraph className="mt-2" size="sm">
                  Estrutura preparada para proprietário, administradores,
                  membros, produtos, licenças e dispositivos.
                </Paragraph>
              </div>
              <Badge variant="primary">API-first</Badge>
            </div>

            <div className="divide-y divide-slate-200">
              {organizations.length > 0 ? (
                organizations.map((organization) => (
                  <article
                    className="grid gap-5 px-6 py-5 transition hover:bg-brand-50/45 xl:grid-cols-[1fr_auto]"
                    key={organization.id}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={
                            statusVariant[
                              organization.status as keyof typeof statusVariant
                            ] ?? "outline"
                          }
                        >
                          {readableStatus(organization.status)}
                        </Badge>
                        <Badge variant="outline">
                          {organization.typeLabel ??
                            organization.type?.toLowerCase() ??
                            "company"}
                        </Badge>
                        <Badge variant="secondary">
                          Owner: {organization.ownerName ?? "pendente"}
                        </Badge>
                      </div>
                      <h3 className="mt-4 text-lg font-bold tracking-[-0.02em] text-content-primary">
                        {organization.name}
                      </h3>
                      <p className="mt-1 font-mono text-xs text-content-muted">
                        {organization.slug}
                      </p>
                      <dl className="mt-4 grid gap-3 text-xs text-content-muted sm:grid-cols-2 lg:grid-cols-5">
                        <OrganizationMeta
                          label="Criada em"
                          value={formatDate(organization.createdAt)}
                        />
                        <OrganizationMeta
                          label="Membros"
                          value={String(organization.membersCount ?? 0)}
                        />
                        <OrganizationMeta
                          label="Equipes"
                          value={String(organization.teamsCount ?? 0)}
                        />
                        <OrganizationMeta
                          label="Licenças"
                          value={String(organization.licensesCount ?? 0)}
                        />
                        <OrganizationMeta
                          label="Convites"
                          value={String(organization.invitationsCount ?? 0)}
                        />
                      </dl>
                    </div>
                    <div className="flex flex-col items-start gap-2 xl:items-end">
                      <Badge variant="success">Auditável</Badge>
                      <span className="text-xs text-content-muted">
                        ID: {organization.id}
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
                    Nenhuma organização encontrada
                  </Heading>
                  <Paragraph className="mx-auto mt-2 max-w-xl">
                    Ajuste os filtros ou crie uma organização pela API
                    administrativa.
                  </Paragraph>
                </div>
              )}
            </div>
          </Card>
        </div>

        <aside className="grid content-start gap-6">
          <Card variant="secondary">
            <Badge className="border-cyan-300/20 bg-cyan-300/10 text-cyan-100">
              Estrutura P12
            </Badge>
            <Heading as="h2" className="mt-4 text-white" size="sm">
              Empresas, equipes e convites sob o mesmo modelo
            </Heading>
            <Paragraph className="mt-3 text-slate-300" size="sm">
              O módulo centraliza vínculos organizacionais e prepara RBAC,
              hierarquia, transferência de ownership e limites por licença.
            </Paragraph>
          </Card>

          <Card>
            <Heading as="h2" size="sm">
              Equipes
            </Heading>
            <div className="mt-4 grid gap-3">
              {teams.map((team) => (
                <div
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                  key={team.id}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-content-primary">
                      {team.name}
                    </p>
                    <Badge variant="outline">
                      {readableStatus(team.statusLabel ?? team.status)}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-content-secondary">
                    {team.companyName ?? "Organização pendente"} ·{" "}
                    {team.membersCount ?? 0} membro(s)
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <Heading as="h2" size="sm">
              Convites pendentes
            </Heading>
            <div className="mt-4 grid gap-3">
              {invitations.map((invitation) => (
                <div
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                  key={invitation.id}
                >
                  <p className="break-words font-semibold text-content-primary">
                    {invitation.email}
                  </p>
                  <p className="mt-1 text-sm text-content-secondary">
                    {invitation.companyName ?? "Organização"} ·{" "}
                    {invitation.roleLabel ?? invitation.role ?? "member"}
                  </p>
                  <p className="mt-2 text-xs text-content-muted">
                    Expira: {formatDate(invitation.expiresAt)}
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
                "GET /api/admin/organizations",
                "POST /api/admin/organizations",
                "GET /api/admin/organizations/teams",
                "POST /api/admin/organizations/invitations",
                "PATCH /api/admin/organizations/members/:id",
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

function OrganizationSelect({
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

function OrganizationMeta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-semibold uppercase tracking-[0.16em]">{label}</dt>
      <dd className="mt-1 break-words font-medium text-content-secondary">
        {value}
      </dd>
    </div>
  );
}

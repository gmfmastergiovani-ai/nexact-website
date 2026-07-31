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
import { iamPermissions, iamRoleDefinitions, iamService } from "@/server/iam";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  description:
    "Sistema central de perfis, papéis e permissões da Plataforma NEXACT.",
  title: "IAM/RBAC",
};

type AdminRolesPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const getParam = (
  params: Record<string, string | string[] | undefined>,
  key: string,
) => {
  const value = params[key];

  return Array.isArray(value) ? value[0] : value;
};

export default async function AdminRolesPage({
  searchParams,
}: AdminRolesPageProps) {
  const params = (await searchParams) ?? {};
  const q = getParam(params, "q");
  const status = getParam(params, "status");

  const [rolesResult, permissionsResult] = await Promise.all([
    iamService.listRoles({ q, status: status as never }),
    iamService.listPermissions({ q }),
  ]);

  const roles = rolesResult.ok ? rolesResult.data.data : [];
  const permissions = permissionsResult.ok ? permissionsResult.data.data : [];
  const modules = Array.from(
    new Set(iamPermissions.map((permission) => permission.module)),
  ).sort();
  const administrativeRoles = iamRoleDefinitions.filter((role) =>
    role.permissions.some((permission) => permission.includes(":administer")),
  );

  return (
    <>
      <AdminPageHeader
        description="Controle centralizado de acesso para usuários, organizações, equipes, produtos e módulos administrativos. A arquitetura combina RBAC, escopos, herança, políticas e trilha de auditoria."
        eyebrow="NEXACT Admin · Segurança"
        title="IAM/RBAC"
      />

      <section className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          ["Papéis oficiais", roles.length.toString(), "Perfis versionáveis"],
          [
            "Permissões",
            permissions.length.toString(),
            "Ações granulares por módulo",
          ],
          [
            "Módulos protegidos",
            modules.length.toString(),
            "Admin, licenças, downloads e mais",
          ],
          [
            "Papéis admin",
            administrativeRoles.length.toString(),
            "Acesso elevado com auditoria",
          ],
        ].map(([label, value, detail]) => (
          <Card className="p-5" key={label}>
            <p className="text-sm font-semibold text-content-secondary">
              {label}
            </p>
            <p className="mt-3 text-3xl font-black tracking-tight text-content-primary">
              {value}
            </p>
            <p className="text-content-tertiary mt-2 text-sm">{detail}</p>
          </Card>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="grid gap-6">
          <Card className="p-5">
            <form className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
              <Input
                aria-label="Pesquisar papéis ou permissões"
                defaultValue={q}
                name="q"
                placeholder="Pesquisar por papel, módulo ou permissão..."
              />
              <select
                aria-label="Filtrar por status"
                className="min-h-11 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-content-secondary shadow-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
                defaultValue={status ?? ""}
                name="status"
              >
                <option value="">Todos os status</option>
                <option value="active">Ativos</option>
                <option value="inactive">Inativos</option>
                <option value="archived">Arquivados</option>
              </select>
              <Button type="submit" variant="secondary">
                Filtrar
              </Button>
            </form>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-slate-200 p-5">
              <Heading as="h2" size="sm">
                Papéis oficiais
              </Heading>
              <Paragraph className="mt-2" size="sm">
                Catálogo preparado para criação, clonagem, herança, escopo e
                atribuição por organização, equipe, produto ou recurso.
              </Paragraph>
            </div>
            <div className="divide-y divide-slate-100">
              {roles.map((role) => (
                <article
                  className="grid gap-4 p-5 transition hover:bg-slate-50 lg:grid-cols-[1fr_auto]"
                  key={role.slug}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Heading as="h3" size="sm">
                        {role.name}
                      </Heading>
                      <Badge variant={role.system ? "primary" : "outline"}>
                        {role.system ? "Sistema" : "Custom"}
                      </Badge>
                      <Badge variant="secondary">{role.slug}</Badge>
                    </div>
                    <p className="mt-2 max-w-3xl text-sm text-content-secondary">
                      {role.description}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {(role.permissions ?? []).slice(0, 6).map((permission) =>
                        typeof permission === "string" ? (
                          <Badge key={permission} variant="outline">
                            {permission}
                          </Badge>
                        ) : (
                          <Badge key={permission.id} variant="outline">
                            {permission.permission.key}
                          </Badge>
                        ),
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                    <Badge variant="success">
                      {role.permissionsCount} permissões
                    </Badge>
                    <Badge variant="outline">
                      {role.assignmentsCount} usuários
                    </Badge>
                    <Badge variant="ghost">{role.childrenCount} heranças</Badge>
                  </div>
                </article>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <Heading as="h2" size="sm">
              Matriz de permissões
            </Heading>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {permissions.slice(0, 16).map((permission) => (
                <div
                  className="rounded-2xl border border-slate-200 bg-white p-4"
                  key={permission.key}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-bold text-content-primary">
                      {permission.key}
                    </p>
                    <Badge variant="secondary">{permission.module}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-content-secondary">
                    {permission.description}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <aside className="grid content-start gap-5">
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                <LineIcon className="size-5" name="shield" />
              </span>
              <div>
                <Heading as="h2" size="sm">
                  Proteção central
                </Heading>
                <p className="text-sm text-content-secondary">
                  APIs, Admin e produtos usando o mesmo contrato.
                </p>
              </div>
            </div>
            <ul className="mt-5 grid gap-3 text-sm text-content-secondary">
              {[
                "RBAC com papéis oficiais e customizados.",
                "Escopos por plataforma, organização, equipe e produto.",
                "Herança de papéis e políticas preparadas para ABAC.",
                "Eventos sensíveis registrados em auditoria.",
              ].map((item) => (
                <li className="flex gap-2" key={item}>
                  <span className="text-brand-700">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-6">
            <Heading as="h2" size="sm">
              Endpoints IAM
            </Heading>
            <div className="mt-4 grid gap-2">
              {[
                "/api/admin/iam/roles",
                "/api/admin/iam/permissions",
                "/api/admin/iam/assignments",
                "/api/admin/iam/role-permissions",
                "/api/admin/iam/bootstrap",
              ].map((endpoint) => (
                <code
                  className="rounded-xl bg-slate-950 px-3 py-2 text-xs font-semibold text-cyan-100"
                  key={endpoint}
                >
                  {endpoint}
                </code>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <Heading as="h2" size="sm">
              Documentação
            </Heading>
            <Paragraph className="mt-2" size="sm">
              Fluxos, permissões, escopos, herança, trilha de auditoria e
              contratos de API foram documentados para evolução segura.
            </Paragraph>
            <Link
              className="mt-5 inline-flex text-sm font-bold text-brand-700 hover:text-brand-900"
              href="/api/v1/openapi.json"
            >
              Ver OpenAPI preparado →
            </Link>
          </Card>
        </aside>
      </section>
    </>
  );
}

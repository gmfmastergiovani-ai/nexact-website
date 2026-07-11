import { AdminDataTable } from "@/components/admin/AdminDataTable";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LineIcon } from "@/components/marketing/LineIcon";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { IconBox } from "@/components/ui/IconBox";
import { Input } from "@/components/ui/Input";
import { Paragraph } from "@/components/ui/Paragraph";
import { adminRows, type AdminModule } from "@/data/admin";

type AdminModulePageProps = {
  module: AdminModule;
};

export function AdminModulePage({ module }: AdminModulePageProps) {
  return (
    <>
      <AdminPageHeader
        description={`${module.description}. Módulo preparado para busca, filtros, CRUD, auditoria e integração progressiva com Prisma/Supabase.`}
        title={module.label}
      />

      <section className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="grid gap-6">
          <Card className="p-5">
            <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
              <Input
                aria-label={`Pesquisar em ${module.label}`}
                placeholder={`Pesquisar em ${module.label.toLowerCase()}...`}
              />
              <Badge className="justify-center px-4 py-3" variant="outline">
                Filtros preparados
              </Badge>
              <Badge className="justify-center px-4 py-3" variant="primary">
                CRUD seguro
              </Badge>
            </div>
          </Card>

          <AdminDataTable
            rows={adminRows}
            title={`Registros recentes · ${module.label}`}
          />
        </div>

        <aside className="grid gap-5">
          <Card className="p-6">
            <IconBox>
              <LineIcon className="size-5" name={module.icon} />
            </IconBox>
            <Heading as="h2" className="mt-5" size="sm">
              Permissão
            </Heading>
            <Paragraph className="mt-2" size="sm">
              Este módulo exige `{module.permission}` e registra eventos
              críticos em auditoria.
            </Paragraph>
          </Card>

          <Card className="p-6">
            <Heading as="h2" size="sm">
              Ações preparadas
            </Heading>
            <ul className="mt-5 grid gap-3 text-sm text-content-secondary">
              {module.actions.map((action) => (
                <li className="flex gap-2" key={action}>
                  <span className="text-brand-700">✓</span>
                  {action}
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-6">
            <Heading as="h2" size="sm">
              Indicadores
            </Heading>
            <ul className="mt-5 grid gap-3">
              {module.kpis.map((kpi) => (
                <li
                  className="rounded-2xl bg-slate-50 p-3 text-sm font-semibold text-content-secondary"
                  key={kpi}
                >
                  {kpi}
                </li>
              ))}
            </ul>
          </Card>
        </aside>
      </section>
    </>
  );
}

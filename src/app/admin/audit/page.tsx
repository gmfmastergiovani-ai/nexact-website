import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Input } from "@/components/ui/Input";
import { observabilityService } from "@/server/observability";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Auditoria" };

type AdminAuditPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const getParam = (
  params: Record<string, string | string[] | undefined>,
  key: string,
) => {
  const value = params[key];

  return Array.isArray(value) ? value[0] : value;
};

export default async function AdminAuditPage({
  searchParams,
}: AdminAuditPageProps) {
  const params = (await searchParams) ?? {};
  const q = getParam(params, "q");
  const result = await observabilityService.listAudit({ q });
  const audit = result.ok ? result.data.data : [];

  return (
    <>
      <AdminPageHeader
        description="Trilha permanente de auditoria para alterações administrativas, permissões, licenças, produtos, organizações, usuários e configurações."
        eyebrow="NEXACT Admin · Segurança"
        title="Auditoria"
      />

      <Card className="mb-6 p-5">
        <form>
          <Input
            aria-label="Pesquisar auditoria"
            defaultValue={q}
            name="q"
            placeholder="Pesquisar ação, entidade ou identificador..."
          />
        </form>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-200 p-5">
          <Heading as="h2" size="sm">
            Eventos auditáveis
          </Heading>
        </div>
        <div className="divide-y divide-slate-100">
          {audit.length > 0 ? (
            audit.map((event) => (
              <article
                className="grid gap-3 p-5 md:grid-cols-[1fr_auto]"
                key={event.id}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="primary">{event.entityType}</Badge>
                    <p className="font-bold text-content-primary">
                      {event.action}
                    </p>
                  </div>
                  <p className="mt-2 text-sm text-content-secondary">
                    Ator: {event.actor?.email ?? event.actorId ?? "sistema"} ·
                    Entidade: {event.entityId ?? "não informada"}
                  </p>
                  <p className="text-content-tertiary mt-2 text-xs">
                    IP: {event.ipAddress ?? "não informado"}
                  </p>
                </div>
                <p className="text-content-tertiary text-sm">
                  {event.createdAt.toLocaleString("pt-BR")}
                </p>
              </article>
            ))
          ) : (
            <p className="p-5 text-sm text-content-secondary">
              Nenhum evento de auditoria encontrado para os filtros atuais.
            </p>
          )}
        </div>
      </Card>
    </>
  );
}

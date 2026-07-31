import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Input } from "@/components/ui/Input";
import { observabilityService } from "@/server/observability";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Logs" };

type AdminLogsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const getParam = (
  params: Record<string, string | string[] | undefined>,
  key: string,
) => {
  const value = params[key];

  return Array.isArray(value) ? value[0] : value;
};

export default async function AdminLogsPage({
  searchParams,
}: AdminLogsPageProps) {
  const params = (await searchParams) ?? {};
  const q = getParam(params, "q");
  const level = getParam(params, "level");
  const service = getParam(params, "service");
  const result = await observabilityService.listLogs({ level, q, service });
  const logs = result.ok ? result.data.data : [];

  return (
    <>
      <AdminPageHeader
        description="Logs técnicos centralizados com severidade, origem, serviço, identificador de requisição e metadados para diagnóstico operacional."
        eyebrow="NEXACT Admin · Observabilidade"
        title="Logs"
      />

      <Card className="mb-6 p-5">
        <form className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <Input
            aria-label="Pesquisar logs"
            defaultValue={q}
            name="q"
            placeholder="Pesquisar mensagem, contexto ou request id..."
          />
          <select
            aria-label="Filtrar severidade"
            className="min-h-11 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-content-secondary shadow-xs"
            defaultValue={level ?? ""}
            name="level"
          >
            <option value="">Todas</option>
            <option value="debug">Debug</option>
            <option value="info">Info</option>
            <option value="warn">Warn</option>
            <option value="error">Error</option>
          </select>
          <Input
            aria-label="Filtrar serviço"
            defaultValue={service}
            name="service"
            placeholder="Serviço"
          />
        </form>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-200 p-5">
          <Heading as="h2" size="sm">
            Registros recentes
          </Heading>
        </div>
        <div className="divide-y divide-slate-100">
          {logs.length > 0 ? (
            logs.map((log) => (
              <article
                className="grid gap-3 p-5 md:grid-cols-[1fr_auto]"
                key={log.id}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={log.level === "error" ? "danger" : "secondary"}
                    >
                      {log.level}
                    </Badge>
                    <p className="font-bold text-content-primary">
                      {log.service ?? log.context}
                    </p>
                  </div>
                  <p className="mt-2 text-sm text-content-secondary">
                    {log.message}
                  </p>
                  <p className="text-content-tertiary mt-2 text-xs">
                    Request: {log.requestId ?? "não informado"}
                  </p>
                </div>
                <p className="text-content-tertiary text-sm">
                  {log.createdAt.toLocaleString("pt-BR")}
                </p>
              </article>
            ))
          ) : (
            <p className="p-5 text-sm text-content-secondary">
              Nenhum log encontrado para os filtros atuais.
            </p>
          )}
        </div>
      </Card>
    </>
  );
}

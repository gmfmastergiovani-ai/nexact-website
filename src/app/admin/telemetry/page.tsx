import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LineIcon } from "@/components/marketing/LineIcon";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { telemetryService } from "@/server/telemetry";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  description:
    "Telemetria opt-in, diagnóstico técnico e relatórios agregados da Plataforma NEXACT.",
  title: "Telemetria e Diagnóstico",
};

export default async function AdminTelemetryPage() {
  const result = await telemetryService.getDashboard();
  const dashboard = result.ok ? result.data : null;

  const summary = dashboard?.summary ?? {
    criticalEvents: 0,
    diagnosticReports: 0,
    events24h: 0,
    optedInSubjects: 0,
    totalEvents: 0,
  };

  return (
    <>
      <AdminPageHeader
        description="Acompanhe sinais técnicos enviados somente por usuários que aceitaram participar. O módulo coleta dados mínimos de versão, ambiente, desempenho, erros e relatórios manuais com pré-visualização."
        eyebrow="NEXACT Admin · Opt-in"
        title="Telemetria e Diagnóstico"
      />

      <section
        aria-label="Resumo de telemetria"
        className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-5"
      >
        {[
          ["Opt-ins ativos", summary.optedInSubjects, "Consentimento aceito"],
          ["Eventos 24h", summary.events24h, "Sinais técnicos recentes"],
          ["Eventos totais", summary.totalEvents, "Base operacional"],
          ["Críticos", summary.criticalEvents, "Falhas prioritárias"],
          ["Relatórios", summary.diagnosticReports, "Enviados manualmente"],
        ].map(([label, value, detail]) => (
          <Card className="p-5" interactive key={String(label)}>
            <p className="text-sm font-semibold text-content-secondary">
              {label}
            </p>
            <p className="mt-3 text-3xl font-black tracking-tight text-content-primary">
              {String(value)}
            </p>
            <p className="text-content-tertiary mt-2 text-sm">
              {String(detail)}
            </p>
          </Card>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="grid gap-6">
          <Card className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <Heading as="h2" size="sm">
                  Performance agregada
                </Heading>
                <Paragraph className="mt-2">
                  Métricas técnicas anonimizadas para identificar lentidão,
                  degradação e falhas por versão.
                </Paragraph>
              </div>
              <Badge variant="success">Somente opt-in</Badge>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <MetricBlock
                label="Inicialização média"
                value={`${dashboard?.performance.averageStartupMs ?? 0}ms`}
              />
              <MetricBlock
                label="APIs média"
                value={`${dashboard?.performance.averageApiMs ?? 0}ms`}
              />
            </div>

            <div className="mt-6 grid gap-3">
              {(dashboard?.performance.slowOperations ?? []).map((item) => (
                <div
                  className="rounded-2xl border border-slate-200 bg-white p-4"
                  key={item.operation}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-bold text-content-primary">
                      {item.operation}
                    </p>
                    <Badge variant="outline">{item.averageMs}ms</Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <Heading as="h2" size="sm">
              Falhas por versão
            </Heading>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {(dashboard?.failuresByVersion ?? []).length > 0 ? (
                dashboard?.failuresByVersion.map((item) => (
                  <div
                    className="rounded-2xl bg-rose-50 p-4"
                    key={item.version}
                  >
                    <p className="text-sm font-semibold text-rose-900">
                      {item.version}
                    </p>
                    <p className="mt-2 text-2xl font-black text-rose-950">
                      {item.count}
                    </p>
                  </div>
                ))
              ) : (
                <Paragraph>
                  Nenhuma falha crítica registrada na amostra atual.
                </Paragraph>
              )}
            </div>
          </Card>

          <Card className="p-6">
            <Heading as="h2" size="sm">
              Relatórios técnicos recentes
            </Heading>
            <div className="mt-5 grid gap-3">
              {(dashboard?.recentReports ?? []).length > 0 ? (
                dashboard?.recentReports.map((report) => (
                  <article
                    className="rounded-2xl border border-slate-200 bg-white p-4"
                    key={report.id}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="primary">
                        {report.runtime.appVersion}
                      </Badge>
                      <Badge variant="outline">{report.runtime.osName}</Badge>
                      <Badge variant="secondary">{report.status}</Badge>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-content-secondary">
                      {report.problemDescription}
                    </p>
                  </article>
                ))
              ) : (
                <Paragraph>
                  Nenhum relatório manual foi enviado até o momento.
                </Paragraph>
              )}
            </div>
          </Card>
        </div>

        <aside className="grid content-start gap-6">
          <Card variant="secondary">
            <span className="grid size-11 place-items-center rounded-2xl bg-cyan-300/15 text-cyan-100">
              <LineIcon className="size-5" name="shield" />
            </span>
            <Heading as="h2" className="mt-5 text-white" size="sm">
              Regras de privacidade
            </Heading>
            <div className="mt-4 grid gap-3 text-sm leading-6 text-slate-300">
              <p>Opt-in obrigatório antes de qualquer envio.</p>
              <p>Arquivos, desenhos e documentos do usuário são proibidos.</p>
              <p>Metadados e logs são sanitizados antes do armazenamento.</p>
              <p>
                Retenção técnica prevista:{" "}
                {dashboard?.privacy.retentionDays ?? 90} dias.
              </p>
            </div>
          </Card>

          <Card className="p-6">
            <Heading as="h2" size="sm">
              Consentimentos
            </Heading>
            <div className="mt-5 grid gap-3">
              <MetricBlock
                label="Aceitos"
                value={String(dashboard?.consent.accepted ?? 0)}
              />
              <MetricBlock
                label="Recusados"
                value={String(dashboard?.consent.declined ?? 0)}
              />
              <MetricBlock
                label="Revogados"
                value={String(dashboard?.consent.revoked ?? 0)}
              />
            </div>
          </Card>

          <Card className="p-6">
            <Heading as="h2" size="sm">
              Plataformas afetadas
            </Heading>
            <div className="mt-4 grid gap-3">
              {(dashboard?.mostAffectedPlatforms ?? []).map((item) => (
                <div
                  className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-sm"
                  key={item.os}
                >
                  <span className="font-semibold text-content-primary">
                    {item.os}
                  </span>
                  <Badge variant="outline">{item.count}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </aside>
      </section>
    </>
  );
}

function MetricBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-sm font-semibold text-content-secondary">{label}</p>
      <p className="mt-2 text-2xl font-black tracking-tight text-content-primary">
        {value}
      </p>
    </div>
  );
}

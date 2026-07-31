import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LineIcon } from "@/components/marketing/LineIcon";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { observabilityService } from "@/server/observability";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  description:
    "Monitoramento central da saúde, métricas, alertas e eventos da Plataforma NEXACT.",
  title: "Monitoramento",
};

export default async function AdminAnalyticsPage() {
  const result = await observabilityService.getDashboard();
  const dashboard = result.ok ? result.data : null;

  const summary = dashboard?.summary ?? {
    activeSessions: 0,
    criticalAlerts: 0,
    downloads: 0,
    errors24h: 0,
    events24h: 0,
    feedbacks: 0,
  };

  return (
    <>
      <AdminPageHeader
        description="Painel central de monitoramento, observabilidade e diagnóstico da Plataforma NEXACT. Reúne saúde dos serviços, métricas de runtime, erros recentes, alertas e eventos críticos."
        eyebrow="NEXACT Admin · Observabilidade"
        title="Monitoramento"
      />

      <section className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[
          ["Erros 24h", summary.errors24h, "Falhas registradas", "danger"],
          ["Eventos 24h", summary.events24h, "Auditoria recente", "brand"],
          ["Sessões ativas", summary.activeSessions, "NEXACT ID", "success"],
          ["Downloads", summary.downloads, "Central oficial", "brand"],
          ["Feedbacks", summary.feedbacks, "Entradas recebidas", "warning"],
          [
            "Alertas críticos",
            summary.criticalAlerts,
            "Atenção operacional",
            "danger",
          ],
        ].map(([label, value, detail, variant]) => (
          <Card className="p-5" key={label}>
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-content-secondary">
                {label}
              </p>
              <Badge variant={variant === "danger" ? "danger" : "primary"}>
                live
              </Badge>
            </div>
            <p className="mt-3 text-3xl font-black tracking-tight text-content-primary">
              {String(value)}
            </p>
            <p className="text-content-tertiary mt-2 text-sm">
              {String(detail)}
            </p>
          </Card>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="grid gap-6">
          <Card className="p-6">
            <Heading as="h2" size="sm">
              Saúde dos serviços
            </Heading>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {(dashboard?.health.services ?? []).map((service) => (
                <div
                  className="rounded-2xl border border-slate-200 bg-white p-4"
                  key={service.name}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-bold text-content-primary">
                      {service.name}
                    </p>
                    <Badge variant="success">{service.status}</Badge>
                  </div>
                  {"latencyMs" in service ? (
                    <p className="mt-2 text-sm text-content-secondary">
                      Latência estimada: {service.latencyMs}ms
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <Heading as="h2" size="sm">
              Métricas de runtime
            </Heading>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {(dashboard?.metrics ?? []).map((metric) => (
                <div className="rounded-2xl bg-slate-50 p-4" key={metric.label}>
                  <p className="text-sm font-semibold text-content-secondary">
                    {metric.label}
                  </p>
                  <p className="mt-2 text-2xl font-black text-content-primary">
                    {metric.value}
                    <span className="text-content-tertiary ml-1 text-sm">
                      {metric.unit}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <aside className="grid content-start gap-5">
          <Card className="p-6">
            <span className="grid size-11 place-items-center rounded-2xl bg-brand-50 text-brand-700">
              <LineIcon className="size-5" name="chart" />
            </span>
            <Heading as="h2" className="mt-5" size="sm">
              Status geral
            </Heading>
            <Paragraph className="mt-2" size="sm">
              Estado atual:{" "}
              <span className="font-bold text-content-primary">
                {dashboard?.health.status ?? "operational"}
              </span>
            </Paragraph>
            <Paragraph className="mt-2" size="sm">
              Banco: {dashboard?.database.mode ?? "safe-fallback"}
            </Paragraph>
          </Card>

          <Card className="p-6">
            <Heading as="h2" size="sm">
              Alertas recentes
            </Heading>
            <div className="mt-4 grid gap-3">
              {(dashboard?.alerts ?? []).length > 0 ? (
                dashboard?.alerts.map((alert) => (
                  <div
                    className="rounded-2xl border border-slate-200 p-3 text-sm"
                    key={alert.id}
                  >
                    <p className="font-bold text-content-primary">
                      {alert.title}
                    </p>
                    <p className="mt-1 text-content-secondary">
                      {alert.service} · {alert.severity}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-content-secondary">
                  Nenhum alerta aberto no momento.
                </p>
              )}
            </div>
          </Card>
        </aside>
      </section>
    </>
  );
}

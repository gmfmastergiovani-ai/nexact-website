import type { Metadata } from "next";
import Link from "next/link";

import { AdminDataTable } from "@/components/admin/AdminDataTable";
import { AdminMetricCard } from "@/components/admin/AdminMetricCard";
import { AdminModuleCard } from "@/components/admin/AdminModuleCard";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { adminModules } from "@/data/admin";
import { adminOverviewService } from "@/server/admin/admin-overview-service";

export const metadata: Metadata = {
  title: "Dashboard Executivo",
  description: "Visão executiva do ecossistema administrativo NEXACT.",
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const overviewResult = await adminOverviewService.getOverview();
  const overview = overviewResult.ok ? overviewResult.data : null;
  const metrics = overview?.metrics ?? [];
  const rows = overview?.rows ?? [];
  const events = overview?.events ?? [];

  return (
    <>
      <AdminPageHeader
        description="Visão central para operação, crescimento, segurança, feedbacks, licenças, downloads e saúde da plataforma."
        title="Dashboard Executivo"
      />

      <section
        aria-label="Métricas executivas"
        className="grid gap-4 md:grid-cols-2 2xl:grid-cols-6"
      >
        {metrics.map((metric) => (
          <AdminMetricCard key={metric.label} metric={metric} />
        ))}
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
        <AdminDataTable rows={rows} title="Operação em destaque" />
        <Card className="p-6">
          <Heading as="h2" size="sm">
            Últimos eventos
          </Heading>
          <Paragraph className="mt-3" size="sm">
            Eventos operacionais preparados para auditoria, logs e automações.
          </Paragraph>
          <div className="mt-5 grid gap-3">
            {events.map((event) => (
              <div
                className="rounded-2xl border border-slate-200 bg-white p-4 text-sm font-medium text-content-secondary"
                key={event}
              >
                {event}
              </div>
            ))}
          </div>
          {overview ? (
            <Paragraph className="mt-4" size="sm">
              Modo:{" "}
              {overview.database.mode === "live"
                ? "dados reais do banco central"
                : "fallback seguro até o banco estar configurado"}
              .
            </Paragraph>
          ) : null}
        </Card>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between gap-4">
          <Heading as="h2" size="sm">
            Atalhos rápidos
          </Heading>
          <Link
            className="text-sm font-bold text-brand-700 hover:text-brand-900"
            href="/admin/analytics"
          >
            Ver analytics →
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {adminModules.slice(0, 8).map((module) => (
            <AdminModuleCard key={module.href} module={module} />
          ))}
        </div>
      </section>
    </>
  );
}

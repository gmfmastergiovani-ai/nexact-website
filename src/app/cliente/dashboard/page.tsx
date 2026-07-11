import type { Metadata } from "next";
import Link from "next/link";

import { AppCard } from "@/components/client/AppCard";
import { ClientPageHeader } from "@/components/client/ClientPageHeader";
import { DashboardCard } from "@/components/client/DashboardCard";
import { LineIcon } from "@/components/marketing/LineIcon";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { IconBox } from "@/components/ui/IconBox";
import { Paragraph } from "@/components/ui/Paragraph";
import {
  clientApps,
  clientFeedbacks,
  clientLicenses,
  clientNavigation,
  clientNotifications,
  clientProfile,
} from "@/data/client-portal";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Visão geral da conta, aplicativos e atividades da NEXACT.",
};

export default function ClientDashboardPage() {
  const activeApps = clientApps.filter((app) => app.status !== "Em breve");
  const unreadNotifications = clientNotifications.filter((item) => !item.read);

  return (
    <>
      <ClientPageHeader
        description="Acompanhe aplicativos, licenças, atualizações, downloads e atalhos importantes em um único painel preparado para o ecossistema NEXACT."
        title={`Bem-vindo de volta, ${clientProfile.name.split(" ")[0]}.`}
      />

      <section
        aria-label="Resumo da conta"
        className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
      >
        <DashboardCard
          description="Aplicativos liberados ou em beta para esta conta."
          icon={<LineIcon className="size-6" name="layers" />}
          title="Aplicativos ativos"
          value={String(activeApps.length)}
        />
        <DashboardCard
          description="Planos estruturados para futura integração de cobrança."
          icon={<LineIcon className="size-6" name="check" />}
          title="Licenças"
          value={String(clientLicenses.length)}
        />
        <DashboardCard
          description="Contribuições beta registradas nos dados simulados."
          icon={<LineIcon className="size-6" name="message" />}
          title="Feedbacks enviados"
          value={String(clientFeedbacks.length)}
        />
        <DashboardCard
          description="Mensagens pendentes de leitura no centro de notificações."
          icon={<LineIcon className="size-6" name="refresh" />}
          title="Notificações novas"
          value={String(unreadNotifications.length)}
        />
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div>
          <div className="mb-4 flex items-center justify-between gap-4">
            <Heading as="h2" size="sm">
              Aplicativos em destaque
            </Heading>
            <Link
              className="text-sm font-semibold text-brand-700 hover:text-brand-900"
              href="/cliente/apps"
            >
              Ver todos
            </Link>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {clientApps.slice(0, 4).map((app) => (
              <AppCard app={app} key={app.id} />
            ))}
          </div>
        </div>

        <Card className="p-6">
          <Heading as="h2" size="sm">
            Atalhos rápidos
          </Heading>
          <Paragraph className="mt-2" size="sm">
            Caminhos frequentes para reduzir cliques no dia a dia.
          </Paragraph>
          <div className="mt-5 grid gap-3">
            {clientNavigation.slice(2, 8).map((item) => (
              <Link
                className="hover:shadow-card group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 transition hover:-translate-y-0.5 hover:border-brand-200"
                href={item.href}
                key={item.href}
              >
                <IconBox className="size-10">
                  <LineIcon className="size-4" name={item.icon} />
                </IconBox>
                <span>
                  <span className="block text-sm font-bold text-content-primary">
                    {item.label}
                  </span>
                  <span className="block text-xs text-content-muted">
                    {item.description}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </Card>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-3">
        {["Downloads recentes", "Últimos acessos", "Atualizações"].map(
          (title) => (
            <Card className="p-6" key={title}>
              <Heading as="h2" size="sm">
                {title}
              </Heading>
              <Paragraph className="mt-3" size="sm">
                Estrutura visual pronta para receber eventos reais quando o
                backend for conectado.
              </Paragraph>
            </Card>
          ),
        )}
      </section>
    </>
  );
}

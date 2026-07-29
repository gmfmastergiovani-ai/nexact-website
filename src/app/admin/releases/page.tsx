import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { distributionService } from "@/server/distribution";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Releases",
  description: "Gerenciamento centralizado de releases da Plataforma NEXACT.",
};

const channelLabel = {
  beta: "Beta",
  development: "Development",
  preview: "Preview",
  stable: "Stable",
} as const;

const statusVariant = {
  archived: "outline",
  draft: "secondary",
  "in-review": "primary",
  paused: "danger",
  published: "success",
} as const;

export default async function AdminReleasesPage() {
  const releasesResult = await distributionService.listReleases();
  const releases = releasesResult.ok ? releasesResult.data : [];

  return (
    <>
      <AdminPageHeader
        description="Cadastre, revise, publique, clone e acompanhe versões de qualquer produto NEXACT por APIs administrativas protegidas."
        eyebrow="Distribuição de Software"
        title="Gerenciamento de Releases"
      />

      <section className="grid gap-5 lg:grid-cols-4">
        {[
          ["Canais", "Development · Preview · Beta · Stable"],
          ["Publicação", "Imediata, agendada ou pausada"],
          ["Arquivos", "Instaladores, checksums e assinaturas"],
          ["Auditoria", "Histórico completo por release"],
        ].map(([title, description]) => (
          <Card interactive key={title}>
            <Heading as="h2" size="sm">
              {title}
            </Heading>
            <Paragraph className="mt-3" size="sm">
              {description}
            </Paragraph>
          </Card>
        ))}
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-[1fr_24rem]">
        <Card className="overflow-hidden p-0">
          <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-5 md:flex-row md:items-center md:justify-between">
            <div>
              <Heading as="h2" size="sm">
                Releases cadastradas
              </Heading>
              <Paragraph className="mt-2" size="sm">
                Dados servidos por `distributionService` e preparados para CRUD
                real via `/api/admin/releases`.
              </Paragraph>
            </div>
            <Button disabled size="sm" variant="outline">
              Nova release via API
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-[0.18em] text-content-muted">
                <tr>
                  <th className="px-6 py-4">Produto</th>
                  <th className="px-6 py-4">Versão</th>
                  <th className="px-6 py-4">Canal</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Arquivos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {releases.map((release) => (
                  <tr
                    className="transition hover:bg-brand-50/40"
                    key={release.id}
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-content-primary">
                        {release.appName}
                      </p>
                      <p className="text-xs text-content-muted">
                        {release.title}
                      </p>
                    </td>
                    <td className="px-6 py-4 font-semibold text-content-primary">
                      {release.version}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="outline">
                        {channelLabel[release.channel]}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={statusVariant[release.status]}>
                        {release.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-content-secondary">
                      {release.installers.length} arquivo(s)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <aside className="grid gap-5">
          <Card>
            <Heading as="h2" size="sm">
              Operações disponíveis
            </Heading>
            <ul className="mt-5 grid gap-3 text-sm text-content-secondary">
              {[
                "POST /api/admin/releases",
                "PATCH /api/admin/releases/:id",
                "POST /api/admin/releases/:id/publish",
                "POST /api/admin/releases/:id/cancel",
                "POST /api/admin/releases/:id/clone",
                "GET /api/admin/releases/:id/history",
              ].map((endpoint) => (
                <li
                  className="rounded-2xl bg-slate-50 p-3 font-mono text-xs"
                  key={endpoint}
                >
                  {endpoint}
                </li>
              ))}
            </ul>
          </Card>

          <Card variant="primary">
            <Heading as="h2" size="sm">
              Próximo passo operacional
            </Heading>
            <Paragraph className="mt-3" size="sm">
              Conectar o formulário visual ao endpoint protegido depois que o
              fluxo de login administrativo por sessão estiver ativo no Admin.
            </Paragraph>
          </Card>
        </aside>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

import { DeveloperNav } from "@/components/developer/DeveloperNav";
import { DeveloperSearch } from "@/components/developer/DeveloperSearch";
import { PageHeader } from "@/components/page/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import {
  developerApiEndpoints,
  developerChangelog,
  developerDocVersions,
  developerGuides,
  developerPortalMeta,
  searchDeveloperContent,
} from "@/data/developer-portal";

export const metadata: Metadata = {
  description: developerPortalMeta.description,
  title: "Portal do Desenvolvedor",
};

type DeveloperPortalPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const getParam = (
  params: Record<string, string | string[] | undefined>,
  key: string,
) => {
  const value = params[key];

  return Array.isArray(value) ? value[0] : value;
};

export default async function DeveloperPortalPage({
  searchParams,
}: DeveloperPortalPageProps) {
  const params = (await searchParams) ?? {};
  const query = getParam(params, "q");
  const results = searchDeveloperContent(query);
  const latest = developerDocVersions.find((version) => version.latest);

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { href: "/", label: "Home" },
          { href: "/desenvolvedores", label: "Desenvolvedores" },
        ]}
        description={developerPortalMeta.description}
        eyebrow={`Documentação ${developerPortalMeta.currentVersion}`}
        title={developerPortalMeta.title}
      />

      <main className="bg-slate-50 py-12 lg:py-16">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 sm:px-6 lg:px-8">
          <DeveloperNav active="/desenvolvedores" />
          <DeveloperSearch defaultValue={query} />

          {query ? (
            <Card className="p-6">
              <Heading as="h2" size="sm">
                Resultados para “{query}”
              </Heading>
              <div className="mt-5 grid gap-3">
                {results.map((item) => (
                  <Link
                    className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-brand-200 hover:shadow-soft"
                    href={item.href}
                    key={`${item.category}-${item.title}`}
                  >
                    <Badge variant="outline">{item.category}</Badge>
                    <p className="mt-3 font-bold text-content-primary">
                      {item.title}
                    </p>
                    <p className="mt-2 text-sm text-content-secondary">
                      {item.description}
                    </p>
                  </Link>
                ))}
              </div>
            </Card>
          ) : null}

          <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {[
              {
                description:
                  "Biblioteca oficial para autenticação, licença, flags, sincronização, downloads, telemetria e feedback.",
                href: "/desenvolvedores/sdk",
                label: "12 módulos",
                title: "SDK NEXACT",
              },
              {
                description:
                  "Referência completa dos endpoints centrais, exemplos, parâmetros e códigos HTTP.",
                href: "/desenvolvedores/api",
                label: `${developerApiEndpoints.length} endpoints`,
                title: "Documentação das APIs",
              },
              {
                description:
                  "Fluxos práticos para autenticação, licenciamento, dispositivos, releases e administração.",
                href: "/desenvolvedores/guias",
                label: `${developerGuides.length} guias`,
                title: "Guias de integração",
              },
              {
                description:
                  "Visão geral da plataforma, serviços, dados, autenticação, autorização e módulos.",
                href: "/desenvolvedores/arquitetura",
                label: latest?.label ?? "v1",
                title: "Arquitetura técnica",
              },
            ].map((item) => (
              <Link href={item.href} key={item.title}>
                <Card className="h-full p-6 transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-brand">
                  <Badge>{item.label}</Badge>
                  <Heading as="h2" className="mt-5" size="sm">
                    {item.title}
                  </Heading>
                  <p className="mt-3 text-sm leading-relaxed text-content-secondary">
                    {item.description}
                  </p>
                </Card>
              </Link>
            ))}
          </section>

          <section className="grid gap-6 lg:grid-cols-[1fr_24rem]">
            <Card className="p-6">
              <Heading as="h2" size="sm">
                Índice automático
              </Heading>
              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {results.slice(0, 10).map((item) => (
                  <Link
                    className="rounded-2xl bg-white p-4 text-sm transition hover:bg-brand-50 hover:text-brand-700"
                    href={item.href}
                    key={`${item.href}-${item.title}`}
                  >
                    <span className="font-bold">{item.title}</span>
                    <span className="text-content-tertiary mt-1 block">
                      {item.category}
                    </span>
                  </Link>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <Heading as="h2" size="sm">
                Versionamento
              </Heading>
              <div className="mt-5 grid gap-4">
                {developerDocVersions.map((version) => (
                  <div
                    className="rounded-2xl border border-slate-200 bg-white p-4"
                    key={version.label}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-bold text-content-primary">
                        {version.label}
                      </p>
                      {version.latest ? <Badge>Mais recente</Badge> : null}
                    </div>
                    <p className="mt-2 text-sm text-content-secondary">
                      {version.compatibility}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </section>

          <Card className="p-6">
            <Heading as="h2" size="sm">
              Histórico de alterações
            </Heading>
            <div className="mt-5 grid gap-4">
              {developerChangelog.map((release) => (
                <div
                  className="rounded-2xl border border-slate-200 bg-white p-4"
                  key={release.version}
                >
                  <p className="font-bold text-content-primary">
                    {release.version} · {release.date}
                  </p>
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-content-secondary">
                    {release.entries.map((entry) => (
                      <li key={entry}>{entry}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </main>
    </>
  );
}

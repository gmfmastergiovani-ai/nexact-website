import type { Metadata } from "next";

import { DeveloperNav } from "@/components/developer/DeveloperNav";
import { PageHeader } from "@/components/page/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import {
  developerArchitecture,
  developerDocVersions,
} from "@/data/developer-portal";

export const metadata: Metadata = {
  description:
    "Arquitetura técnica da Plataforma NEXACT: componentes, autenticação, autorização, dados e módulos.",
  title: "Arquitetura | Portal do Desenvolvedor",
};

export default function DeveloperArchitecturePage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[
          { href: "/", label: "Home" },
          { href: "/desenvolvedores", label: "Desenvolvedores" },
          { href: "/desenvolvedores/arquitetura", label: "Arquitetura" },
        ]}
        description="Visão técnica da Plataforma NEXACT, seus módulos, contratos, dados, autenticação, autorização e fluxos entre serviços."
        eyebrow="Arquitetura técnica"
        title="Arquitetura da plataforma"
      />

      <main className="bg-slate-50 py-12 lg:py-16">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 sm:px-6 lg:px-8">
          <DeveloperNav active="/desenvolvedores/arquitetura" />
          <section className="grid gap-5 lg:grid-cols-2">
            {developerArchitecture.map((item) => (
              <Card className="p-6" key={item.title}>
                <Badge variant="outline">Arquitetura</Badge>
                <Heading as="h2" className="mt-5" size="sm">
                  {item.title}
                </Heading>
                <p className="mt-3 text-content-secondary">
                  {item.description}
                </p>
                <ul className="mt-5 grid gap-2 text-sm text-content-secondary">
                  {item.items.map((entry) => (
                    <li className="flex gap-2" key={entry}>
                      <span className="text-brand-700">✓</span>
                      {entry}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </section>

          <Card className="p-6">
            <Heading as="h2" size="sm">
              Compatibilidade entre versões
            </Heading>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {developerDocVersions.map((version) => (
                <div className="rounded-2xl bg-white p-4" key={version.label}>
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-bold text-content-primary">
                      {version.label}
                    </p>
                    {version.latest ? <Badge>Atual</Badge> : null}
                  </div>
                  <p className="mt-2 text-sm text-content-secondary">
                    {version.notes}
                  </p>
                  <p className="text-content-tertiary mt-2 text-xs">
                    {version.compatibility}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </main>
    </>
  );
}

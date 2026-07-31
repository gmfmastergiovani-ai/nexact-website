import type { Metadata } from "next";

import { DeveloperNav } from "@/components/developer/DeveloperNav";
import { PageHeader } from "@/components/page/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { developerGuides } from "@/data/developer-portal";

export const metadata: Metadata = {
  description:
    "Guias de integração da Plataforma NEXACT para autenticação, licenciamento, dispositivos, atualizações, releases e administração.",
  title: "Guias | Portal do Desenvolvedor",
};

export default function DeveloperGuidesPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[
          { href: "/", label: "Home" },
          { href: "/desenvolvedores", label: "Desenvolvedores" },
          { href: "/desenvolvedores/guias", label: "Guias" },
        ]}
        description="Fluxos práticos para integrar produtos ao ecossistema NEXACT com autenticação, licenciamento, dispositivos, atualizações, releases e operação administrativa."
        eyebrow="Guias de integração"
        title="Guias técnicos"
      />

      <main className="bg-slate-50 py-12 lg:py-16">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 sm:px-6 lg:px-8">
          <DeveloperNav active="/desenvolvedores/guias" />
          <section className="grid gap-5">
            {developerGuides.map((guide) => (
              <Card
                className="p-6"
                id={guide.href.split("#")[1]}
                key={guide.title}
              >
                <Badge variant="primary">Guia</Badge>
                <Heading as="h2" className="mt-5" size="sm">
                  {guide.title}
                </Heading>
                <p className="mt-3 text-content-secondary">
                  {guide.description}
                </p>
                <ol className="mt-5 grid gap-3">
                  {guide.steps.map((step, index) => (
                    <li
                      className="flex gap-3 rounded-2xl bg-white p-4 text-sm text-content-secondary"
                      key={step}
                    >
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-black text-brand-700">
                        {index + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </Card>
            ))}
          </section>
        </div>
      </main>
    </>
  );
}

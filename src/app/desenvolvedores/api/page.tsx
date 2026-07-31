import type { Metadata } from "next";

import { DeveloperNav } from "@/components/developer/DeveloperNav";
import { DeveloperSearch } from "@/components/developer/DeveloperSearch";
import { EndpointCard } from "@/components/developer/EndpointCard";
import { PageHeader } from "@/components/page/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { developerApiEndpoints } from "@/data/developer-portal";

export const metadata: Metadata = {
  description:
    "Referência técnica das APIs centrais da Plataforma NEXACT, com endpoints, parâmetros, respostas e exemplos.",
  title: "APIs | Portal do Desenvolvedor",
};

type DeveloperApiPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const getParam = (
  params: Record<string, string | string[] | undefined>,
  key: string,
) => {
  const value = params[key];

  return Array.isArray(value) ? value[0] : value;
};

export default async function DeveloperApiPage({
  searchParams,
}: DeveloperApiPageProps) {
  const params = (await searchParams) ?? {};
  const query = getParam(params, "q");
  const category = getParam(params, "category");
  const normalized = query?.toLowerCase();
  const categories = Array.from(
    new Set(developerApiEndpoints.map((endpoint) => endpoint.category)),
  ).sort();
  const endpoints = developerApiEndpoints.filter((endpoint) => {
    const matchesCategory = category ? endpoint.category === category : true;
    const matchesQuery = normalized
      ? [endpoint.category, endpoint.description, endpoint.method, endpoint.url]
          .join(" ")
          .toLowerCase()
          .includes(normalized)
      : true;

    return matchesCategory && matchesQuery;
  });

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { href: "/", label: "Home" },
          { href: "/desenvolvedores", label: "Desenvolvedores" },
          { href: "/desenvolvedores/api", label: "APIs" },
        ]}
        description="Referência oficial dos endpoints da Plataforma NEXACT para NEXACT ID, licenciamento, dispositivos, downloads, releases, feedback, administração e observabilidade."
        eyebrow="Referência técnica"
        title="Documentação das APIs"
      />

      <main className="bg-slate-50 py-12 lg:py-16">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 sm:px-6 lg:px-8">
          <DeveloperNav active="/desenvolvedores/api" />
          <DeveloperSearch defaultValue={query} />
          <div className="flex flex-wrap gap-2">
            <a href="/desenvolvedores/api">
              <Badge variant={!category ? "primary" : "outline"}>Todas</Badge>
            </a>
            {categories.map((item) => (
              <a
                href={`/desenvolvedores/api?category=${encodeURIComponent(item)}`}
                key={item}
              >
                <Badge variant={category === item ? "primary" : "outline"}>
                  {item}
                </Badge>
              </a>
            ))}
          </div>
          <section className="grid gap-5">
            {endpoints.map((endpoint) => (
              <EndpointCard endpoint={endpoint} key={endpoint.url} />
            ))}
          </section>
        </div>
      </main>
    </>
  );
}

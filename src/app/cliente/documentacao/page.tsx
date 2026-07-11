import type { Metadata } from "next";

import { ClientPageHeader } from "@/components/client/ClientPageHeader";
import { HelpCard } from "@/components/client/HelpCard";
import { helpTopics } from "@/data/client-portal";

export const metadata: Metadata = {
  title: "Documentação",
  description:
    "Guias e documentação preparada para todos os aplicativos NEXACT.",
};

export default function ClientDocumentationPage() {
  return (
    <>
      <ClientPageHeader
        description="Base documental preparada para guias de aplicativos, referências técnicas, vídeos e manuais do ecossistema."
        title="Documentação"
      />
      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {helpTopics.map((topic) => (
          <HelpCard
            description="Conteúdo estrutural pronto para publicação futura com busca e versionamento."
            key={topic}
            title={topic}
          />
        ))}
      </section>
    </>
  );
}

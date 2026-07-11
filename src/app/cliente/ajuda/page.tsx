import type { Metadata } from "next";

import { ClientPageHeader } from "@/components/client/ClientPageHeader";
import { HelpCard } from "@/components/client/HelpCard";
import { Input } from "@/components/ui/Input";

const helpSections = [
  [
    "FAQ",
    "Perguntas frequentes sobre acesso, aplicativos, licenças e feedback beta.",
  ],
  [
    "Tutoriais",
    "Passo a passo para iniciar a jornada dentro da plataforma NEXACT.",
  ],
  ["Guias", "Materiais de orientação por produto, plataforma e caso de uso."],
  [
    "Vídeos",
    "Área preparada para treinamentos rápidos e demonstrações futuras.",
  ],
] as const;

export const metadata: Metadata = {
  title: "Central de Ajuda",
  description:
    "Central de ajuda com FAQ, tutoriais, guias, vídeos e pesquisa preparada.",
};

export default function ClientHelpPage() {
  return (
    <>
      <ClientPageHeader
        description="Encontre respostas com rapidez. A busca está visualmente preparada para integração futura com documentação real."
        title="Central de Ajuda"
      />
      <div className="mb-6 max-w-2xl">
        <Input
          aria-label="Pesquisar na central de ajuda"
          placeholder="Pesquisar por aplicativo, dúvida ou assunto..."
        />
      </div>
      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {helpSections.map(([title, description]) => (
          <HelpCard description={description} key={title} title={title} />
        ))}
      </section>
    </>
  );
}

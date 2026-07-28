import type { Metadata } from "next";

import { LegalPage } from "@/components/page/LegalPage";
import { PageSchema } from "@/components/seo/PageSchema";
import { createPageMetadata } from "@/lib/metadata";

const description = "Termos de uso iniciais do site e da plataforma NEXACT.";
export const metadata: Metadata = createPageMetadata({
  title: "Termos de Uso",
  description,
  path: "/termos",
});

export default function TermsPage() {
  return (
    <>
      <PageSchema
        description={description}
        name="Termos de Uso"
        path="/termos"
      />
      <LegalPage
        title="Termos de Uso"
        description="Condições gerais para utilização do site institucional NEXACT nesta fase inicial."
        sections={[
          {
            title: "Uso do site",
            body: "O conteúdo desta versão apresenta a NEXACT, seus conceitos de produto e canais de contato. Funcionalidades futuras estarão sujeitas a condições específicas.",
          },
          {
            title: "Propriedade intelectual",
            body: "Marca, identidade visual, textos e componentes da NEXACT são protegidos conforme a legislação aplicável e não devem ser reproduzidos sem autorização.",
          },
          {
            title: "Disponibilidade",
            body: "A plataforma está em desenvolvimento e pode passar por ajustes, interrupções e mudanças de conteúdo durante as fases de construção.",
          },
          {
            title: "Contato",
            body: "Dúvidas sobre estes termos podem ser encaminhadas para contato@nexact.com.br.",
          },
        ]}
      />
    </>
  );
}

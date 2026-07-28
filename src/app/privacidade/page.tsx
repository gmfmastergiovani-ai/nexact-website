import type { Metadata } from "next";

import { LegalPage } from "@/components/page/LegalPage";
import { PageSchema } from "@/components/seo/PageSchema";
import { createPageMetadata } from "@/lib/metadata";

const description = "Política de privacidade inicial da plataforma NEXACT.";
export const metadata: Metadata = createPageMetadata({
  title: "Privacidade",
  description,
  path: "/privacidade",
});

export default function PrivacyPage() {
  return (
    <>
      <PageSchema
        description={description}
        name="Política de Privacidade"
        path="/privacidade"
      />
      <LegalPage
        title="Política de Privacidade"
        description="Como a NEXACT pretende tratar dados pessoais com transparência, segurança e minimização."
        sections={[
          {
            title: "Compromisso",
            body: "A NEXACT projeta seus produtos com privacidade desde a concepção e coleta apenas os dados necessários para finalidades claramente informadas.",
          },
          {
            title: "Dados e finalidades",
            body: "Esta versão institucional ainda não realiza cadastros ou operações de backend. Futuras coletas terão avisos específicos, base legal e retenção definida.",
          },
          {
            title: "Direitos e contato",
            body: "Solicitações relacionadas a privacidade poderão ser encaminhadas para contato@nexact.com.br. O processo formal será ampliado antes da entrada em operação da plataforma.",
          },
          {
            title: "Cookies",
            body: "Recursos opcionais de analytics e marketing não serão ativados sem governança de consentimento compatível com a legislação aplicável.",
          },
        ]}
      />
    </>
  );
}

import type { Metadata } from "next";

import { ClientPageHeader } from "@/components/client/ClientPageHeader";
import { ProfileCard } from "@/components/client/ProfileCard";
import { SettingsPanel } from "@/components/client/SettingsPanel";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { clientProfile } from "@/data/client-portal";

export const metadata: Metadata = {
  title: "Meu Perfil",
  description:
    "Dados pessoais e preferências do usuário no Portal do Cliente NEXACT.",
};

export default function ClientProfilePage() {
  return (
    <>
      <ClientPageHeader
        description="Gerencie dados pessoais, empresa vinculada e preferências básicas da experiência NEXACT."
        title="Meu Perfil"
      />
      <div className="grid gap-6 lg:grid-cols-[24rem_1fr]">
        <ProfileCard />
        <div className="grid gap-6">
          <Card className="p-6">
            <Heading as="h2" size="sm">
              Dados institucionais
            </Heading>
            <dl className="mt-5 grid gap-4 text-sm md:grid-cols-2">
              <div>
                <dt className="text-content-muted">Nome</dt>
                <dd className="mt-1 font-semibold">{clientProfile.name}</dd>
              </div>
              <div>
                <dt className="text-content-muted">E-mail</dt>
                <dd className="mt-1 font-semibold">{clientProfile.email}</dd>
              </div>
              <div>
                <dt className="text-content-muted">Empresa</dt>
                <dd className="mt-1 font-semibold">{clientProfile.company}</dd>
              </div>
              <div>
                <dt className="text-content-muted">Função</dt>
                <dd className="mt-1 font-semibold">{clientProfile.role}</dd>
              </div>
            </dl>
            <Paragraph className="mt-5" size="sm">
              Os dados são simulados nesta Sprint e estão preparados para futura
              integração com autenticação real.
            </Paragraph>
          </Card>
          <SettingsPanel
            items={[
              "Resumo semanal",
              "Novidades de produto",
              "Alertas de segurança",
            ]}
            title="Preferências do perfil"
          />
        </div>
      </div>
    </>
  );
}

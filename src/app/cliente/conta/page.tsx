import type { Metadata } from "next";

import { ClientPageHeader } from "@/components/client/ClientPageHeader";
import { DashboardCard } from "@/components/client/DashboardCard";
import { SettingsPanel } from "@/components/client/SettingsPanel";
import { LineIcon } from "@/components/marketing/LineIcon";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { authArchitecture } from "@/data/client-portal";

export const metadata: Metadata = {
  title: "Minha Conta",
  description:
    "Arquitetura de login, sessão e controle de acesso preparada para a NEXACT.",
};

export default function ClientAccountPage() {
  return (
    <>
      <ClientPageHeader
        description="Estrutura visual e informacional preparada para login, cadastro, recuperação de senha, 2FA e controle de acesso."
        title="Minha Conta"
      />
      <section className="grid gap-4 md:grid-cols-3">
        <DashboardCard
          description="Sessões persistentes serão controladas pelo backend futuro."
          icon={<LineIcon className="size-6" name="shield" />}
          title="Sessão"
          value="Preparada"
        />
        <DashboardCard
          description="Perfis e permissões modelados para evolução segura."
          icon={<LineIcon className="size-6" name="check" />}
          title="Acesso"
          value="Mock"
        />
        <DashboardCard
          description="Confirmação de e-mail e 2FA estruturados sem integração real."
          icon={<LineIcon className="size-6" name="bolt" />}
          title="Segurança"
          value="2FA ready"
        />
      </section>
      <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_24rem]">
        <Card className="p-6">
          <Heading as="h2" size="sm">
            Fluxo de autenticação preparado
          </Heading>
          <div className="mt-5 grid gap-3">
            {authArchitecture.map((item, index) => (
              <div
                className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4"
                key={item}
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">
                  {index + 1}
                </span>
                <div>
                  <p className="font-semibold text-content-primary">{item}</p>
                  <p className="mt-1 text-sm text-content-muted">
                    Arquitetura pronta para integração sem alterar a interface.
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <SettingsPanel
          items={[
            "Exigir 2FA",
            "Manter sessão ativa",
            "Avisar novo dispositivo",
            "Bloquear login suspeito",
          ]}
          title="Segurança da conta"
        />
      </section>
    </>
  );
}

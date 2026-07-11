import type { Metadata } from "next";

import { ClientPageHeader } from "@/components/client/ClientPageHeader";
import { SettingsPanel } from "@/components/client/SettingsPanel";

export const metadata: Metadata = {
  title: "Configurações",
  description:
    "Preferências de tema, idioma, notificações, privacidade, segurança, sessões e dispositivos.",
};

export default function ClientSettingsPage() {
  return (
    <>
      <ClientPageHeader
        description="Preferências organizadas para futura persistência no perfil do usuário e políticas da conta."
        title="Configurações"
      />
      <section className="grid gap-6 lg:grid-cols-2">
        <SettingsPanel
          items={["Tema automático", "Alto contraste", "Animações reduzidas"]}
          title="Tema"
        />
        <SettingsPanel
          items={[
            "Português do Brasil",
            "Formato regional",
            "Fuso horário automático",
          ]}
          title="Idioma"
        />
        <SettingsPanel
          items={["Alertas por e-mail", "Atualizações de apps", "Resumo beta"]}
          title="Notificações"
        />
        <SettingsPanel
          items={[
            "Privacidade aprimorada",
            "Histórico de sessões",
            "Dispositivos confiáveis",
          ]}
          title="Privacidade e segurança"
        />
      </section>
    </>
  );
}

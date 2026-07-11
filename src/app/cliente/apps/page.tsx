import type { Metadata } from "next";

import { AppCard } from "@/components/client/AppCard";
import { ClientPageHeader } from "@/components/client/ClientPageHeader";
import { clientApps } from "@/data/client-portal";

export const metadata: Metadata = {
  title: "Meus Aplicativos",
  description: "Aplicativos disponíveis para o usuário no ecossistema NEXACT.",
};

export default function ClientAppsPage() {
  return (
    <>
      <ClientPageHeader
        description="Visualize aplicativos liberados, versões, status, licença vinculada e caminhos para detalhes ou downloads futuros."
        title="Meus Aplicativos"
      />
      <section
        aria-label="Aplicativos do usuário"
        className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
      >
        {clientApps.map((app) => (
          <AppCard app={app} key={app.id} />
        ))}
      </section>
    </>
  );
}

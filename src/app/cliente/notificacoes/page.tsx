import type { Metadata } from "next";

import { ClientPageHeader } from "@/components/client/ClientPageHeader";
import { NotificationCard } from "@/components/client/NotificationCard";
import { clientNotifications } from "@/data/client-portal";

export const metadata: Metadata = {
  title: "Notificações",
  description:
    "Centro de notificações por sistema, atualizações, aplicativos, feedback e conta.",
};

export default function ClientNotificationsPage() {
  return (
    <>
      <ClientPageHeader
        description="Mensagens organizadas por categoria para manter a conta informada sem ruído visual."
        title="Notificações"
      />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {clientNotifications.map((notification) => (
          <NotificationCard key={notification.id} notification={notification} />
        ))}
      </section>
    </>
  );
}

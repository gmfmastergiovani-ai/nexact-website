import type { Metadata } from "next";
import type { ReactNode } from "react";

import { ClientShell } from "@/components/client/ClientShell";

export const metadata: Metadata = {
  title: {
    default: "Portal do Cliente | NEXACT",
    template: "%s | Portal do Cliente NEXACT",
  },
  description:
    "Portal autenticado da NEXACT para aplicativos, licenças, downloads, feedbacks, notificações e suporte.",
  robots: { index: false, follow: false },
};

export default function ClientLayout({ children }: { children: ReactNode }) {
  return <ClientShell>{children}</ClientShell>;
}

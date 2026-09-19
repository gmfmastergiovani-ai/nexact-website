import type { Metadata } from "next";

import { FounderDashboard } from "@/components/founders/FounderDashboard";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  description: "Área privada dos participantes do NEXACT Founders.",
  robots: { follow: false, index: false },
  title: "Meu espaço Founder",
};

export default function FounderDashboardPage() {
  return <main className="min-h-[75vh] bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.14),transparent_34rem)] py-28 sm:py-32"><Container><FounderDashboard /></Container></main>;
}


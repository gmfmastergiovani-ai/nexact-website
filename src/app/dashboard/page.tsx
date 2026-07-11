import type { Metadata } from "next";
import { FutureAreaPage } from "@/components/page/FutureAreaPage";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};
export default function DashboardPage() {
  return (
    <FutureAreaPage
      label="Painel futuro"
      title="Visibilidade para decisões melhores."
      description="Indicadores, atividades, produtos e atalhos operacionais ocuparão este espaço quando a área autenticada for desenvolvida."
    />
  );
}

import type { Metadata } from "next";
import { FutureAreaPage } from "@/components/page/FutureAreaPage";

export const metadata: Metadata = {
  title: "Entrar",
  robots: { index: false, follow: false },
};
export default function LoginPage() {
  return (
    <FutureAreaPage
      label="Autenticação futura"
      title="Acesso seguro à plataforma NEXACT."
      description="O fluxo de autenticação ainda não está ativo. Ele será implementado com sessões seguras e proteção adequada em uma fase futura."
    />
  );
}

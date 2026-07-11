import type { Metadata } from "next";

import { ClientPageHeader } from "@/components/client/ClientPageHeader";
import { LicenseCard } from "@/components/client/LicenseCard";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { clientLicenses } from "@/data/client-portal";

export const metadata: Metadata = {
  title: "Minhas Licenças",
  description:
    "Planos, status, validade e histórico de licenças preparados para integração futura.",
};

export default function ClientLicensesPage() {
  return (
    <>
      <ClientPageHeader
        description="Acompanhe planos, validade, dispositivos e histórico de licenciamento em uma estrutura pronta para backend."
        title="Minhas Licenças"
      />
      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {clientLicenses.map((license) => (
          <LicenseCard key={license.id} license={license} />
        ))}
      </section>
      <Card className="mt-8 p-6">
        <Heading as="h2" size="sm">
          Histórico geral
        </Heading>
        <Paragraph className="mt-3" size="sm">
          Esta área receberá eventos reais de contratação, renovação, upgrade,
          downgrade e vínculo de dispositivos.
        </Paragraph>
      </Card>
    </>
  );
}

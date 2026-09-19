import type { Metadata } from "next";

import { FoundersPilotConsole } from "@/components/admin/FoundersPilotConsole";
import { FounderOperationsPanel } from "@/components/admin/FounderOperationsPanel";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { founding100State } from "@/server/founders";

export const metadata: Metadata = {
  title: "Founders Pilot Batch 01",
  description:
    "Console administrativo para converter Interest List em fluxo controlado do NEXACT Founders.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function AdminFoundersPage() {
  return (
    <>
      <AdminPageHeader
        description="Seleção manual e auditável de interessados para a próxima etapa do Controlled Pilot, preservando candidatura, HOLD, Founder Number e admissão como etapas separadas."
        eyebrow="NEXACT Founders"
        title="Pilot Batch 01"
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5">
          <Badge variant="success">Integrity</Badge>
          <Heading as="h2" className="mt-4" size="sm">
            {founding100State.integrity}
          </Heading>
          <Paragraph className="mt-2" size="sm">
            Founder 001/100 ativo. Nenhuma reserva automática habilitada.
          </Paragraph>
        </Card>
        <Card className="p-5">
          <Badge variant="primary">Committed</Badge>
          <Heading as="h2" className="mt-4" size="sm">
            {founding100State.committed}
          </Heading>
          <Paragraph className="mt-2" size="sm">
            Memberships históricas já comprometidas.
          </Paragraph>
        </Card>
        <Card className="p-5">
          <Badge variant="outline">Available</Badge>
          <Heading as="h2" className="mt-4" size="sm">
            {founding100State.available}
          </Heading>
          <Paragraph className="mt-2" size="sm">
            Capacidade disponível, sem exibir reserva ao candidato.
          </Paragraph>
        </Card>
        <Card className="p-5">
          <Badge variant="secondary">Next Expected</Badge>
          <Heading as="h2" className="mt-4" size="sm">
            {founding100State.nextExpectedNumber}
          </Heading>
          <Paragraph className="mt-2" size="sm">
            Número esperado, não reservado até Admission Commit.
          </Paragraph>
        </Card>
      </section>

      <section className="mt-8">
        <FoundersPilotConsole />
      </section>

      <section className="mt-8">
        <FounderOperationsPanel />
      </section>

      <section className="mt-8 grid gap-4 lg:grid-cols-3">
        {[
          [
            "Convite",
            "Envia e-mail transacional e registra auditoria. Não cria candidatura, HOLD, Founder Number ou membership.",
          ],
          [
            "Conversão",
            "Cria uma candidatura controlada com origem CONTROLLED_PILOT_INTEREST_LIST, mantendo elegibilidade pendente.",
          ],
          [
            "Admissão",
            "Permanece manual e exige elegibilidade, READY_FOR_ADMISSION, HOLD válido e Second Review por ator distinto.",
          ],
        ].map(([title, description]) => (
          <Card className="p-5" key={title}>
            <Heading as="h2" size="sm">
              {title}
            </Heading>
            <Paragraph className="mt-3" size="sm">
              {description}
            </Paragraph>
          </Card>
        ))}
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

import { ClientPageHeader } from "@/components/client/ClientPageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { clientFeedbacks } from "@/data/client-portal";

export const metadata: Metadata = {
  title: "Feedback Beta",
  description:
    "Histórico, status e respostas de feedbacks beta preparados para integração futura.",
};

export default function ClientFeedbackPage() {
  return (
    <>
      <ClientPageHeader
        description="Central para registrar sugestões, acompanhar respostas e conectar o programa beta público ao portal autenticado."
        title="Feedback Beta"
      />
      <section className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="grid gap-4">
          {clientFeedbacks.map((feedback) => (
            <Card className="p-5" interactive key={feedback.id}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Badge
                  variant={
                    feedback.status === "Respondido" ? "success" : "primary"
                  }
                >
                  {feedback.status}
                </Badge>
                <span className="text-xs font-semibold text-content-muted">
                  Atualizado em {feedback.updatedAt}
                </span>
              </div>
              <Heading as="h2" className="mt-4" size="sm">
                {feedback.title}
              </Heading>
              <Paragraph className="mt-2" size="sm">
                Aplicativo: {feedback.app}. Arquivos, respostas e comentários
                serão integrados futuramente.
              </Paragraph>
            </Card>
          ))}
        </div>
        <Card className="p-6">
          <Heading as="h2" size="sm">
            Novo feedback
          </Heading>
          <Paragraph className="mt-3" size="sm">
            O envio real ainda não foi implementado, mas o fluxo visual já está
            preparado para anexos e status.
          </Paragraph>
          <Button className="mt-5 w-full" disabled>
            Enviar feedback
          </Button>
          <Link
            className="mt-4 block text-sm font-semibold text-brand-700 hover:text-brand-900"
            href="/feedback-beta"
          >
            Ver programa beta público
          </Link>
        </Card>
      </section>
    </>
  );
}

import type { Metadata } from "next";

import { TelemetryConsentPanel } from "@/components/telemetry/TelemetryConsentPanel";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";

export const metadata: Metadata = {
  description:
    "Preferências de telemetria opt-in, diagnóstico técnico e privacidade da Plataforma NEXACT.",
  title: "Telemetria e Diagnóstico",
};

export default function TelemetryPage() {
  return (
    <Section className="pt-32">
      <Container>
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.22em] text-brand-700">
            Privacidade por padrão
          </p>
          <Heading as="h1" size="xl">
            Telemetria opt-in e diagnóstico técnico
          </Heading>
          <Paragraph className="mt-5" size="lg">
            A NEXACT coleta sinais técnicos somente com consentimento explícito,
            sempre com minimização de dados, transparência e controle do
            usuário.
          </Paragraph>
        </div>

        <TelemetryConsentPanel />
      </Container>
    </Section>
  );
}

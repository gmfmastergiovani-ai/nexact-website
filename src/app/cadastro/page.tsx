import type { Metadata } from "next";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";

import { CadastroForm } from "./CadastroForm";

export const metadata: Metadata = {
  description:
    "Crie sua identidade NEXACT para acessar produtos, licenças e serviços do ecossistema.",
  robots: { follow: false, index: false },
  title: "Criar NEXACT ID",
};

const benefits = [
  {
    description: "Uma identidade protegida para todos os produtos NEXACT.",
    title: "Acesso unificado",
  },
  {
    description: "Licenças, dispositivos e permissões associados à sua conta.",
    title: "Entitlements seguros",
  },
  {
    description: "Eventos sensíveis registrados na trilha de auditoria.",
    title: "Governança desde o início",
  },
];

export default function CadastroPage() {
  return (
    <section className="relative isolate overflow-hidden bg-slate-50 py-12 sm:py-18 lg:py-22">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-72 bg-gradient-to-b from-brand-100/70 via-cyan-50/40 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute -right-32 top-24 -z-10 size-96 rounded-full bg-cyan-200/30 blur-3xl"
      />

      <Container>
        <div className="grid overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft lg:grid-cols-[0.88fr_1.12fr]">
          <div className="surface-grid relative overflow-hidden bg-navy-950 px-7 py-10 text-white sm:px-10 lg:px-12 lg:py-14">
            <div
              aria-hidden="true"
              className="absolute -left-24 bottom-0 size-72 rounded-full bg-brand-500/20 blur-3xl"
            />
            <div className="relative">
              <Badge className="border-cyan-300/30 bg-cyan-300/10 text-cyan-200">
                NEXACT ID
              </Badge>
              <Heading as="h1" className="mt-6 max-w-lg text-white" size="lg">
                Sua identidade para todo o ecossistema.
              </Heading>
              <Paragraph className="mt-5 max-w-md text-slate-300" size="lg">
                Crie uma conta única para acessar produtos, licenças e serviços
                NEXACT com segurança.
              </Paragraph>

              <ul className="mt-10 space-y-6">
                {benefits.map((benefit) => (
                  <li className="flex gap-4" key={benefit.title}>
                    <span
                      aria-hidden="true"
                      className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-300/10 text-sm text-cyan-200"
                    >
                      ✓
                    </span>
                    <div>
                      <p className="font-semibold text-white">
                        {benefit.title}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">
                        {benefit.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="px-5 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-14">
            <div className="mx-auto max-w-xl">
              <div className="mb-8">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-700">
                  Cadastro seguro
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-content-primary">
                  Criar sua conta
                </h2>
                <p className="mt-2 text-content-secondary">
                  Preencha os dados abaixo. Nenhuma credencial administrativa é
                  solicitada neste fluxo.
                </p>
              </div>

              <Card className="border-0 p-0 shadow-none">
                <CadastroForm />
              </Card>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

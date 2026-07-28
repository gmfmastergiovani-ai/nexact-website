import type { Metadata } from "next";

import { companyProfile, contactFaqs } from "@/data/institutional";
import { LineIcon } from "@/components/marketing/LineIcon";
import { CTASection } from "@/components/page/CTASection";
import { PageContainer } from "@/components/page/PageContainer";
import { PageHeader } from "@/components/page/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import { Textarea } from "@/components/ui/Textarea";
import { PageSchema } from "@/components/seo/PageSchema";
import { createPageMetadata } from "@/lib/metadata";

const description =
  "Entre em contato com a NEXACT para conhecer o Ecossistema Fácil, seus aplicativos, pacotes e o serviço Fácil One.";
export const metadata: Metadata = createPageMetadata({
  title: "Contato",
  description,
  path: "/contato",
});

export default function ContactPage() {
  return (
    <>
      <PageSchema
        description={description}
        name="Contato NEXACT"
        path="/contato"
        type="ContactPage"
      />
      <PageHeader
        breadcrumbs={[{ label: "Contato" }]}
        eyebrow="Fale com a NEXACT"
        title="Vamos entender o processo que você quer transformar."
        description="Use este espaço para conhecer aplicativos individuais, pacotes Fácil Life e Fácil Pro, planos Fácil Plus, Fácil Max e Fácil 360 ou o serviço Fácil One."
      />
      <Section spacing="spacious">
        <PageContainer>
          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <Card className="p-6 sm:p-8">
              <Heading as="h2" size="sm">
                Envie uma mensagem para a NEXACT
              </Heading>
              <Paragraph className="mt-3">
                Formulário preparado para integração futura. Nesta etapa, ele
                valida a experiência visual e acessível sem transmitir dados.
              </Paragraph>
              <form
                className="mt-7 grid gap-5"
                aria-label="Formulário de contato demonstrativo"
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="contact-name" required>
                      Nome
                    </Label>
                    <Input
                      className="mt-2"
                      id="contact-name"
                      name="name"
                      placeholder="Seu nome"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contact-email" required>
                      E-mail
                    </Label>
                    <Input
                      className="mt-2"
                      id="contact-email"
                      name="email"
                      placeholder="voce@empresa.com"
                      type="email"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="contact-company">Empresa ou área</Label>
                  <Input
                    className="mt-2"
                    id="contact-company"
                    name="company"
                    placeholder="Nome da organização"
                  />
                </div>
                <div>
                  <Label htmlFor="contact-interest">Interesse principal</Label>
                  <Input
                    className="mt-2"
                    id="contact-interest"
                    name="interest"
                    placeholder="Agenda Fácil, Fácil Pro, Fácil One, Beta..."
                  />
                </div>
                <div>
                  <Label htmlFor="contact-message" required>
                    Como podemos ajudar?
                  </Label>
                  <Textarea
                    className="mt-2"
                    id="contact-message"
                    name="message"
                    placeholder="Conte sobre seu desafio, produto de interesse ou programa beta."
                  />
                </div>
                <p className="text-sm text-content-muted">
                  Envio desabilitado nesta etapa. Nenhum dado será transmitido.
                </p>
                <Button
                  aria-disabled="true"
                  className="w-full sm:w-fit"
                  disabled
                  type="button"
                >
                  Enviar mensagem
                </Button>
              </form>
            </Card>
            <div className="space-y-5">
              <Card className="p-7">
                <Heading as="h2" size="sm">
                  Informações institucionais
                </Heading>
                <dl className="mt-6 space-y-5 text-sm">
                  <div>
                    <dt className="font-semibold text-content-primary">
                      E-mail
                    </dt>
                    <dd className="mt-1">
                      <a
                        className="text-brand-700 hover:underline"
                        href={`mailto:${companyProfile.email}`}
                      >
                        {companyProfile.email}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-content-primary">
                      Telefone
                    </dt>
                    <dd className="mt-1 text-content-secondary">
                      {companyProfile.phone}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-content-primary">
                      Localização
                    </dt>
                    <dd className="mt-1 text-content-secondary">
                      {companyProfile.location}
                    </dd>
                  </div>
                </dl>
              </Card>
              <Card className="grid min-h-64 place-items-center overflow-hidden border-dashed bg-slate-100">
                <div className="text-center">
                  <span
                    aria-hidden="true"
                    className="mx-auto grid size-14 place-items-center rounded-full bg-white text-brand-700 shadow-xs"
                  >
                    <LineIcon className="size-6" name="search" />
                  </span>
                  <p className="mt-4 font-semibold">Mapa preparado</p>
                  <Paragraph className="mt-1" size="sm">
                    Área reservada para futura integração geográfica.
                  </Paragraph>
                </div>
              </Card>
            </div>
          </div>
          <div className="mt-14 grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <Heading as="h2" size="md">
                Perguntas frequentes
              </Heading>
              <Paragraph className="mt-4">
                Respostas rápidas para orientar visitantes enquanto as
                integrações oficiais ainda estão em preparação.
              </Paragraph>
            </div>
            <div className="grid gap-4">
              {contactFaqs.map((item) => (
                <Card className="p-6" key={item.question}>
                  <Heading as="h3" size="sm">
                    {item.question}
                  </Heading>
                  <Paragraph className="mt-3">{item.answer}</Paragraph>
                </Card>
              ))}
            </div>
          </div>
          <div className="mt-14">
            <CTASection
              title="Quer conhecer o caminho mais simples para digitalizar sua operação?"
              description="A NEXACT pode ajudar a organizar ideias, validar prioridades e indicar quais aplicativos fazem mais sentido para o seu cenário."
              actionHref="/produtos"
              actionLabel="Ver catálogo de produtos"
            />
          </div>
        </PageContainer>
      </Section>
    </>
  );
}

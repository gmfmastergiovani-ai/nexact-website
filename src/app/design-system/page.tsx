import type { Metadata } from "next";

import {
  Badge,
  Button,
  Card,
  Container,
  FeatureCard,
  Heading,
  IconBox,
  Input,
  Label,
  LinkButton,
  Paragraph,
  Section,
  Textarea,
} from "@/components";
import type { ComponentVariant } from "@/types/design-system";

export const metadata: Metadata = {
  title: "Design System",
  description: "Biblioteca visual e componentes base da plataforma NEXACT.",
};

const variants: ComponentVariant[] = [
  "primary",
  "secondary",
  "outline",
  "ghost",
  "danger",
  "success",
];

const colors = [
  { className: "bg-navy-950", hex: "#071426", name: "Navy 950" },
  { className: "bg-navy-900", hex: "#0B1F3A", name: "Navy 900" },
  { className: "bg-brand-600", hex: "#2563EB", name: "Brand 600" },
  { className: "bg-cyan-500", hex: "#06B6D4", name: "Cyan 500" },
  { className: "bg-success-700", hex: "#15803D", name: "Success 700" },
  { className: "bg-surface", hex: "#F8FAFC", name: "Surface" },
] as const;

function SparkIcon() {
  return (
    <svg aria-hidden="true" className="size-6" fill="none" viewBox="0 0 24 24">
      <path
        d="M12 3l1.4 4.1L17.5 8.5l-4.1 1.4L12 14l-1.4-4.1-4.1-1.4 4.1-1.4L12 3Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
      <path
        d="m18 14 .8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8L18 14Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

export default function DesignSystemPage() {
  return (
    <>
      <Section
        className="relative overflow-hidden bg-navy-950 text-white"
        spacing="spacious"
      >
        <div
          aria-hidden="true"
          className="surface-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent)]"
        />
        <Container className="relative">
          <Badge className="border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
            NEXACT Design System · Base 1.0
          </Badge>
          <Heading as="h1" className="mt-6 max-w-4xl text-white" size="xl">
            Precisão visual para produtos que inspiram confiança.
          </Heading>
          <Paragraph className="mt-6 max-w-2xl text-slate-300" size="lg">
            Uma fundação moderna, acessível e consistente para todo o
            ecossistema digital NEXACT.
          </Paragraph>
        </Container>
      </Section>

      <Section>
        <Container>
          <Heading as="h2">Cores da marca</Heading>
          <Paragraph className="mt-3 max-w-2xl">
            Tokens semânticos separam intenção visual de valores brutos e mantêm
            contraste consistente.
          </Paragraph>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {colors.map((color) => (
              <Card className="flex items-center gap-4 p-4" key={color.name}>
                <span
                  aria-hidden="true"
                  className={`size-14 shrink-0 rounded-lg border border-black/10 ${color.className}`}
                />
                <div>
                  <p className="font-semibold text-content-primary">
                    {color.name}
                  </p>
                  <p className="font-mono text-sm text-content-muted">
                    {color.hex}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="bg-white">
        <Container>
          <Heading as="h2">Tipografia</Heading>
          <div className="mt-8 space-y-8 border-l-2 border-brand-100 pl-6 sm:pl-8">
            <Heading as="h3" size="xl">
              Heading XL
            </Heading>
            <Heading as="h3" size="lg">
              Heading LG
            </Heading>
            <Heading as="h3" size="md">
              Heading MD
            </Heading>
            <Heading as="h3" size="sm">
              Heading SM
            </Heading>
            <Paragraph size="lg">
              Texto de destaque para comunicar valor com clareza e ritmo.
            </Paragraph>
            <Paragraph>
              Texto base otimizado para leitura confortável em interfaces e
              conteúdo institucional.
            </Paragraph>
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <Heading as="h2">Ações</Heading>
          <Paragraph className="mt-3">
            Variantes com estados previsíveis de foco, hover e desabilitado.
          </Paragraph>
          <div className="mt-8 flex flex-wrap gap-3">
            {variants.map((variant) => (
              <Button key={variant} variant={variant}>
                {variant}
              </Button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button size="sm">Pequeno</Button>
            <Button size="md">Médio</Button>
            <Button size="lg">Grande</Button>
            <Button disabled>Desabilitado</Button>
            <LinkButton href="/" variant="outline">
              LinkButton
            </LinkButton>
          </div>
        </Container>
      </Section>

      <Section className="bg-white">
        <Container>
          <Heading as="h2">Badges e ícones</Heading>
          <div className="mt-8 flex flex-wrap gap-3">
            {variants.map((variant) => (
              <Badge key={variant} variant={variant}>
                {variant}
              </Badge>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            {variants.map((variant) => (
              <IconBox key={variant} variant={variant}>
                <SparkIcon />
              </IconBox>
            ))}
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <Heading as="h2">Campos de formulário</Heading>
          <Paragraph className="mt-3 max-w-2xl">
            Controles com rótulos persistentes, foco visível, ajuda contextual e
            estados de erro acessíveis.
          </Paragraph>
          <Card className="mt-8 max-w-2xl">
            <form className="space-y-5">
              <div>
                <Label htmlFor="demo-name" required>
                  Nome
                </Label>
                <Input
                  className="mt-2"
                  id="demo-name"
                  name="name"
                  placeholder="Como podemos chamar você?"
                  required
                />
              </div>
              <div>
                <Label htmlFor="demo-email">E-mail</Label>
                <Input
                  aria-describedby="demo-email-help"
                  className="mt-2"
                  id="demo-email"
                  name="email"
                  placeholder="voce@empresa.com"
                  type="email"
                />
                <p
                  className="mt-2 text-sm text-content-muted"
                  id="demo-email-help"
                >
                  Usaremos este endereço somente para responder seu contato.
                </p>
              </div>
              <div>
                <Label htmlFor="demo-message">Mensagem</Label>
                <Textarea
                  className="mt-2"
                  id="demo-message"
                  name="message"
                  placeholder="Conte brevemente sobre o seu desafio."
                />
              </div>
              <div>
                <Label htmlFor="demo-invalid">Exemplo com erro</Label>
                <Input
                  aria-describedby="demo-invalid-error"
                  className="mt-2"
                  id="demo-invalid"
                  invalid
                  value="valor inválido"
                  readOnly
                />
                <p
                  className="mt-2 text-sm font-medium text-danger-700"
                  id="demo-invalid-error"
                >
                  Revise o valor informado.
                </p>
              </div>
              <Button type="submit">Enviar exemplo</Button>
            </form>
          </Card>
        </Container>
      </Section>

      <Section className="bg-white">
        <Container>
          <Heading as="h2">Cards reutilizáveis</Heading>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <FeatureCard
              description="Decisões visuais coerentes em todas as superfícies da plataforma."
              icon={<SparkIcon />}
              title="Consistência"
            />
            <FeatureCard
              description="Contraste, foco e navegação pensados para pessoas e contextos reais."
              icon={<SparkIcon />}
              title="Acessibilidade"
              variant="success"
            />
            <FeatureCard
              description="Componentes modulares que acompanham a evolução do ecossistema NEXACT."
              icon={<SparkIcon />}
              title="Escalabilidade"
              variant="secondary"
            />
          </div>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <Card variant="primary">
              <p className="font-semibold">Card primário</p>
              <Paragraph className="mt-2">
                Destaque informativo da marca.
              </Paragraph>
            </Card>
            <Card variant="success">
              <p className="font-semibold text-success-800">Card de sucesso</p>
              <Paragraph className="mt-2">
                Confirmação positiva e segura.
              </Paragraph>
            </Card>
            <Card variant="danger">
              <p className="font-semibold text-danger-800">Card de atenção</p>
              <Paragraph className="mt-2">
                Contexto para ações críticas.
              </Paragraph>
            </Card>
          </div>
        </Container>
      </Section>
    </>
  );
}

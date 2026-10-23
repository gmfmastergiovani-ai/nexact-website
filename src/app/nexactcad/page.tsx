import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { FAQAccordion } from "@/components/products/FAQAccordion";
import { PageContainer } from "@/components/page/PageContainer";
import { PageHero } from "@/components/page/PageHero";
import { PageSchema } from "@/components/seo/PageSchema";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import { nexactCadDownload } from "@/data/downloads";
import { nexactCadPaidEarlyAccess, nexactCadProduct } from "@/data/nexactcad";

const description =
  "Conheça o NexactCAD 0.4.0 Build 82 Maintenance Release com CAD 2D/PRO, 3D Early Access, Architecture, Topography/Terrain e interoperabilidade DWG.";

export const metadata: Metadata = {
  title: "NexactCAD — 3D Early Access",
  description,
  alternates: { canonical: "/nexactcad" },
  openGraph: {
    title: "NexactCAD 3D Early Access — CAD profissional",
    description,
    type: "website",
    url: "/nexactcad",
    images: [
      {
        url: "/assets/apps/nexactcad/screenshots/nexactcad-drawing-tools.jpg",
        width: 1427,
        height: 810,
        alt: "Ambiente de desenho técnico do NexactCAD",
      },
    ],
  },
};

const productSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "NexactCAD",
  description,
  applicationCategory: "DesignApplication",
  operatingSystem: nexactCadDownload.platform,
  softwareVersion: `${nexactCadDownload.version} · Build ${nexactCadDownload.build}`,
  downloadUrl: "https://nexact.com.br/downloads/nexactcad",
  image:
    "https://nexact.com.br/assets/apps/nexactcad/screenshots/nexactcad-drawing-tools.jpg",
  offers: nexactCadPaidEarlyAccess.offers.map((offer) => ({
    "@type": "Offer",
    name: `NexactCAD PRO Early Access — ${offer.label}`,
    price: offer.id.endsWith("MONTHLY_V1") ? "49.90" : "499.00",
    priceCurrency: "BRL",
    availability: "https://schema.org/PreOrder",
    url: "https://nexact.com.br/nexactcad#pro-early-access",
  })),
};

const releaseFacts = [
  ["Versão", nexactCadDownload.version],
  ["Publicação", nexactCadDownload.publishedAt],
  ["Sistema", nexactCadDownload.platform],
  ["Arquitetura", nexactCadDownload.architecture],
] as const;

export default function NexactCadPage() {
  return (
    <>
      <PageSchema
        description={description}
        name="NexactCAD"
        path="/nexactcad"
      />
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
        type="application/ld+json"
      />
      <PageHero
        action={
          <div className="flex flex-col gap-3 sm:flex-row">
            <LinkButton href="/downloads/nexactcad" size="lg">
              Baixar agora <span aria-hidden="true">↓</span>
            </LinkButton>
            <LinkButton href="#recursos" size="lg" variant="outline">
              Explorar recursos
            </LinkButton>
          </div>
        }
        breadcrumbs={[{ label: "NexactCAD" }]}
        description="Uma base CAD autoral integrada com CAD 2D/PRO, Architecture, Topography/Terrain, interoperabilidade DWG e um Workspace 3D Early Access."
        eyebrow="NexactCAD · Integrated Early Access"
        illustration={
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-950">
            <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
              <Image
                alt="Logotipo do NexactCAD"
                className="size-12 rounded-xl"
                height={48}
                priority
                src="/assets/apps/nexactcad/icons/nexactcad-logo.png"
                width={48}
              />
              <div>
                <p className="font-semibold text-white">NexactCAD</p>
                <p className="text-sm text-cyan-300">
                  {nexactCadProduct.slogan}
                </p>
              </div>
            </div>
            <Image
              alt="NexactCAD exibindo entidades de desenho técnico 2D"
              className="h-auto w-full"
              height={810}
              priority
              sizes="(min-width: 1024px) 42vw, 92vw"
              src="/assets/apps/nexactcad/screenshots/nexactcad-drawing-tools.jpg"
              width={1427}
            />
          </div>
        }
        title={nexactCadProduct.slogan}
      />

      <Section id="sobre">
        <PageContainer>
          <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-700">
                O software
              </p>
              <Heading className="mt-3">Desenho técnico sem excesso</Heading>
              <Paragraph className="mt-5" size="lg">
                O NexactCAD é um aplicativo desktop para criar e editar desenhos
                técnicos 2D e visualizar modelos espaciais compatíveis. O Early
                Access reúne desenho, precisão, organização, sistemas
                profissionais, Architecture, Topography/Terrain,
                interoperabilidade DWG e um Workspace 3D em evolução,
                disponíveis conforme a capability da conta.
              </Paragraph>
              <Paragraph className="mt-4">
                <strong className="text-content-primary">Para quem:</strong>{" "}
                {nexactCadProduct.audience}
              </Paragraph>
            </div>
            <Card className="p-7" variant="primary">
              <Heading as="h2" size="sm">
                Filosofia do projeto
              </Heading>
              <Paragraph className="mt-4">
                {nexactCadProduct.philosophy}
              </Paragraph>
              <ul className="mt-6 space-y-3 text-sm text-content-secondary">
                {nexactCadProduct.differentiators.map((item) => (
                  <li className="flex gap-3" key={item}>
                    <span aria-hidden="true" className="text-brand-700">
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </PageContainer>
      </Section>

      <Section className="bg-white" id="pro-early-access" spacing="spacious">
        <PageContainer>
          <Badge>Oferta inicial · ativação manual controlada</Badge>
          <Heading className="mt-4">NexCAD PRO Early Access</Heading>
          <Paragraph className="mt-4 max-w-3xl" size="lg">
            A jornada paga opera por solicitação comercial assistida, com
            conferência humana do pagamento e ativação segura na conta NEXACT.
            Não há checkout automático nem trial nesta fase; a cobrança real
            aguarda confirmação cadastral da entidade transitória.
          </Paragraph>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {nexactCadPaidEarlyAccess.offers.map((offer) => (
              <Card className="p-7" key={offer.id}>
                <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand-700">
                  {offer.label}
                </p>
                <p className="mt-3 text-3xl font-bold text-content-primary">
                  {offer.price}
                </p>
                <Paragraph className="mt-1">{offer.period}</Paragraph>
              </Card>
            ))}
          </div>
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <Card className="p-7">
              <Heading as="h3" size="sm">
                Capacidades PRO-01 a PRO-10
              </Heading>
              <ul className="mt-5 grid gap-3 text-sm text-content-secondary sm:grid-cols-2">
                {nexactCadPaidEarlyAccess.capabilities.map((capability) => (
                  <li className="flex gap-3" key={capability}>
                    <span aria-hidden="true" className="text-success-700">
                      ✓
                    </span>
                    {capability}
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="p-7" variant="primary">
              <Heading as="h3" size="sm">
                Antes de solicitar
              </Heading>
              <ul className="mt-5 space-y-3 text-sm text-content-secondary">
                {nexactCadPaidEarlyAccess.disclosures.map((disclosure) => (
                  <li className="flex gap-3" key={disclosure}>
                    <span aria-hidden="true" className="text-brand-700">
                      •
                    </span>
                    {disclosure}
                  </li>
                ))}
              </ul>
              <LinkButton
                className="mt-7 w-full"
                href={nexactCadPaidEarlyAccess.cta.href}
              >
                {nexactCadPaidEarlyAccess.cta.label}
              </LinkButton>
              <p className="mt-3 text-xs text-content-muted">
                Solicitação comercial controlada. Nenhuma cobrança é feita por
                este botão.
              </p>
            </Card>
          </div>
        </PageContainer>
      </Section>

      <Section className="bg-white" id="recursos" spacing="spacious">
        <PageContainer>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-700">
            Recursos disponíveis
          </p>
          <Heading className="mt-3">O que já está no Early Access</Heading>
          <Paragraph className="mt-4 max-w-3xl">
            A lista abaixo descreve somente capacidades presentes no Build{" "}
            {nexactCadDownload.build}. Recursos ainda não entregues não são
            apresentados como disponíveis.
          </Paragraph>
          <div className="mt-9 grid gap-5 md:grid-cols-2">
            {nexactCadProduct.featureGroups.map((group, index) => (
              <Card
                id={
                  group.title === "Workspace 3D Early Access"
                    ? "workspace-3d"
                    : undefined
                }
                interactive
                key={group.title}
              >
                <span className="text-xs font-bold tracking-[0.18em] text-brand-700">
                  0{index + 1}
                </span>
                <Heading as="h3" className="mt-3" size="sm">
                  {group.title}
                </Heading>
                <Paragraph className="mt-3">{group.description}</Paragraph>
              </Card>
            ))}
          </div>
        </PageContainer>
      </Section>

      <Section id="galeria" spacing="spacious">
        <PageContainer>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-700">
            Produto real
          </p>
          <Heading className="mt-3">Conheça a interface</Heading>
          <Paragraph className="mt-4 max-w-3xl">
            Registros do aplicativo desktop usados na homologação do Early
            Access.
          </Paragraph>
          <div className="mt-9 grid gap-6 lg:grid-cols-2">
            {nexactCadProduct.gallery.map((item) => (
              <figure
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft"
                key={item.src}
              >
                <Image
                  alt={item.alt}
                  className="aspect-[16/9] w-full object-cover"
                  height={item.height}
                  loading="lazy"
                  sizes="(min-width: 1024px) 46vw, 92vw"
                  src={item.src}
                  width={item.width}
                />
                <figcaption className="p-5">
                  <p className="font-semibold text-content-primary">
                    {item.caption}
                  </p>
                  <p className="mt-1 text-sm text-content-secondary">
                    {item.description}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </PageContainer>
      </Section>

      <Section
        className="bg-navy-950 text-white"
        id="download"
        spacing="spacious"
      >
        <PageContainer>
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
            <div>
              <Badge className="border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
                Early Access · Build {nexactCadDownload.build}
              </Badge>
              <Heading className="mt-5 text-white">
                Pronto para experimentar?
              </Heading>
              <Paragraph className="mt-4 max-w-2xl text-slate-300" size="lg">
                Baixe pela Central de Downloads, confira os requisitos e valide
                o checksum antes de instalar.
              </Paragraph>
              <dl className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {releaseFacts.map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                      {label}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-white">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <LinkButton href="/downloads/nexactcad" size="lg">
              Ir para o download <span aria-hidden="true">→</span>
            </LinkButton>
          </div>
        </PageContainer>
      </Section>

      <Section id="changelog">
        <PageContainer>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-700">
            Evolução
          </p>
          <Heading className="mt-3">Changelog</Heading>
          <div className="mt-8 space-y-4">
            {nexactCadDownload.changelog.map((release) => (
              <Card key={release.version}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <Heading as="h3" size="sm">
                      {release.version}
                    </Heading>
                    <Paragraph className="mt-2">{release.summary}</Paragraph>
                  </div>
                  <time className="shrink-0 text-sm font-medium text-content-muted">
                    {release.date}
                  </time>
                </div>
              </Card>
            ))}
          </div>
        </PageContainer>
      </Section>

      <Section className="bg-white" id="faq" spacing="spacious">
        <PageContainer>
          <div className="grid gap-10 lg:grid-cols-[1fr_0.38fr]">
            <FAQAccordion items={nexactCadProduct.faqs} />
            <Card className="h-fit p-7" variant="primary">
              <Heading as="h2" size="sm">
                Sua experiência ajuda o produto
              </Heading>
              <Paragraph className="mt-4">
                Encontrou um problema ou tem uma sugestão? A Central de Feedback
                já está pronta para receber sua contribuição.
              </Paragraph>
              <LinkButton className="mt-6 w-full" href="/feedback-beta">
                Enviar feedback
              </LinkButton>
            </Card>
          </div>
        </PageContainer>
      </Section>

      <nav
        aria-label="Links do NexactCAD"
        className="border-t border-slate-200 bg-slate-50"
      >
        <PageContainer className="flex flex-wrap justify-center gap-x-8 gap-y-3 py-7 text-sm font-semibold">
          <Link
            className="text-brand-700 hover:text-brand-900"
            href="/downloads"
          >
            Central de Downloads
          </Link>
          <Link
            className="text-brand-700 hover:text-brand-900"
            href="/privacidade"
          >
            Políticas
          </Link>
          <Link className="text-brand-700 hover:text-brand-900" href="/">
            Página inicial
          </Link>
          <Link className="text-brand-700 hover:text-brand-900" href="/contato">
            Contato
          </Link>
        </PageContainer>
      </nav>
    </>
  );
}

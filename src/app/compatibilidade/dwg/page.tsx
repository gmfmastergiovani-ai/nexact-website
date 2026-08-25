import type { Metadata } from "next";

import { PageContainer } from "@/components/page/PageContainer";
import { PageHero } from "@/components/page/PageHero";
import { PageSchema } from "@/components/seo/PageSchema";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";

const description =
  "Entenda o fluxo assistido de compatibilidade DWG do NexactCAD Beta, suas etapas, limites e cuidados de conversão.";

export const metadata: Metadata = {
  title: "Compatibilidade DWG — NexactCAD Beta",
  description,
  alternates: { canonical: "/compatibilidade/dwg" },
  openGraph: {
    title: "Compatibilidade DWG — NexactCAD Beta | NEXACT",
    description,
    type: "website",
    url: "/compatibilidade/dwg",
  },
};

const importSteps = [
  "Abra o arquivo DWG no conversor de sua escolha.",
  "Exporte ou salve uma cópia em DXF compatível, preservando o DWG original.",
  "No assistente DWG do NexactCAD, selecione o DXF gerado ou ative o monitoramento da pasta indicada.",
  "Revise o relatório de conversão e confirme o desenho importado antes de editar.",
] as const;

const exportSteps = [
  "Exporte o desenho do NexactCAD para DXF.",
  "Abra o DXF no conversor escolhido pelo usuário.",
  "Salve uma nova cópia em DWG e valide o resultado no aplicativo de destino.",
] as const;

const limitations = [
  "O fluxo não oferece leitura ou gravação DWG nativa.",
  "Conversores de terceiros podem interpretar fontes, estilos, blocos, hachuras e objetos proprietários de maneiras diferentes.",
  "INSERT, HATCH, SPLINE, 3DSOLID, tubulação de processo e anotações especializadas estão fora do perfil certificado atual.",
  "A ausência de certificação para um objeto não significa necessariamente defeito, mas exige validação antes do uso em produção.",
] as const;

export default function DwgCompatibilityPage() {
  return (
    <>
      <PageSchema
        description={description}
        name="Compatibilidade DWG — NexactCAD Beta"
        path="/compatibilidade/dwg"
      />
      <PageHero
        action={
          <div className="flex flex-col gap-3 sm:flex-row">
            <LinkButton href="/downloads/nexactcad" size="lg">
              Central de Downloads
            </LinkButton>
            <LinkButton href="/nexactcad" size="lg" variant="outline">
              Conhecer o NexactCAD
            </LinkButton>
          </div>
        }
        breadcrumbs={[
          { href: "/nexactcad", label: "NexactCAD" },
          { label: "Compatibilidade DWG" },
        ]}
        description="O NexactCAD usa DNX como formato nativo. No Beta gratuito, arquivos DWG passam por um conversor escolhido pelo usuário e entram ou saem do aplicativo por meio de DXF."
        eyebrow="Compatibility Bridge · Beta"
        title="Compatibilidade DWG assistida, com limites transparentes"
      />

      <Section id="fluxo" spacing="spacious">
        <PageContainer>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-7" variant="primary">
              <Badge>Importação</Badge>
              <Heading as="h2" className="mt-4" size="sm">
                DWG → conversor → DXF → NexactCAD
              </Heading>
              <Paragraph className="mt-4">
                A conversão é necessária porque o formato nativo do NexactCAD é
                o DNX e esta versão não contém um motor DWG. O arquivo DXF atua
                como formato de intercâmbio aberto no perfil 2D suportado.
              </Paragraph>
              <ol className="mt-6 space-y-4 text-sm text-content-secondary">
                {importSteps.map((step, index) => (
                  <li className="flex gap-3" key={step}>
                    <span className="font-bold text-brand-700">
                      {index + 1}.
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </Card>

            <Card className="p-7">
              <Badge>Exportação</Badge>
              <Heading as="h2" className="mt-4" size="sm">
                NexactCAD → DXF → conversor → DWG
              </Heading>
              <Paragraph className="mt-4">
                O NexactCAD gera o DXF; a etapa final para DWG ocorre fora do
                produto, sob controle do usuário e da ferramenta selecionada.
              </Paragraph>
              <ol className="mt-6 space-y-4 text-sm text-content-secondary">
                {exportSteps.map((step, index) => (
                  <li className="flex gap-3" key={step}>
                    <span className="font-bold text-brand-700">
                      {index + 1}.
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </Card>
          </div>
        </PageContainer>
      </Section>

      <Section className="bg-white" id="monitoramento" spacing="spacious">
        <PageContainer>
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-700">
                Assistente DWG
              </p>
              <Heading className="mt-3">Seleção e monitoramento do DXF</Heading>
              <Paragraph className="mt-4">
                Depois de iniciar o fluxo assistido, escolha o DXF convertido
                diretamente. Se preferir, mantenha o assistente aberto enquanto
                o conversor grava o arquivo na pasta indicada: o NexactCAD
                detectará o novo DXF e permitirá revisá-lo antes da importação.
              </Paragraph>
            </div>
            <Card className="border-brand-200 bg-brand-50 p-7">
              <Heading as="h2" size="sm">
                Escolha do conversor
              </Heading>
              <Paragraph className="mt-4">
                Use uma ferramenta obtida no canal oficial do respectivo
                fornecedor, confira a licença aplicável e mantenha os links e o
                executável fora do NexactCAD. A NEXACT não redistribui esses
                programas, não declara parceria e não garante o comportamento
                jurídico ou técnico de software de terceiros.
              </Paragraph>
            </Card>
          </div>
        </PageContainer>
      </Section>

      <Section id="limites" spacing="spacious">
        <PageContainer>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-700">
            Validação responsável
          </p>
          <Heading className="mt-3">
            Possíveis perdas e limitações conhecidas
          </Heading>
          <Paragraph className="mt-4 max-w-3xl">
            Guarde sempre o arquivo original e compare visualmente o resultado.
            Para entregas críticas, valide geometria, Layers, escalas, unidades,
            textos e propriedades no aplicativo de destino.
          </Paragraph>
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {limitations.map((limitation) => (
              <li key={limitation}>
                <Card className="h-full p-5">
                  <Paragraph size="sm">{limitation}</Paragraph>
                </Card>
              </li>
            ))}
          </ul>
        </PageContainer>
      </Section>

      <Section className="bg-navy-950 text-white" spacing="spacious">
        <PageContainer>
          <Badge className="border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
            Evolução futura
          </Badge>
          <Heading className="mt-5 text-white">
            Compatibility Pack em planejamento
          </Heading>
          <Paragraph className="mt-4 max-w-3xl text-slate-300" size="lg">
            A arquitetura reserva espaço para ampliar a experiência de
            compatibilidade no futuro. Nenhum Compatibility Pack está disponível
            nesta versão e nenhuma conversão DWG automática é anunciada.
          </Paragraph>
        </PageContainer>
      </Section>
    </>
  );
}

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
  "Entenda a interoperabilidade DWG direta do NexactCAD Early Access, o perfil homologado, os diagnósticos e os limites de segurança.";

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
  "Abra o arquivo DWG diretamente no NexactCAD e preserve o original.",
  "O worker offline valida a versão, os limites de tamanho e o inventário de entidades.",
  "Revise o relatório de compatibilidade antes de editar ou salvar o documento em DNX.",
] as const;

const exportSteps = [
  "Escolha Exportar DWG e grave uma nova cópia AC1032.",
  "O NexactCAD executa o preflight e bloqueia objetos fora do perfil seguro de escrita.",
  "O arquivo gerado é reaberto e verificado antes do commit no destino.",
] as const;

const limitations = [
  "A interoperabilidade é implementada por um worker offline empacotado e não promete round-trip perfeito para todo objeto DWG.",
  "Objetos proprietários, sólidos 3D, tubulação de processo e anotações especializadas permanecem fora do perfil certificado atual.",
  "A exportação é limitada ao AC1032 e nunca sobrescreve silenciosamente o DWG de origem.",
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
        description="O DNX continua sendo o formato documental nativo. O Build 82 abre DWG AC1015 e posteriores no perfil homologado e exporta AC1032 por um worker offline, com validação, diagnósticos e bloqueio seguro. DWG AC1014 não possui importação direta."
        eyebrow="DWG interoperability · Early Access"
        title="Interoperabilidade DWG direta, com limites transparentes"
      />

      <Section id="fluxo" spacing="spacious">
        <PageContainer>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-7" variant="primary">
              <Badge>Importação</Badge>
              <Heading as="h2" className="mt-4" size="sm">
                DWG → worker offline → NexactCAD
              </Heading>
              <Paragraph className="mt-4">
                O componente empacotado lê as versões homologadas e converte o
                conteúdo suportado para o modelo neutro antes da composição no
                documento NexactCAD.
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
                NexactCAD → preflight → DWG AC1032
              </Heading>
              <Paragraph className="mt-4">
                A escrita usa uma cópia nova, reabre o resultado e só conclui o
                commit quando a verificação estrutural do perfil suportado
                passa.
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

      <Section className="bg-white" id="worker" spacing="spacious">
        <PageContainer>
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-700">
                Worker DWG
              </p>
              <Heading className="mt-3">Processamento local e offline</Heading>
              <Paragraph className="mt-4">
                O worker ACadSharp acompanha o aplicativo e processa os arquivos
                localmente. O fluxo não depende de upload do desenho nem de um
                serviço de conversão remoto.
              </Paragraph>
            </div>
            <Card className="border-brand-200 bg-brand-50 p-7">
              <Heading as="h2" size="sm">
                Política de segurança
              </Heading>
              <Paragraph className="mt-4">
                Versões, tamanho, quantidade de entidades e saída do processo
                possuem limites. Falhas, timeouts e objetos não suportados
                encerram a operação sem corromper o documento de origem.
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
            Early Access responsável
          </Badge>
          <Heading className="mt-5 text-white">
            Perfil homologado em evolução
          </Heading>
          <Paragraph className="mt-4 max-w-3xl text-slate-300" size="lg">
            O Build 82 expõe somente o perfil já validado. DWG AC1014 não tem
            importação direta. A cobertura poderá ser ampliada em versões
            futuras, sempre com diagnóstico explícito e sem prometer
            compatibilidade universal ou round-trip perfeito.
          </Paragraph>
        </PageContainer>
      </Section>
    </>
  );
}

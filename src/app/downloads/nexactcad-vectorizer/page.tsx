import type { Metadata } from "next";
import { PageContainer } from "@/components/page/PageContainer";
import { PageHero } from "@/components/page/PageHero";
import { PageSchema } from "@/components/seo/PageSchema";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import { vectorizerDownload as release } from "@/data/vectorizer-download";

export const metadata: Metadata = {
  title: `${release.formalName} — Early Access`,
  description: release.description,
  alternates: { canonical: release.detailsHref },
  openGraph: {
    title: `${release.formalName} — Early Access | NEXACT`,
    description: release.description,
    type: "website",
    url: release.detailsHref,
  },
};

export default async function VectorizerDownloadPage({
  searchParams,
}: {
  searchParams: Promise<{ download?: string }>;
}) {
  const unavailable = (await searchParams).download === "unavailable";
  return (
    <>
      <PageSchema
        name={release.formalName}
        description={release.description}
        path={release.detailsHref}
      />
      <PageHero
        breadcrumbs={[
          { href: "/downloads", label: "Downloads" },
          { label: release.displayName },
        ]}
        title={release.displayName}
        description={release.description}
        eyebrow={`${release.channel} · ${release.version} · Build ${release.build}`}
        action={
          <div className="flex flex-col gap-3 sm:flex-row">
            <LinkButton
              href={release.href}
              download={release.fileName}
              size="lg"
            >
              Baixar para Windows
            </LinkButton>
            <LinkButton href="#limitacoes" variant="outline" size="lg">
              Conhecer limitações
            </LinkButton>
          </div>
        }
      />
      <Section spacing="spacious">
        <PageContainer>
          {unavailable ? (
            <div
              role="alert"
              className="mb-8 rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-950"
            >
              <p className="font-bold">Download temporariamente indisponível</p>
              <p className="mt-2">
                Não foi possível confirmar a disponibilidade do instalador.
                Tente novamente ou consulte a página alternativa de download.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <LinkButton href={release.href} download={release.fileName}>
                  Tentar novamente
                </LinkButton>
                <LinkButton href={release.releaseUrl} variant="outline">
                  Download alternativo no GitHub
                </LinkButton>
              </div>
            </div>
          ) : null}
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-8">
              <div>
                <Heading>Do desenho à geometria editável</Heading>
                <Paragraph className="mt-4">
                  Integrado ao NexactCAD Desktop. Este download contém um
                  instalador específico do Vectorizer Early Access, não uma
                  atualização do instalador principal do NexactCAD.
                </Paragraph>
                <Paragraph className="mt-4">
                  Esta é uma versão Early Access. O produto já pode ser
                  utilizado e recebe melhorias de compatibilidade, cobertura e
                  experiência com base no uso real.
                </Paragraph>
              </div>
              <div>
                <Heading>Fontes compatíveis</Heading>
                <ul className="mt-4 list-disc space-y-3 pl-5 text-content-secondary">
                  <li>
                    <strong>Principal:</strong> PDF vetorial.
                  </li>
                  <li>
                    <strong>Parcial:</strong> PDF híbrido, conforme o conteúdo.
                  </li>
                  <li>
                    <strong>Condicionado:</strong> PNG, JPEG e PDF rasterizado,
                    conforme resolução e complexidade.
                  </li>
                </ul>
              </div>
              <div>
                <Heading>Revise antes de inserir</Heading>
                <Paragraph className="mt-4">
                  Abra Arquivo → Vetorizar desenho… ou use VECTORIZE /
                  VETORIZAR. Selecione a fonte, processe e calibre a escala. Na
                  revisão geométrica, use Zoom/Pan e Enquadrar, compare o
                  original e o vetorizado e aceite ou rejeite os resultados.
                </Paragraph>
                <Paragraph className="mt-4">
                  Confira o resumo e confirme a inserção CAD. A vetorização pode
                  ser desfeita e refeita com Undo/Redo. Salve em DNX para
                  reabrir e editar o desenho sem depender da fonte original.
                </Paragraph>
              </div>
              <div id="limitacoes" className="scroll-mt-28">
                <Heading>Limitações do Early Access</Heading>
                <ul className="mt-4 list-disc space-y-3 pl-5 text-content-secondary">
                  {release.limitations.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <Paragraph className="mt-4">
                  Quando parte do conteúdo não puder ser convertida com
                  segurança, o Vectorizer poderá preservar o conteúdo compatível
                  e informar explicitamente o que será omitido antes da
                  inserção.
                </Paragraph>
              </div>
            </div>
            <aside className="space-y-6" aria-label="Instalação e documentação">
              <Card className="p-6">
                <Heading size="sm">Seu download</Heading>
                <dl className="mt-4 space-y-3 text-sm">
                  {[
                    ["Canal", release.channel],
                    ["Versão", `${release.version} · Build ${release.build}`],
                    [
                      "Plataforma",
                      `${release.platform} ${release.architecture}`,
                    ],
                    ["Tamanho", release.size],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="font-bold">{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                <Paragraph className="mt-5" size="sm">
                  Esta versão Early Access ainda não possui assinatura digital
                  Authenticode. O Windows poderá apresentar um aviso do
                  SmartScreen durante a instalação.
                </Paragraph>
                <details className="mt-5 text-sm">
                  <summary className="cursor-pointer rounded font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-500">
                    Verificar integridade
                  </summary>
                  <p className="mt-3">SHA-256 do instalador:</p>
                  <code className="mt-2 block break-all rounded bg-slate-100 p-3">
                    {release.sha256}
                  </code>
                </details>
              </Card>
              <Card className="p-6">
                <Heading size="sm">Guias e feedback</Heading>
                <div className="mt-5 flex flex-col gap-3">
                  <LinkButton href={release.guideUrl} variant="outline">
                    Guia do Early Access
                  </LinkButton>
                  <LinkButton href={release.quickStartUrl} variant="outline">
                    Quick Start
                  </LinkButton>
                  <LinkButton href={release.notesUrl} variant="outline">
                    Notas da versão
                  </LinkButton>
                  <LinkButton href={release.feedbackHref}>
                    Enviar feedback
                  </LinkButton>
                </div>
                <Paragraph className="mt-4" size="sm">
                  O processamento do desenho ocorre localmente no aplicativo.
                  Enviar feedback é uma ação separada; não envie documentos
                  confidenciais sem autorização.
                </Paragraph>
                <Paragraph className="mt-4" size="sm">
                  Problemas com o download?{" "}
                  <a className="underline" href={release.releaseUrl}>
                    Consulte a página alternativa no GitHub
                  </a>
                  .
                </Paragraph>
              </Card>
            </aside>
          </div>
        </PageContainer>
      </Section>
    </>
  );
}

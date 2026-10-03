import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageSchema } from "@/components/seo/PageSchema";
import { ToolSchema } from "@/components/seo/ToolSchema";
import { createPageMetadata } from "@/lib/metadata";
import { ToolShell } from "@/modules/tools/catalog/ToolShell";
import { getToolBySlug } from "@/modules/tools/catalog/registry";
import { isNexactToolsEnabled } from "@/server/config/feature-flags";

export const dynamic = "force-dynamic";

type ToolPageProps = {
  params: Promise<{ toolSlug: string }>;
};

export async function generateMetadata({
  params,
}: ToolPageProps): Promise<Metadata> {
  const { toolSlug } = await params;
  const tool = getToolBySlug(toolSlug);
  const published = Boolean(
    isNexactToolsEnabled() &&
    tool?.status === "available" &&
    tool.seo.indexable,
  );
  return {
    ...createPageMetadata({
      title: tool?.seo.title ?? "Ferramenta não encontrada",
      description:
        tool?.seo.description ?? "Ferramenta do NEXACT Tools não encontrada.",
      path: tool ? `/tools/${tool.slug}` : "/tools",
    }),
    robots: { follow: published, index: published },
  };
}

export default async function ToolPage({ params }: ToolPageProps) {
  if (!isNexactToolsEnabled()) notFound();
  const { toolSlug } = await params;
  const tool = getToolBySlug(toolSlug);
  if (!tool) notFound();

  return (
    <>
      <PageSchema
        description={tool.summary}
        name={tool.name}
        path={`/tools/${tool.slug}`}
      />
      {tool.id === "CON-01" && tool.status === "available" ? (
        <ToolSchema
          description={tool.summary}
          features={[
            "Conversão local de comprimento, área, volume, massa, pressão, vazão e ângulo",
            "Parsing decimal pt-BR",
            "Precisão configurável",
            "Compartilhamento de estado escalar",
          ]}
          name={tool.name}
          path={`/tools/${tool.slug}`}
        />
      ) : null}
      {tool.id === "CAL-01" && tool.status === "available" ? (
        <ToolSchema
          description={tool.summary}
          features={[
            "Seis modos geométricos para inclinação, rampa e desnível",
            "Unidades mm, cm, m e km",
            "Precisão configurável",
            "Compartilhamento de estado escalar",
          ]}
          name={tool.name}
          path={`/tools/${tool.slug}`}
        />
      ) : null}
      {tool.id === "TOP-01" && tool.status === "available" ? (
        <ToolSchema
          description={tool.summary}
          features={[
            "COGO direta e inversa em plano cartesiano local",
            "Azimute decimal e DMS",
            "Unidades mm, cm, m e km",
            "Compartilhamento de configuração sem coordenadas",
          ]}
          name={tool.name}
          path={`/tools/${tool.slug}`}
        />
      ) : null}
      {tool.id === "TOP-04" && tool.status === "available" ? (
        <ToolSchema
          description={tool.summary}
          features={[
            "Normalização local de PNEZD, PENZD, NEZ e ENZ",
            "Detecção e confirmação de delimitador, decimal, cabeçalho e colunas",
            "Relatório explícito de linhas válidas e rejeitadas",
            "Exportação CSV/TXT UTF-8 com mitigação de fórmulas",
          ]}
          name={tool.name}
          path={`/tools/${tool.slug}`}
        />
      ) : null}
      {tool.id === "CAD-01" && tool.status === "available" ? (
        <ToolSchema
          description={tool.summary}
          features={[
            "Inspeção local de DXF ASCII sem upload",
            "Versão, unidades, extents, layers, blocos e entidades",
            "Suporte explícito por entidade: interpretada, parcial ou desconhecida",
            "Relatório técnico derivado sem nomes, textos ou coordenadas",
          ]}
          name={tool.name}
          path={`/tools/${tool.slug}`}
        />
      ) : null}
      {tool.id === "STR-01" && tool.status === "available" ? (
        <ToolSchema
          description={tool.summary}
          features={[
            "Vigas biapoiadas e em balanço",
            "Carga concentrada e carga distribuída uniforme total ou parcial",
            "Reações e verificações internas de equilíbrio",
            "Diagramas de esforço cortante V e momento fletor M",
          ]}
          name={tool.name}
          path={`/tools/${tool.slug}`}
        />
      ) : null}
      {tool.id === "ELE-01" && tool.status === "available" ? (
        <ToolSchema
          description={tool.summary}
          features={[
            "Conversão local de oito grandezas e 27 unidades elétricas",
            "Lei de Ohm com unidades normalizadas",
            "Potência ativa para corrente contínua ou carga resistiva",
            "Precisão configurável e compartilhamento de estado escalar",
          ]}
          name={tool.name}
          path={`/tools/${tool.slug}`}
        />
      ) : null}
      {tool.id === "ELE-02" && tool.status === "available" ? (
        <ToolSchema
          description={tool.summary}
          features={[
            "Potência CA monofásica e trifásica equilibrada",
            "Potências ativa, aparente e reativa com fator de potência",
            "Corrente de linha calculada com unidades normalizadas",
            "Triângulo de potências acessível e compartilhamento explícito",
          ]}
          name={tool.name}
          path={`/tools/${tool.slug}`}
        />
      ) : null}
      {tool.id === "ELE-03" && tool.status === "available" ? (
        <ToolSchema
          description={tool.summary}
          features={[
            "Queda de tensão resistiva em CC, CA monofásica e CA trifásica equilibrada",
            "Cobre e alumínio com correção explícita pela temperatura do condutor",
            "Corrente informada ou derivada de potência ativa pelo contrato elétrico compartilhado",
            "Diagrama acessível e compartilhamento explícito de estado escalar",
          ]}
          name={tool.name}
          path={`/tools/${tool.slug}`}
        />
      ) : null}
      {tool.id === "ELE-04" && tool.status === "available" ? (
        <ToolSchema
          description={tool.summary}
          features={[
            "Seleção da menor seção cadastrada que atende à queda de tensão e à seção mínima configuradas",
            "Comparação local de seções em cobre ou alumínio, com temperatura explícita",
            "Corrente informada ou derivada pelo contrato elétrico compartilhado",
            "Matriz transparente de critérios PASS, FAIL, N/A e NOT_CHECKED",
          ]}
          name={tool.name}
          path={`/tools/${tool.slug}`}
        />
      ) : null}
      {tool.id === "CALC-01" && tool.status === "available" ? (
        <ToolSchema
          description={tool.summary}
          features={[
            "Modos algébrico e RPN com engine matemática compartilhada",
            "Trigonometria, logaritmos, potências, raízes e combinatória",
            "Memória e histórico limitados com persistência somente local",
            "Apresentação normal, científica e de engenharia",
          ]}
          name={tool.name}
          path={`/tools/${tool.slug}`}
        />
      ) : null}
      {tool.id === "CALC-02" && tool.status === "available" ? (
        <ToolSchema
          description={tool.summary}
          features={[
            "Gráficos locais de até seis funções explícitas com engine matemática compartilhada",
            "Raízes, interseções, máximos e mínimos numéricos",
            "Derivada numérica e reta tangente com validação de convergência",
            "Integral algébrica e área geométrica com detecção de descontinuidades",
            "Tabela de valores, cursor, zoom e pan acessíveis",
          ]}
          name={tool.name}
          path={`/tools/${tool.slug}`}
        />
      ) : null}
      {tool.id === "FLU-01" && tool.status === "available" ? (
        <ToolSchema
          description={tool.summary}
          features={[
            "Continuidade Q = A × v com área e diâmetro interno explícitos",
            "Vazão mássica pela relação ṁ = ρQ",
            "Conversão entre pressão e carga estática por p = ρgh",
            "Propriedades de referência documentadas e processamento local",
          ]}
          name={tool.name}
          path={`/tools/${tool.slug}`}
        />
      ) : null}
      {tool.id === "FLU-02" && tool.status === "available" ? (
        <ToolSchema
          description={tool.summary}
          features={[
            "Número de Reynolds e classificação explícita do regime de escoamento",
            "Fator de atrito Darcy por 64/Re ou Colebrook-White",
            "Perdas distribuída, localizada e total com queda de pressão equivalente",
            "Fluidos, rugosidades e propriedades de referência documentados",
          ]}
          name={tool.name}
          path={`/tools/${tool.slug}`}
        />
      ) : null}
      {tool.id === "FLU-04" && tool.status === "available" ? (
        <ToolSchema
          description={tool.summary}
          features={[
            "Curva da bomba Q × H por interpolação linear sem extrapolação",
            "Curva do sistema calculada pelos contratos hidráulicos FLU-01, FLU-02 e FLU-03",
            "Uma, nenhuma ou múltiplas interseções tratadas explicitamente",
            "Potência hidráulica e potência de eixo com eficiência opcional informada",
            "Gráfico acessível com curvas da bomba, do sistema e pontos de operação",
          ]}
          name={tool.name}
          path={`/tools/${tool.slug}`}
        />
      ) : null}
      <ToolShell tool={tool} />
    </>
  );
}

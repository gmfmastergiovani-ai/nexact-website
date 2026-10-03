import dynamic from "next/dynamic";

import { Breadcrumb } from "@/components/navigation/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import { ToolActionBar } from "@/modules/tools/framework/ui/ToolActionBar";
import { ToolFrameworkShell } from "@/modules/tools/framework/ui/ToolFrameworkShell";

import { getToolCategory } from "./categories";
import { ToolFavoriteButton } from "./ToolFavoriteButton";
import { ToolStatusBadge } from "./ToolStatusBadge";
import type { ToolDefinition } from "./types";

const Con01Tool = dynamic(() =>
  import("../tools/con-01/Con01Tool").then((module) => module.Con01Tool),
);
const Cal01Tool = dynamic(() =>
  import("../tools/cal-01/Cal01Tool").then((module) => module.Cal01Tool),
);
const Top01Tool = dynamic(() =>
  import("../tools/top-01/Top01Tool").then((module) => module.Top01Tool),
);
const Top04Tool = dynamic(() =>
  import("../tools/top-04/Top04Tool").then((module) => module.Top04Tool),
);
const Cad01Tool = dynamic(() =>
  import("../tools/cad-01/Cad01Tool").then((module) => module.Cad01Tool),
);
const Str01Tool = dynamic(() =>
  import("../tools/str-01/Str01Tool").then((module) => module.Str01Tool),
);
const Ele01Tool = dynamic(() =>
  import("../tools/ele-01/Ele01Tool").then((module) => module.Ele01Tool),
);
const Ele02Tool = dynamic(() =>
  import("../tools/ele-02/Ele02Tool").then((module) => module.Ele02Tool),
);
const Ele03Tool = dynamic(() =>
  import("../tools/ele-03/Ele03Tool").then((module) => module.Ele03Tool),
);
const Ele04Tool = dynamic(() =>
  import("../tools/ele-04/Ele04Tool").then((module) => module.Ele04Tool),
);
const Calc01Tool = dynamic(() =>
  import("../tools/calc-01/Calc01Tool").then((module) => module.Calc01Tool),
);
const Calc02Tool = dynamic(() =>
  import("../tools/calc-02/Calc02Tool").then((module) => module.Calc02Tool),
);
const Flu01Tool = dynamic(() =>
  import("../tools/flu-01/Flu01Tool").then((module) => module.Flu01Tool),
);
const Flu02Tool = dynamic(() =>
  import("../tools/flu-02/Flu02Tool").then((module) => module.Flu02Tool),
);
const Flu03Tool = dynamic(() =>
  import("../tools/flu-03/Flu03Tool").then((module) => module.Flu03Tool),
);
const Flu04Tool = dynamic(() =>
  import("../tools/flu-04/Flu04Tool").then((module) => module.Flu04Tool),
);

export function ToolShell({ tool }: { tool: ToolDefinition }) {
  const category = getToolCategory(tool.category);

  return (
    <>
      <header className="bg-navy-950 py-14 text-white sm:py-18">
        <Container>
          <Breadcrumb
            inverse
            items={[
              { href: "/tools", label: "NEXACT Tools" },
              {
                href: `/tools/categoria/${tool.category}`,
                label: category?.label ?? tool.category,
              },
              { label: tool.name },
            ]}
          />
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              <ToolStatusBadge status={tool.status} />
              <Badge className="border-white/15 bg-white/5 text-slate-200">
                {tool.id}
              </Badge>
              {tool.firstWave ? (
                <Badge className="border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
                  {tool.status === "available"
                    ? "Primeira onda"
                    : "Shell da primeira onda"}
                </Badge>
              ) : null}
            </div>
            <ToolFavoriteButton
              inverse
              toolName={tool.name}
              toolSlug={tool.slug}
            />
          </div>
          <Heading as="h1" className="mt-5 max-w-4xl text-white" size="lg">
            {tool.name}
          </Heading>
          <Paragraph className="mt-5 max-w-3xl text-slate-300" size="lg">
            {tool.summary}
          </Paragraph>
        </Container>
      </header>

      <Section>
        <Container>
          <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
            <div className="min-w-0">
              <div className="mb-5">
                <Badge variant="outline">
                  {tool.status === "available"
                    ? `Ferramenta ${tool.id}`
                    : tool.id === "FLU-02" ||
                        tool.id === "FLU-03" ||
                        tool.id === "FLU-04"
                      ? "Homologação local"
                      : "Framework NXT-02"}
                </Badge>
              </div>
              {tool.id === "CON-01" ? (
                <Con01Tool />
              ) : tool.id === "CAL-01" ? (
                <Cal01Tool />
              ) : tool.id === "TOP-01" ? (
                <Top01Tool />
              ) : tool.id === "TOP-04" ? (
                <Top04Tool />
              ) : tool.id === "CAD-01" ? (
                <Cad01Tool />
              ) : tool.id === "STR-01" ? (
                <Str01Tool />
              ) : tool.id === "ELE-01" ? (
                <Ele01Tool />
              ) : tool.id === "ELE-02" ? (
                <Ele02Tool />
              ) : tool.id === "ELE-03" ? (
                <Ele03Tool />
              ) : tool.id === "ELE-04" ? (
                <Ele04Tool />
              ) : tool.id === "CALC-01" ? (
                <Calc01Tool />
              ) : tool.id === "CALC-02" ? (
                <Calc02Tool />
              ) : tool.id === "FLU-01" ? (
                <Flu01Tool />
              ) : tool.id === "FLU-02" ? (
                <Flu02Tool />
              ) : tool.id === "FLU-03" ? (
                <Flu03Tool />
              ) : tool.id === "FLU-04" ? (
                <Flu04Tool />
              ) : (
                <ToolFrameworkShell
                  actions={<ToolActionBar disabled />}
                  help={
                    <>
                      <h2 className="font-bold text-content-primary">
                        Ajuda e metodologia
                      </h2>
                      <p className="mt-2">
                        O método, as hipóteses e os limites técnicos serão
                        publicados junto da engine em uma onda funcional.
                      </p>
                    </>
                  }
                  state="idle"
                  title="Estrutura preparada, executor ainda não disponível"
                >
                  <Paragraph>
                    {
                      "Esta página adota o shell acessível do Tool Framework. Nenhum cálculo, conversão, parsing ou processamento real foi implementado para esta ferramenta neste marco."
                    }
                  </Paragraph>
                  <fieldset className="mt-6 grid gap-4 sm:grid-cols-2" disabled>
                    <legend className="sr-only">
                      Prévia estrutural de entradas
                    </legend>
                    <label className="space-y-2 text-sm font-semibold text-content-primary">
                      Entrada
                      <input
                        className="mt-2 min-h-11 w-full rounded-md border border-slate-300 bg-slate-100 px-3.5"
                        placeholder="Disponível em uma onda funcional"
                        type="text"
                      />
                    </label>
                    <label className="space-y-2 text-sm font-semibold text-content-primary">
                      Unidade ou opção
                      <select className="mt-2 min-h-11 w-full rounded-md border border-slate-300 bg-slate-100 px-3.5">
                        <option>Não disponível</option>
                      </select>
                    </label>
                  </fieldset>
                </ToolFrameworkShell>
              )}
            </div>

            <aside className="space-y-5" aria-label="Informações da ferramenta">
              <Card className="p-5">
                <h2 className="font-bold text-content-primary">
                  Disponibilidade
                </h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="text-content-muted">
                      {tool.status === "available"
                        ? "Acesso"
                        : "Acesso planejado"}
                    </dt>
                    <dd className="font-semibold text-content-primary">
                      {tool.access === "free-anonymous"
                        ? "Grátis, sem login"
                        : "Conta agrega benefícios"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-content-muted">
                      {tool.status === "available"
                        ? "Execução"
                        : "Execução planejada"}
                    </dt>
                    <dd className="font-semibold text-content-primary">
                      {tool.executionMode === "client"
                        ? "Local no navegador"
                        : "Modo híbrido a validar"}
                    </dd>
                  </div>
                </dl>
              </Card>
              <Card className="p-5">
                <h2 className="font-bold text-content-primary">Privacidade</h2>
                <p className="mt-3 text-sm leading-relaxed text-content-secondary">
                  A política do NXT proíbe analytics com valores técnicos,
                  coordenadas, arquivos, nomes de arquivo ou resultados brutos.
                </p>
              </Card>
            </aside>
          </div>
        </Container>
      </Section>
    </>
  );
}

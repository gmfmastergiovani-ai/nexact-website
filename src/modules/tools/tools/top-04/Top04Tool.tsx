"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { copyText } from "@/modules/tools/framework/actions";
import {
  createBrowserDownloadAdapter,
  createBrowserShareAdapter,
} from "@/modules/tools/framework/browser-adapters";
import type { ToolIssue } from "@/modules/tools/framework/contracts";
import { exportWithAdapter } from "@/modules/tools/framework/exporting";
import { shareOrCopy } from "@/modules/tools/framework/sharing";
import { useNxtLocalState } from "@/modules/tools/framework/useNxtLocalState";
import { ToolActionBar } from "@/modules/tools/framework/ui/ToolActionBar";
import { ToolFrameworkShell } from "@/modules/tools/framework/ui/ToolFrameworkShell";
import {
  BooleanToolInput,
  PasteTableToolInput,
  SelectToolInput,
} from "@/modules/tools/framework/ui/ToolInputs";

import { delimiterLabels, pointFieldLabels, TOP04_LIMITS } from "./constants";
import { loadTop04Engine } from "./load";
import { createTop04ShareUrl, parseTop04ShareUrl } from "./share";
import type {
  DetectionResult,
  NormalizationResult,
  OutputConfiguration,
  ParserConfiguration,
  PointDelimiter,
  PointField,
  PointIssue,
} from "./types";

const defaultOutput: OutputConfiguration = {
  decimal: ".",
  delimiter: ";",
  extension: "csv",
  format: "PNEZD",
  includeHeader: true,
  precision: 3,
};

const delimiterOptions = Object.entries(delimiterLabels).map(
  ([value, label]) => ({
    label,
    value,
  }),
);
const fieldOptions = Object.entries(pointFieldLabels).map(([value, label]) => ({
  label,
  value,
}));
const precisionOptions = Array.from({ length: 9 }, (_, value) => ({
  label: `${value} ${value === 1 ? "casa" : "casas"}`,
  value: String(value),
}));

function frameworkIssue(issue: PointIssue): ToolIssue {
  return {
    code:
      issue.code === "too-large" ||
      issue.code === "too-many-lines" ||
      issue.code === "processing-limit"
        ? "LIMIT_EXCEEDED"
        : issue.code === "ambiguous-format"
          ? "ASSUMPTION_REQUIRED"
          : "INPUT_INVALID",
    message: issue.message,
    severity: issue.severity,
  };
}

function pointPreview(point: NormalizationResult["points"][number]) {
  return [
    point.id ?? "—",
    point.north,
    point.east,
    point.elevation,
    point.description ?? "—",
  ];
}

export function Top04Tool() {
  const { recordRecent } = useNxtLocalState();
  const [text, setText] = useState("");
  const [detection, setDetection] = useState<DetectionResult>();
  const [parser, setParser] = useState<ParserConfiguration>();
  const [normalized, setNormalized] = useState<NormalizationResult>();
  const [output, setOutput] = useState<OutputConfiguration>({
    ...defaultOutput,
  });
  const [state, setState] = useState<
    "error" | "idle" | "processing" | "success"
  >("idle");
  const [errors, setErrors] = useState<readonly ToolIssue[]>([]);
  const [notice, setNotice] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const shared = parseTop04ShareUrl(window.location.href);
      if (!shared) return;
      setOutput(shared);
      setNotice(
        "Configuração de saída restaurada. Nenhum ponto ou arquivo faz parte do link.",
      );
    }, 0);
    return () => window.clearTimeout(handle);
  }, []);

  function clearTransient() {
    setText("");
    setDetection(undefined);
    setParser(undefined);
    setNormalized(undefined);
    setErrors([]);
    setNotice("");
    setState("idle");
    if (fileInput.current) fileInput.current.value = "";
  }

  function reset() {
    clearTransient();
    setOutput({ ...defaultOutput });
  }

  function invalidateResult() {
    setNormalized(undefined);
    setErrors([]);
    setState("idle");
  }

  async function analyze(value = text) {
    setState("processing");
    setErrors([]);
    setNormalized(undefined);
    const engine = await loadTop04Engine();
    const result = engine.detect(value);
    setDetection(result);
    setParser({
      decimal: result.decimal,
      delimiter: result.delimiter,
      hasHeader: result.hasHeader,
      mapping: result.mapping,
    });
    const fatal = result.issues.filter((issue) => issue.severity === "error");
    if (fatal.length) {
      setErrors(fatal.map(frameworkIssue));
      setState("error");
    } else {
      setState("idle");
      setNotice(
        result.confidence === "high"
          ? "Estrutura detectada com alta confiança. Confira o mapeamento antes de normalizar."
          : "Detecção ambígua: confirme delimitador, decimal, cabeçalho e todas as colunas.",
      );
    }
  }

  async function readFile(file: File | undefined) {
    if (!file) return;
    if (!/\.(csv|txt)$/i.test(file.name)) {
      setErrors([
        {
          code: "UNSUPPORTED",
          message: "Selecione somente arquivo .csv ou .txt.",
          severity: "error",
        },
      ]);
      setState("error");
      return;
    }
    if (file.size > TOP04_LIMITS.maxBytes) {
      setErrors([
        {
          code: "LIMIT_EXCEEDED",
          message: "O arquivo excede o limite de 1 MiB.",
          severity: "error",
        },
      ]);
      setState("error");
      return;
    }
    try {
      const decoded = new TextDecoder("utf-8", { fatal: true }).decode(
        await file.arrayBuffer(),
      );
      setText(decoded);
      setNotice(
        "Arquivo lido localmente; o nome e o conteúdo não foram persistidos nem enviados.",
      );
      await analyze(decoded);
    } catch {
      setErrors([
        {
          code: "UNSUPPORTED",
          message:
            "O arquivo não é UTF-8 válido. Converta o encoding e tente novamente.",
          severity: "error",
        },
      ]);
      setState("error");
    }
  }

  async function normalize() {
    if (!parser) return;
    setState("processing");
    setErrors([]);
    const engine = await loadTop04Engine();
    const result = engine.normalize(text, parser);
    setNormalized(result);
    const fatal = result.issues.filter(
      (issue) => issue.severity === "error" && issue.line === undefined,
    );
    if (!result.points.length || fatal.length) {
      const noPoints: PointIssue = {
        code: "empty-input",
        message: "Nenhum ponto válido foi encontrado.",
        severity: "error",
      };
      setErrors((fatal.length ? fatal : [noPoints]).map(frameworkIssue));
      setState("error");
      return;
    }
    setState("success");
    recordRecent("normalizador-pontos-csv-txt");
    setNotice(
      `${result.points.length} ponto(s) válido(s); ${result.rejected.length} linha(s) rejeitada(s).`,
    );
  }

  async function exportResult() {
    if (!normalized) return;
    if (output.delimiter === "," && output.decimal === ",") {
      setNotice(
        "Saída ambígua: escolha ponto decimal ou outro delimitador antes de exportar.",
      );
      return;
    }
    const engine = await loadTop04Engine();
    const artifact = engine.export(normalized, output);
    const exported = await exportWithAdapter(
      artifact,
      createBrowserDownloadAdapter(),
    );
    setNotice(
      exported.ok
        ? `${artifact.exported} ponto(s) exportado(s) em ${output.format}; ${artifact.rejected} rejeitado(s), ${artifact.formulaCellsMitigated} célula(s) textual(is) neutralizada(s).`
        : exported.message,
    );
  }

  async function copySummary() {
    if (!normalized) return;
    const result = await copyText(
      { writeText: (value) => navigator.clipboard.writeText(value) },
      `TOP-04: ${normalized.stats.valid} válidos; ${normalized.stats.invalid} inválidos; ${normalized.stats.empty} vazios. Saída ${output.format}, UTF-8.`,
    );
    setNotice(
      result.ok ? "Resumo copiado sem coordenadas." : result.issues[0].message,
    );
  }

  async function shareConfiguration() {
    const url = createTop04ShareUrl(
      `${window.location.origin}${window.location.pathname}`,
      output,
    );
    const shared = await shareOrCopy(createBrowserShareAdapter(), {
      text: "Configuração genérica do normalizador NEXACT Tools — sem arquivo ou pontos",
      title: "Normalizador de pontos CSV/TXT",
      url,
    });
    setNotice(
      shared.ok
        ? "Configuração compartilhada sem arquivo, nome ou coordenadas."
        : shared.issues[0].message,
    );
  }

  const warnings =
    normalized?.issues
      .filter((issue) => issue.severity === "warning")
      .slice(0, 20)
      .map(frameworkIssue) ?? [];

  return (
    <ToolFrameworkShell
      actions={
        <ToolActionBar
          disabled={state === "processing"}
          onClear={clearTransient}
          onCopy={normalized ? copySummary : undefined}
          onExport={normalized ? exportResult : undefined}
          onReset={reset}
          onShare={shareConfiguration}
        />
      }
      errors={errors}
      help={
        <div className="space-y-6">
          <section aria-labelledby="top04-formats">
            <h2 className="font-bold text-content-primary" id="top04-formats">
              Formatos de pontos
            </h2>
            <p className="mt-3">
              P é o identificador, N é Norte/Y, E é Leste/X, Z é cota e D é
              descrição. São suportados PNEZD, PENZD, NEZ e ENZ. Sem cabeçalho,
              as ordens N/E são ambíguas e exigem mapeamento manual.
            </p>
          </section>
          <section aria-labelledby="top04-detection">
            <h2 className="font-bold text-content-primary" id="top04-detection">
              Detecção e limites
            </h2>
            <p className="mt-3">
              A detecção avalia UTF-8, vírgula, ponto e vírgula, tabulação ou
              espaço inequívoco, cabeçalho, decimal e consistência de colunas.
              Limites: 1 MiB, 5.000 linhas, 4.096 caracteres por linha, 512 por
              campo e 500 ms de parsing.
            </p>
          </section>
          <section aria-labelledby="top04-security">
            <h2 className="font-bold text-content-primary" id="top04-security">
              Segurança e privacidade
            </h2>
            <p className="mt-3">
              O conteúdo não é executado, enviado, persistido ou inserido na
              URL. Identificadores perigosos são rejeitados; descrições
              iniciadas por =, +, - ou @ recebem prefixo seguro na exportação.
              Coordenadas nunca são modificadas por essa mitigação.
            </p>
          </section>
          <section aria-labelledby="top04-scope">
            <h2 className="font-bold text-content-primary" id="top04-scope">
              Escopo técnico
            </h2>
            <p className="mt-3">
              E/N são números cartesianos sem interpretação de UTM, CRS ou
              coordenadas geográficas. A ferramenta normaliza estrutura e não
              afirma compatibilidade total com qualquer software externo.
            </p>
          </section>
        </div>
      }
      result={
        normalized ? (
          <div className="space-y-6">
            <dl className="grid gap-3 sm:grid-cols-4">
              {[
                ["Total", normalized.stats.total],
                ["Válidos", normalized.stats.valid],
                ["Inválidos", normalized.stats.invalid],
                ["Vazios", normalized.stats.empty],
              ].map(([label, value]) => (
                <div className="rounded-lg bg-slate-50 p-4" key={label}>
                  <dt className="text-sm text-content-muted">{label}</dt>
                  <dd className="mt-1 text-xl font-bold text-content-primary">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full min-w-[42rem] text-left text-sm">
                <caption className="sr-only">
                  Amostra dos pontos normalizados
                </caption>
                <thead className="bg-slate-50">
                  <tr>
                    {["P", "N/Y", "E/X", "Z", "D"].map((label) => (
                      <th
                        className="px-3 py-2 font-semibold"
                        key={label}
                        scope="col"
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {normalized.points.slice(0, 10).map((point) => (
                    <tr
                      className="border-t border-slate-200"
                      key={`${point.sourceLine}-${point.id ?? "point"}`}
                    >
                      {pointPreview(point).map((value, index) => (
                        <td className="px-3 py-2 font-mono" key={index}>
                          {value}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {normalized.rejected.length ? (
              <section aria-labelledby="top04-rejected">
                <h3
                  className="font-bold text-content-primary"
                  id="top04-rejected"
                >
                  Linhas rejeitadas
                </h3>
                <ul className="mt-2 max-h-48 space-y-2 overflow-auto text-sm text-danger-800">
                  {normalized.rejected.slice(0, 50).map((line) => (
                    <li key={line.line}>
                      <strong>Linha {line.line}:</strong>{" "}
                      {line.reasons.join("; ")}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            <fieldset className="space-y-4">
              <legend className="font-bold text-content-primary">
                Configuração de saída
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectToolInput
                  id="top04-output-format"
                  label="Formato"
                  onValueChange={(format) =>
                    setOutput((current) => ({
                      ...current,
                      format: format as OutputConfiguration["format"],
                    }))
                  }
                  options={["PNEZD", "PENZD", "NEZ", "ENZ"].map((value) => ({
                    label: value,
                    value,
                  }))}
                  value={output.format}
                />
                <SelectToolInput
                  id="top04-output-extension"
                  label="Arquivo"
                  onValueChange={(extension) =>
                    setOutput((current) => ({
                      ...current,
                      extension: extension as "csv" | "txt",
                    }))
                  }
                  options={[
                    { label: "CSV (.csv)", value: "csv" },
                    { label: "Texto (.txt)", value: "txt" },
                  ]}
                  value={output.extension}
                />
                <SelectToolInput
                  id="top04-output-delimiter"
                  label="Delimitador"
                  onValueChange={(delimiter) =>
                    setOutput((current) => ({
                      ...current,
                      delimiter: delimiter as PointDelimiter,
                    }))
                  }
                  options={delimiterOptions}
                  value={output.delimiter}
                />
                <SelectToolInput
                  id="top04-output-decimal"
                  label="Separador decimal"
                  onValueChange={(decimal) =>
                    setOutput((current) => ({
                      ...current,
                      decimal: decimal as "," | ".",
                    }))
                  }
                  options={[
                    { label: "Ponto (.)", value: "." },
                    { label: "Vírgula (,)", value: "," },
                  ]}
                  value={output.decimal}
                />
                <SelectToolInput
                  id="top04-output-precision"
                  label="Precisão"
                  onValueChange={(precision) =>
                    setOutput((current) => ({
                      ...current,
                      precision: Number(precision),
                    }))
                  }
                  options={precisionOptions}
                  value={String(output.precision)}
                />
                <BooleanToolInput
                  checked={output.includeHeader}
                  id="top04-output-header"
                  label="Incluir cabeçalho"
                  onCheckedChange={(includeHeader) =>
                    setOutput((current) => ({ ...current, includeHeader }))
                  }
                />
              </div>
              <p className="text-sm text-content-secondary">
                Saída UTF-8 com BOM no download. Linhas inválidas são rejeitadas
                e contabilizadas, nunca exportadas silenciosamente.
              </p>
              <Button onClick={() => void exportResult()} type="button">
                Exportar localmente
              </Button>
            </fieldset>
          </div>
        ) : undefined
      }
      state={state}
      title="Normalizar pontos CSV/TXT"
      warnings={warnings}
    >
      <div className="space-y-6">
        <PasteTableToolInput
          help="Cole dados anonimizados ou selecione um arquivo abaixo. O conteúdo permanece somente na memória desta página."
          id="top04-input"
          label="Conteúdo CSV/TXT"
          onValueChange={(value) => {
            setText(value);
            setDetection(undefined);
            setParser(undefined);
            invalidateResult();
          }}
          placeholder={"P;N;E;Z;D\n1;7400000,000;500000,000;100,000;BASE"}
          spellCheck={false}
          value={text}
        />
        <div>
          <label
            className="block text-sm font-semibold text-content-primary"
            htmlFor="top04-file"
          >
            Selecionar arquivo .csv ou .txt
          </label>
          <input
            ref={fileInput}
            accept=".csv,.txt,text/csv,text/plain"
            className="mt-2 block min-h-11 w-full rounded-md border border-slate-300 bg-white p-2 text-sm"
            id="top04-file"
            onChange={(event) => void readFile(event.target.files?.[0])}
            type="file"
          />
        </div>
        <Button
          disabled={!text.trim() || state === "processing"}
          onClick={() => void analyze()}
          type="button"
        >
          Analisar estrutura
        </Button>
        {detection && parser ? (
          <section
            aria-labelledby="top04-confirm"
            className="space-y-5 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:p-5"
          >
            <div>
              <h3 className="font-bold text-content-primary" id="top04-confirm">
                {detection.confidence === "ambiguous"
                  ? "Confirme as colunas"
                  : "Conferência e mapeamento"}
              </h3>
              {detection.confidence === "ambiguous" ? (
                <p className="mt-2 text-sm text-content-secondary">
                  O arquivo não possui informações suficientes para distinguir
                  automaticamente algumas colunas, como Norte (N) e Leste (E).
                  Confira abaixo o significado de cada coluna e clique em
                  “Confirmar e normalizar”.
                </p>
              ) : null}
              <p className="mt-1 text-sm text-content-secondary">
                Confiança:{" "}
                <strong>
                  {detection.confidence === "high"
                    ? "alta"
                    : "ambígua — confirmação obrigatória"}
                </strong>
                . Candidatos:{" "}
                {detection.formatCandidates.join(" / ") ||
                  "estrutura não reconhecida"}
                .
              </p>
            </div>
            {detection.issues.length ? (
              <ul className="text-warning-900 list-disc space-y-1 pl-5 text-sm">
                {detection.issues.map((issue, index) => (
                  <li key={`${issue.code}-${index}`}>{issue.message}</li>
                ))}
              </ul>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-3">
              <SelectToolInput
                id="top04-input-delimiter"
                label="Delimitador"
                onValueChange={(delimiter) => {
                  setParser((current) =>
                    current
                      ? { ...current, delimiter: delimiter as PointDelimiter }
                      : current,
                  );
                  invalidateResult();
                }}
                options={delimiterOptions}
                value={parser.delimiter}
              />
              <SelectToolInput
                id="top04-input-decimal"
                label="Separador decimal"
                onValueChange={(decimal) => {
                  setParser((current) =>
                    current
                      ? { ...current, decimal: decimal as "," | "." }
                      : current,
                  );
                  invalidateResult();
                }}
                options={[
                  { label: "Ponto (.)", value: "." },
                  { label: "Vírgula (,)", value: "," },
                ]}
                value={parser.decimal}
              />
              <BooleanToolInput
                checked={parser.hasHeader}
                id="top04-input-header"
                label="Primeira linha é cabeçalho"
                onCheckedChange={(hasHeader) => {
                  setParser((current) =>
                    current ? { ...current, hasHeader } : current,
                  );
                  invalidateResult();
                }}
              />
            </div>
            <fieldset>
              <legend className="text-sm font-bold text-content-primary">
                Significado das colunas
              </legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {parser.mapping.map((field, index) => (
                  <SelectToolInput
                    id={`top04-column-${index}`}
                    key={index}
                    label={`Coluna ${index + 1}`}
                    onValueChange={(value) => {
                      setParser((current) =>
                        current
                          ? {
                              ...current,
                              mapping: current.mapping.map((item, itemIndex) =>
                                itemIndex === index
                                  ? (value as PointField)
                                  : item,
                              ),
                            }
                          : current,
                      );
                      invalidateResult();
                    }}
                    options={fieldOptions}
                    value={field}
                  />
                ))}
              </div>
            </fieldset>
            <Button onClick={() => void normalize()} type="button">
              Confirmar e normalizar
            </Button>
          </section>
        ) : null}
        <p
          aria-live="polite"
          className="min-h-5 text-sm font-medium text-content-secondary"
        >
          {notice}
        </p>
      </div>
    </ToolFrameworkShell>
  );
}

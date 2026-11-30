"use client";

import { useRef, useState, type DragEvent } from "react";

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

import { CAD01_LIMITS } from "./constants";
import { loadCad01Parser } from "./load";
import {
  createCad01ReportArtifact,
  createCad01Summary,
  formatCad01Completeness,
} from "./report";
import type { DxfBounds, DxfDiagnostic, DxfInspectionReport } from "./types";

function toolIssue(diagnostic: DxfDiagnostic): ToolIssue {
  return {
    code:
      diagnostic.code.includes("LIMIT") || diagnostic.code === "FILE_TOO_LARGE"
        ? "LIMIT_EXCEEDED"
        : diagnostic.code === "BINARY_UNSUPPORTED"
          ? "UNSUPPORTED"
          : "PROCESSING_FAILED",
    message: diagnostic.message,
    severity: diagnostic.severity === "error" ? "error" : "warning",
  };
}

function formatCoordinate(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 6,
    useGrouping: false,
  }).format(value);
}

function Bounds({ bounds }: { bounds: DxfBounds | undefined }) {
  if (!bounds) return <span>Ausentes ou indisponíveis</span>;
  return (
    <span>
      X {formatCoordinate(bounds.minX)} → {formatCoordinate(bounds.maxX)}; Y{" "}
      {formatCoordinate(bounds.minY)} → {formatCoordinate(bounds.maxY)}
    </span>
  );
}

export function Cad01Tool() {
  const { recordRecent } = useNxtLocalState();
  const [state, setState] = useState<
    "error" | "idle" | "processing" | "success"
  >("idle");
  const [report, setReport] = useState<DxfInspectionReport>();
  const [errors, setErrors] = useState<readonly ToolIssue[]>([]);
  const [notice, setNotice] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  function clear() {
    setState("idle");
    setReport(undefined);
    setErrors([]);
    setNotice("");
    if (fileInput.current) fileInput.current.value = "";
  }

  async function inspectFile(file: File | undefined) {
    if (!file) return;
    setReport(undefined);
    setErrors([]);
    setNotice("");
    if (!/\.dxf$/i.test(file.name)) {
      setErrors([
        {
          code: "UNSUPPORTED",
          message: "Selecione um arquivo com extensão .dxf.",
          severity: "error",
        },
      ]);
      setState("error");
      return;
    }
    if (file.size > CAD01_LIMITS.maxBytes) {
      setErrors([
        {
          code: "LIMIT_EXCEEDED",
          message: "O arquivo excede o limite de 2 MiB.",
          severity: "error",
        },
      ]);
      setState("error");
      return;
    }
    setState("processing");
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => resolve()),
      );
      const parser = await loadCad01Parser();
      const result = parser.inspect(bytes);
      if (!result.ok) {
        setErrors(result.diagnostics.map(toolIssue));
        setState("error");
        return;
      }
      setReport(result.report);
      setState("success");
      recordRecent("inspetor-dxf");
      setNotice(
        `${result.report.counts.entities} entidade(s), ${result.report.counts.layers} layer(s) e ${result.report.counts.blocks} bloco(s) inspecionados localmente.`,
      );
    } catch {
      setErrors([
        {
          code: "PROCESSING_FAILED",
          message: "Não foi possível ler o DXF neste navegador.",
          severity: "error",
        },
      ]);
      setState("error");
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    void inspectFile(event.dataTransfer.files[0]);
  }

  async function copySummary() {
    if (!report) return;
    const copied = await copyText(
      { writeText: (value) => navigator.clipboard.writeText(value) },
      createCad01Summary(report),
    );
    setNotice(
      copied.ok
        ? "Resumo copiado sem nomes, textos ou coordenadas."
        : copied.issues[0].message,
    );
  }

  async function exportReport() {
    if (!report) return;
    const exported = await exportWithAdapter(
      createCad01ReportArtifact(report),
      createBrowserDownloadAdapter(),
    );
    setNotice(
      exported.ok
        ? "Relatório técnico derivado exportado sem nomes, textos ou coordenadas."
        : exported.message,
    );
  }

  async function shareConfiguration() {
    const url = `${window.location.origin}${window.location.pathname}`;
    const shared = await shareOrCopy(createBrowserShareAdapter(), {
      text: "Inspetor DXF do NEXACT Tools — sem arquivo ou dados do desenho",
      title: "Inspetor DXF",
      url,
    });
    setNotice(
      shared.ok
        ? "Link da ferramenta compartilhado sem dados do desenho."
        : shared.issues[0].message,
    );
  }

  const warnings =
    report?.diagnostics
      .filter((diagnostic) => diagnostic.severity !== "error")
      .map(toolIssue) ?? [];

  return (
    <ToolFrameworkShell
      actions={
        <ToolActionBar
          disabled={state === "processing"}
          onClear={clear}
          onCopy={report ? copySummary : undefined}
          onExport={report ? exportReport : undefined}
          onReset={clear}
          onShare={shareConfiguration}
        />
      }
      errors={errors}
      help={
        <div className="space-y-6">
          <section aria-labelledby="cad01-about">
            <h2 className="font-bold text-content-primary" id="cad01-about">
              O que é DXF
            </h2>
            <p className="mt-3">
              DXF é um formato de intercâmbio de dados CAD. Este inspetor lê
              somente DXF ASCII e produz um diagnóstico; ele não abre uma
              viewport, edita, repara ou converte o desenho. DWG e DXF Binary
              não são suportados.
            </p>
          </section>
          <section aria-labelledby="cad01-subset">
            <h2 className="font-bold text-content-primary" id="cad01-subset">
              Subset interpretado
            </h2>
            <p className="mt-3">
              LINE, POINT, CIRCLE, ARC e LWPOLYLINE contribuem para extents.
              INSERT, POLYLINE, TEXT, MTEXT, HATCH, DIMENSION, ELLIPSE, SPLINE,
              SOLID, 3DFACE, ATTRIB e ATTDEF são reconhecidas parcialmente para
              contagem e propriedades comuns. Outros tipos aparecem como
              desconhecidos, nunca como ausentes.
            </p>
          </section>
          <section aria-labelledby="cad01-limits">
            <h2 className="font-bold text-content-primary" id="cad01-limits">
              Limites e segurança
            </h2>
            <p className="mt-3">
              Limites: 2 MiB, 100.000 grupos, 25.000 entidades, 1.000 layers,
              1.000 blocos, 4.096 caracteres por linha/valor, 750 ms e
              estimativa de 64 MiB. O conteúdo é tratado como texto não
              confiável e nunca é executado como HTML ou script.
            </p>
          </section>
          <section aria-labelledby="cad01-privacy">
            <h2 className="font-bold text-content-primary" id="cad01-privacy">
              Privacidade local
            </h2>
            <p className="mt-3">
              Arquivo, nome, layers, blocos, textos, coordenadas e atributos não
              são enviados, persistidos, colocados na URL ou registrados em
              analytics. Copiar e exportar usam um resumo derivado sem nomes nem
              coordenadas.
            </p>
          </section>
          <section aria-labelledby="cad01-faq">
            <h2 className="font-bold text-content-primary" id="cad01-faq">
              DXF não é DWG
            </h2>
            <p className="mt-3">
              DWG é outro formato e não deve ser renomeado para `.dxf`. A
              inspeção não afirma compatibilidade universal com AutoCAD, Civil
              3D ou qualquer exportador. Uma futura integração poderá encaminhar
              o relatório ao NexactCAD, sem acoplamento neste marco.
            </p>
          </section>
        </div>
      }
      result={
        report ? (
          <div className="space-y-6">
            <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                [
                  "Versão",
                  report.version.label ?? report.version.code ?? "Ausente",
                ],
                ["Unidades", report.units.label ?? "Ausentes/desconhecidas"],
                ["Entidades", report.counts.entities],
                ["Tipos desconhecidos", report.counts.unknownEntities],
                ["Layers", report.counts.layers],
                ["Blocos", report.counts.blocks],
                ["Grupos DXF", report.counts.groups],
                ["Formato", report.format],
              ].map(([label, value]) => (
                <div className="rounded-lg bg-slate-50 p-4" key={label}>
                  <dt className="text-sm text-content-muted">{label}</dt>
                  <dd className="mt-1 font-bold text-content-primary">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            <section aria-labelledby="cad01-extents">
              <h3 className="font-bold text-content-primary" id="cad01-extents">
                Extents e limites
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div>
                  <dt className="font-semibold">Declarados</dt>
                  <dd>
                    <Bounds bounds={report.extents.declared} />
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold">
                    Calculados (
                    {formatCad01Completeness(
                      report.extents.calculatedCompleteness,
                    )}
                    )
                  </dt>
                  <dd>
                    <Bounds bounds={report.extents.calculated} />
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold">Limites declarados</dt>
                  <dd>
                    <Bounds bounds={report.extents.limits} />
                  </dd>
                </div>
              </dl>
            </section>

            <section aria-labelledby="cad01-entities">
              <h3
                className="font-bold text-content-primary"
                id="cad01-entities"
              >
                Entidades
              </h3>
              <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full min-w-[30rem] text-left text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-3 py-2" scope="col">
                        Tipo
                      </th>
                      <th className="px-3 py-2" scope="col">
                        Quantidade
                      </th>
                      <th className="px-3 py-2" scope="col">
                        Suporte
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.entityTypes.map((entity) => (
                      <tr
                        className="border-t border-slate-200"
                        key={entity.type}
                      >
                        <td className="px-3 py-2 font-mono">{entity.type}</td>
                        <td className="px-3 py-2">{entity.count}</td>
                        <td className="px-3 py-2">
                          {entity.support === "interpreted"
                            ? "Interpretada"
                            : entity.support === "partial"
                              ? "Parcial/contagem"
                              : "Desconhecida"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section aria-labelledby="cad01-layers">
              <h3 className="font-bold text-content-primary" id="cad01-layers">
                Layers
              </h3>
              <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full min-w-[42rem] text-left text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      {["Nome", "Entidades", "ACI", "Linetype", "Estado"].map(
                        (label) => (
                          <th className="px-3 py-2" key={label} scope="col">
                            {label}
                          </th>
                        ),
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {report.layers.map((layer) => (
                      <tr
                        className="border-t border-slate-200"
                        key={layer.name}
                      >
                        <td className="px-3 py-2 font-mono">{layer.name}</td>
                        <td className="px-3 py-2">{layer.entityCount}</td>
                        <td className="px-3 py-2">{layer.aci ?? "—"}</td>
                        <td className="px-3 py-2">{layer.linetype ?? "—"}</td>
                        <td className="px-3 py-2">
                          {[
                            layer.off ? "desligado" : "ligado",
                            layer.frozen ? "congelado" : null,
                            layer.locked ? "bloqueado" : null,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section aria-labelledby="cad01-blocks">
              <h3 className="font-bold text-content-primary" id="cad01-blocks">
                Blocos
              </h3>
              {report.blocks.length ? (
                <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                  {report.blocks.map((block) => (
                    <li className="rounded-lg bg-slate-50 p-4" key={block.name}>
                      <strong className="font-mono">{block.name}</strong>
                      <span className="mt-1 block text-sm">
                        {block.definitionEntities} entidade(s) na definição;{" "}
                        {block.insertions} inserção(ões).
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-content-secondary">
                  Nenhuma definição de bloco encontrada.
                </p>
              )}
            </section>

            <section aria-labelledby="cad01-diagnostics">
              <h3
                className="font-bold text-content-primary"
                id="cad01-diagnostics"
              >
                Diagnósticos
              </h3>
              {report.diagnostics.length ? (
                <ul className="mt-3 space-y-2 text-sm">
                  {report.diagnostics.map((diagnostic, index) => (
                    <li
                      className="rounded-lg border border-slate-200 p-3"
                      key={`${diagnostic.code}-${index}`}
                    >
                      <strong>
                        {diagnostic.severity.toUpperCase()} · {diagnostic.code}
                      </strong>
                      <span className="mt-1 block">{diagnostic.message}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-content-secondary">
                  Nenhum diagnóstico adicional.
                </p>
              )}
            </section>

            <aside
              className="rounded-lg border border-cyan-200 bg-cyan-50 p-4"
              aria-label="Integração futura com NexactCAD"
            >
              <strong className="text-content-primary">
                Integração futura com NexactCAD
              </strong>
              <p className="mt-1 text-sm text-content-secondary">
                A arquitetura permite reutilizar este relatório para abrir ou
                corrigir o arquivo no NexactCAD. Nenhuma integração desktop foi
                ativada neste marco.
              </p>
            </aside>
          </div>
        ) : undefined
      }
      state={state}
      title="Inspecionar DXF"
      warnings={warnings}
    >
      <div className="space-y-5">
        <div
          className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center focus-within:border-brand-600"
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
        >
          <label
            className="block font-semibold text-content-primary"
            htmlFor="cad01-file"
          >
            Selecione ou arraste um DXF ASCII
          </label>
          <p className="mt-2 text-sm text-content-secondary">
            Máximo de 2 MiB. O arquivo permanece neste navegador.
          </p>
          <input
            ref={fileInput}
            accept=".dxf,application/dxf,image/vnd.dxf"
            className="mx-auto mt-4 block min-h-11 max-w-full rounded-md border border-slate-300 bg-white p-2 text-sm"
            id="cad01-file"
            onChange={(event) => void inspectFile(event.target.files?.[0])}
            type="file"
          />
        </div>
        <p
          aria-live="polite"
          className="min-h-5 text-sm font-medium text-content-secondary"
        >
          {notice}
        </p>
        <p className="text-xs text-content-muted">
          Nenhum nome, caminho, conteúdo técnico ou resultado é enviado para
          analytics, URL ou backend.
        </p>
        <Button disabled type="button" variant="outline">
          Abrir no NexactCAD — integração futura
        </Button>
      </div>
    </ToolFrameworkShell>
  );
}

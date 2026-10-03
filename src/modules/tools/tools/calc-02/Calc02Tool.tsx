"use client";

import {
  startTransition,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Button } from "@/components/ui/Button";
import { ToolActionBar } from "@/modules/tools/framework/ui/ToolActionBar";
import { ToolFrameworkShell } from "@/modules/tools/framework/ui/ToolFrameworkShell";

import type { AngleMode } from "../calc-01/types";
import { AnalysisPanel } from "./AnalysisPanel";
import { CalculusPanel } from "./CalculusPanel";
import { GraphPlot } from "./GraphPlot";
import { loadCalc02Engine } from "./load";
import {
  clearCalc02State,
  DEFAULT_CALC_02_FUNCTIONS,
  loadCalc02State,
  saveCalc02State,
} from "./persistence";
import type {
  Calc02Engine,
  CompiledGraphFunction,
  GraphAnalysisPoint,
  GraphFunctionInput,
  GraphIntegralRegion,
  GraphPoint,
  GraphSeries,
  GraphTableRow,
  GraphViewport,
  GraphTangentOverlay,
} from "./types";
import { CALC_02_MAX_EXPRESSION_LENGTH } from "./types";
import {
  DEFAULT_GRAPH_VIEWPORT,
  fitViewportY,
  panViewport,
  zoomViewport,
} from "./viewport";

const SERIES_STYLES = [
  { color: "#0369a1", label: "F1" },
  { color: "#be123c", label: "F2" },
  { color: "#15803d", label: "F3" },
  { color: "#7e22ce", label: "F4" },
  { color: "#c2410c", label: "F5" },
  { color: "#334155", label: "F6" },
] as const;

type FunctionRuntime = {
  compiled: CompiledGraphFunction | null;
  error: string;
  id: string;
  sample: GraphSeries | null;
};

const inputClass =
  "min-h-11 w-full rounded-md border border-slate-300 bg-white px-3.5 text-content-primary shadow-xs outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

function parseFiniteInput(value: string) {
  if (!value.trim()) return null;
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 8,
    useGrouping: false,
  }).format(value);
}

function tableToText(
  rows: readonly GraphTableRow[],
  runtimes: readonly FunctionRuntime[],
) {
  const header = ["x", ...runtimes.map((runtime) => runtime.id.toUpperCase())];
  return [
    header.join("\t"),
    ...rows.map((row) =>
      [formatNumber(row.x), ...row.cells.map((cell) => cell.display)].join(
        "\t",
      ),
    ),
  ].join("\n");
}

export function Calc02Tool() {
  const [functions, setFunctions] = useState<readonly GraphFunctionInput[]>(
    DEFAULT_CALC_02_FUNCTIONS,
  );
  const [angleMode, setAngleMode] = useState<AngleMode>("rad");
  const [viewport, setViewport] = useState<GraphViewport>(
    DEFAULT_GRAPH_VIEWPORT,
  );
  const [cursorX, setCursorX] = useState(0);
  const [engine, setEngine] = useState<Calc02Engine | null>(null);
  const [runtimes, setRuntimes] = useState<readonly FunctionRuntime[]>([]);
  const [processing, setProcessing] = useState(true);
  const [notice, setNotice] = useState("");
  const [tableStart, setTableStart] = useState("-5");
  const [tableStep, setTableStep] = useState("1");
  const [tableCount, setTableCount] = useState("11");
  const [analysisDisplay, setAnalysisDisplay] = useState<{
    key: string;
    markers: readonly GraphAnalysisPoint[];
    selectedMarkerId: string;
  }>({ key: "", markers: [], selectedMarkerId: "" });
  const [calculusDisplay, setCalculusDisplay] = useState<{
    key: string;
    point: GraphPoint | null;
    regions: readonly GraphIntegralRegion[];
    tangent: GraphTangentOverlay | null;
  }>({ key: "", point: null, regions: [], tangent: null });
  const [persistenceReady, setPersistenceReady] = useState(false);
  const skipNextPersist = useRef(false);
  const deferredFunctions = useDeferredValue(functions);
  const deferredViewport = useDeferredValue(viewport);

  useEffect(() => {
    const stored = loadCalc02State(window.localStorage);
    // Hydration-safe restoration of browser-only preferences.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFunctions(stored.functions);
    setAngleMode(stored.angleMode);
    setViewport(stored.viewport);
    setPersistenceReady(true);
  }, []);

  useEffect(() => {
    if (!persistenceReady) return;
    if (skipNextPersist.current) {
      skipNextPersist.current = false;
      return;
    }
    saveCalc02State(window.localStorage, {
      angleMode,
      functions,
      version: 1,
      viewport,
    });
  }, [angleMode, functions, persistenceReady, viewport]);

  useEffect(() => {
    let cancelled = false;
    // The visible processing state intentionally follows the deferred workload.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProcessing(true);
    void loadCalc02Engine().then((loadedEngine) => {
      if (cancelled) return;
      const nextRuntimes = deferredFunctions
        .filter((item) => item.active && item.expression.trim())
        .map((item) => {
          const index = Number(item.id.slice(1)) - 1;
          const style = SERIES_STYLES[index];
          const compiled = loadedEngine.compile(item.expression);
          if (!compiled.ok) {
            return {
              compiled: null,
              error: compiled.error.message,
              id: item.id,
              sample: null,
            } satisfies FunctionRuntime;
          }
          const sample = loadedEngine.sample(
            compiled.compiled,
            deferredViewport,
            angleMode,
          );
          return {
            compiled: compiled.compiled,
            error: "",
            id: item.id,
            sample: {
              ...sample,
              color: style.color,
              id: item.id,
              label: style.label,
            },
          } satisfies FunctionRuntime;
        });
      startTransition(() => {
        setEngine(loadedEngine);
        setRuntimes(nextRuntimes);
        setProcessing(false);
      });
    });
    return () => {
      cancelled = true;
    };
  }, [angleMode, deferredFunctions, deferredViewport]);

  const series = useMemo(
    () =>
      runtimes.flatMap((runtime) => (runtime.sample ? [runtime.sample] : [])),
    [runtimes],
  );
  const analysisFunctions = useMemo(
    () =>
      runtimes.flatMap((runtime) =>
        runtime.compiled
          ? [
              {
                compiled: runtime.compiled,
                id: runtime.id,
                label: runtime.id.toUpperCase(),
              },
            ]
          : [],
      ),
    [runtimes],
  );
  const analysisKey = useMemo(
    () =>
      JSON.stringify({
        angleMode,
        functions: deferredFunctions,
        viewport: deferredViewport,
      }),
    [angleMode, deferredFunctions, deferredViewport],
  );

  const analysisMarkers =
    analysisDisplay.key === analysisKey ? analysisDisplay.markers : [];
  const selectedMarkerId =
    analysisDisplay.key === analysisKey ? analysisDisplay.selectedMarkerId : "";
  const activeCalculusDisplay =
    calculusDisplay.key === analysisKey
      ? calculusDisplay
      : { key: analysisKey, point: null, regions: [], tangent: null };
  const cursorValues = useMemo(() => {
    if (!engine) return [];
    return runtimes.map((runtime) => {
      if (!runtime.compiled)
        return { display: "expressão inválida", id: runtime.id };
      const result = engine.evaluate(runtime.compiled, cursorX, angleMode);
      return {
        display: result.ok ? formatNumber(result.value) : "fora do domínio",
        id: runtime.id,
      };
    });
  }, [angleMode, cursorX, engine, runtimes]);

  const tableConfiguration = useMemo(() => {
    const start = parseFiniteInput(tableStart);
    const step = parseFiniteInput(tableStep);
    const count = Number(tableCount);
    return {
      count,
      error:
        start === null
          ? "Informe um x inicial finito."
          : step === null || step === 0
            ? "O passo deve ser finito e diferente de zero."
            : !Number.isInteger(count) || count < 1 || count > 100
              ? "A quantidade deve ser um inteiro entre 1 e 100."
              : "",
      start,
      step,
    };
  }, [tableCount, tableStart, tableStep]);

  const tableRows = useMemo(() => {
    if (
      !engine ||
      tableConfiguration.error ||
      tableConfiguration.start === null ||
      tableConfiguration.step === null
    ) {
      return [];
    }
    return engine.table(
      runtimes.map((runtime) => runtime.compiled),
      {
        angleMode,
        count: tableConfiguration.count,
        start: tableConfiguration.start,
        step: tableConfiguration.step,
      },
    );
  }, [angleMode, engine, runtimes, tableConfiguration]);

  function updateFunction(
    id: string,
    update: Partial<Pick<GraphFunctionInput, "active" | "expression">>,
  ) {
    setFunctions((current) =>
      current.map((item) => (item.id === id ? { ...item, ...update } : item)),
    );
  }

  function resetAll() {
    setFunctions(DEFAULT_CALC_02_FUNCTIONS.map((item) => ({ ...item })));
    setAngleMode("rad");
    setViewport(DEFAULT_GRAPH_VIEWPORT);
    setCursorX(0);
    setTableStart("-5");
    setTableStep("1");
    setTableCount("11");
    setNotice("Configuração padrão restaurada.");
  }

  function clearFunctions() {
    setFunctions((current) =>
      current.map((item) => ({ ...item, expression: "" })),
    );
    setNotice("Expressões limpas.");
  }

  async function copyTable() {
    if (tableRows.length === 0) return;
    try {
      await navigator.clipboard.writeText(tableToText(tableRows, runtimes));
      setNotice("Tabela copiada em formato tabulado.");
    } catch {
      setNotice("Não foi possível copiar a tabela neste navegador.");
    }
  }

  function clearLocalData() {
    const cleared = clearCalc02State(window.localStorage);
    skipNextPersist.current = true;
    resetAll();
    setNotice(
      cleared
        ? "Dados locais removidos."
        : "A calculadora foi reiniciada; o armazenamento estava indisponível.",
    );
  }

  const graphSummary = `Janela atual: x de ${formatNumber(viewport.xMin)} a ${formatNumber(viewport.xMax)}; y de ${formatNumber(viewport.yMin)} a ${formatNumber(viewport.yMax)}.`;

  return (
    <ToolFrameworkShell
      actions={
        <ToolActionBar
          disabled={processing}
          onClear={clearFunctions}
          onCopy={tableRows.length > 0 ? copyTable : undefined}
          onReset={resetAll}
          showExport={false}
        />
      }
      help={
        <div className="space-y-6">
          <section aria-labelledby="calc02-method">
            <h2 className="font-bold text-content-primary" id="calc02-method">
              Método e segurança
            </h2>
            <p className="mt-2">
              Cada expressão é tokenizada e convertida em AST pelo mesmo núcleo
              auditável da CALC-01. A variável x é vinculada como número finito;
              a expressão nunca é executada como JavaScript. O sampler separa
              segmentos em domínio inválido, resultados não finitos e saltos
              compatíveis com assíntotas.
            </p>
            <p className="mt-2">
              Derivadas usam diferenças centrais adaptativas, validação das
              inclinações laterais e fallback unilateral explícito. Integrais
              usam Simpson adaptativo com tolerâncias absoluta e relativa de
              1e-8, pré-varredura de domínio e limites de tempo, avaliações e
              subdivisões.
            </p>
          </section>
          <section aria-labelledby="calc02-limits">
            <h2 className="font-bold text-content-primary" id="calc02-limits">
              Limites desta fundação
            </h2>
            <p className="mt-2">
              Até seis funções, 256 caracteres por função, 1.200 amostras por
              curva e 100 linhas de tabela. Zeros, interseções, extremos,
              derivadas e integrais são aproximações numéricas limitadas ao
              ponto ou intervalo escolhido e exigem ação explícita. Não oferece
              CAS, cálculo simbólico, gráficos polares, paramétricos ou 3D.
            </p>
          </section>
          <section aria-labelledby="calc02-privacy">
            <h2 className="font-bold text-content-primary" id="calc02-privacy">
              Privacidade
            </h2>
            <p className="mt-2">
              Expressões, modo angular e viewport permanecem somente neste
              navegador, em schema local limitado. Nenhuma expressão, tabela ou
              coordenada é enviada a backend ou analytics.
            </p>
          </section>
        </div>
      }
      result={
        <div className="space-y-7">
          <section aria-labelledby="calc02-graph-title">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3
                  className="font-bold text-content-primary"
                  id="calc02-graph-title"
                >
                  Plano cartesiano
                </h3>
                <p className="mt-1 text-sm text-content-secondary">
                  {graphSummary}
                </p>
              </div>
              <div
                aria-label="Controles do gráfico"
                className="flex flex-wrap gap-2"
                role="group"
              >
                <Button
                  onClick={() =>
                    setViewport((current) => zoomViewport(current, 0.8))
                  }
                  size="sm"
                  variant="outline"
                >
                  Zoom +
                </Button>
                <Button
                  onClick={() =>
                    setViewport((current) => zoomViewport(current, 1.25))
                  }
                  size="sm"
                  variant="outline"
                >
                  Zoom −
                </Button>
                <Button
                  onClick={() => setViewport(DEFAULT_GRAPH_VIEWPORT)}
                  size="sm"
                  variant="outline"
                >
                  Resetar janela
                </Button>
                <Button
                  disabled={series.length === 0}
                  onClick={() =>
                    setViewport((current) =>
                      fitViewportY(
                        current,
                        series.flatMap((item) => item.segments),
                      ),
                    )
                  }
                  size="sm"
                  variant="outline"
                >
                  Ajustar Y
                </Button>
              </div>
            </div>
            <div className="mt-4">
              <GraphPlot
                calculusPoint={activeCalculusDisplay.point}
                cursorX={cursorX}
                integralRegions={activeCalculusDisplay.regions}
                markers={analysisMarkers}
                onCursorXChange={setCursorX}
                onPan={(deltaX, deltaY) =>
                  setViewport((current) => panViewport(current, deltaX, deltaY))
                }
                onZoom={(factor, anchor) =>
                  setViewport((current) =>
                    zoomViewport(current, factor, anchor),
                  )
                }
                series={series}
                selectedMarkerId={selectedMarkerId}
                tangent={activeCalculusDisplay.tangent}
                viewport={viewport}
              />
            </div>
            <div
              aria-label="Mover plano cartesiano"
              className="mt-3 flex flex-wrap gap-2"
              role="group"
            >
              <Button
                onClick={() =>
                  setViewport((current) =>
                    panViewport(
                      current,
                      -(current.xMax - current.xMin) * 0.1,
                      0,
                    ),
                  )
                }
                size="sm"
                variant="ghost"
              >
                ← Esquerda
              </Button>
              <Button
                onClick={() =>
                  setViewport((current) =>
                    panViewport(
                      current,
                      (current.xMax - current.xMin) * 0.1,
                      0,
                    ),
                  )
                }
                size="sm"
                variant="ghost"
              >
                Direita →
              </Button>
              <Button
                onClick={() =>
                  setViewport((current) =>
                    panViewport(
                      current,
                      0,
                      (current.yMax - current.yMin) * 0.1,
                    ),
                  )
                }
                size="sm"
                variant="ghost"
              >
                ↑ Cima
              </Button>
              <Button
                onClick={() =>
                  setViewport((current) =>
                    panViewport(
                      current,
                      0,
                      -(current.yMax - current.yMin) * 0.1,
                    ),
                  )
                }
                size="sm"
                variant="ghost"
              >
                ↓ Baixo
              </Button>
            </div>
          </section>

          <section
            aria-labelledby="calc02-cursor-title"
            className="rounded-lg border border-slate-200 p-4"
          >
            <h3
              className="font-bold text-content-primary"
              id="calc02-cursor-title"
            >
              Inspeção por coordenada
            </h3>
            <label
              className="mt-3 block max-w-xs text-sm font-semibold text-content-primary"
              htmlFor="calc02-cursor-x"
            >
              Coordenada x
              <input
                className={`${inputClass} mt-2`}
                id="calc02-cursor-x"
                onChange={(event) => {
                  const parsed = parseFiniteInput(event.target.value);
                  if (parsed !== null) setCursorX(parsed);
                }}
                step="any"
                type="number"
                value={String(cursorX)}
              />
            </label>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              {cursorValues.map((item) => (
                <div className="rounded-md bg-slate-50 p-3" key={item.id}>
                  <dt className="text-sm font-semibold text-content-secondary">
                    {item.id.toUpperCase()}({formatNumber(cursorX)})
                  </dt>
                  <dd className="mt-1 font-bold text-content-primary">
                    {item.display}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {engine ? (
            <div className="space-y-5">
              <AnalysisPanel
                angleMode={angleMode}
                engine={engine}
                functions={analysisFunctions}
                key={`analysis-${analysisKey}`}
                onMarkersChange={(markers) =>
                  setAnalysisDisplay((current) => ({
                    key: analysisKey,
                    markers,
                    selectedMarkerId:
                      current.key === analysisKey &&
                      markers.some(
                        (marker) => marker.id === current.selectedMarkerId,
                      )
                        ? current.selectedMarkerId
                        : "",
                  }))
                }
                onPointSelect={(point) => setCursorX(point.x)}
                onSelectedMarkerChange={(id) =>
                  setAnalysisDisplay((current) => ({
                    key: analysisKey,
                    markers: current.key === analysisKey ? current.markers : [],
                    selectedMarkerId: id,
                  }))
                }
                selectedMarkerId={selectedMarkerId}
                viewport={viewport}
              />
              <CalculusPanel
                angleMode={angleMode}
                engine={engine}
                functions={analysisFunctions}
                key={`calculus-${analysisKey}`}
                onDisplayChange={(display) =>
                  setCalculusDisplay({ key: analysisKey, ...display })
                }
                onPointSelect={setCursorX}
              />
            </div>
          ) : null}

          <section aria-labelledby="calc02-table-title">
            <h3
              className="font-bold text-content-primary"
              id="calc02-table-title"
            >
              Tabela de valores
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <label
                className="text-sm font-semibold text-content-primary"
                htmlFor="calc02-table-start"
              >
                x inicial
                <input
                  className={`${inputClass} mt-2`}
                  id="calc02-table-start"
                  onChange={(event) => setTableStart(event.target.value)}
                  step="any"
                  type="number"
                  value={tableStart}
                />
              </label>
              <label
                className="text-sm font-semibold text-content-primary"
                htmlFor="calc02-table-step"
              >
                Passo
                <input
                  className={`${inputClass} mt-2`}
                  id="calc02-table-step"
                  onChange={(event) => setTableStep(event.target.value)}
                  step="any"
                  type="number"
                  value={tableStep}
                />
              </label>
              <label
                className="text-sm font-semibold text-content-primary"
                htmlFor="calc02-table-count"
              >
                Linhas
                <input
                  className={`${inputClass} mt-2`}
                  id="calc02-table-count"
                  max={100}
                  min={1}
                  onChange={(event) => setTableCount(event.target.value)}
                  step={1}
                  type="number"
                  value={tableCount}
                />
              </label>
            </div>
            {tableConfiguration.error ? (
              <p
                className="mt-3 text-sm font-semibold text-danger-700"
                role="alert"
              >
                {tableConfiguration.error}
              </p>
            ) : null}
            {tableRows.length > 0 ? (
              <div
                aria-label="Tabela de valores rolável"
                className="mt-4 max-h-96 overflow-auto rounded-lg border border-slate-200"
                role="region"
                tabIndex={0}
              >
                <table className="min-w-full border-collapse text-sm">
                  <caption className="sr-only">
                    Valores das funções ativas para a sequência de x
                    configurada.
                  </caption>
                  <thead className="sticky top-0 bg-slate-100 text-left">
                    <tr>
                      <th className="px-3 py-2" scope="col">
                        x
                      </th>
                      {runtimes.map((runtime) => (
                        <th className="px-3 py-2" key={runtime.id} scope="col">
                          {runtime.id.toUpperCase()}(x)
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tableRows.map((row, index) => (
                      <tr
                        className="border-t border-slate-200"
                        key={`${row.x}-${index}`}
                      >
                        <th className="px-3 py-2 font-medium" scope="row">
                          {formatNumber(row.x)}
                        </th>
                        {row.cells.map((cell, cellIndex) => (
                          <td
                            className="px-3 py-2"
                            key={`${index}-${cellIndex}`}
                          >
                            {cell.display}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </section>
        </div>
      }
      state={processing ? "processing" : "success"}
      title="Defina funções explícitas y = f(x)"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-content-primary">
              Modo angular
            </p>
            <div
              aria-label="Modo angular"
              className="mt-2 flex gap-2"
              role="group"
            >
              {(["deg", "rad", "grad"] as const).map((mode) => (
                <Button
                  aria-pressed={angleMode === mode}
                  key={mode}
                  onClick={() => setAngleMode(mode)}
                  size="sm"
                  variant={angleMode === mode ? "secondary" : "outline"}
                >
                  {mode.toUpperCase()}
                </Button>
              ))}
            </div>
            <p className="mt-2 text-xs text-content-muted">
              Afeta sin, cos, tan e funções trigonométricas inversas.
            </p>
          </div>
          <Button onClick={clearLocalData} size="sm" variant="ghost">
            Limpar dados locais
          </Button>
        </div>

        <ol className="space-y-3">
          {functions.map((item, index) => {
            const runtime = runtimes.find(
              (candidate) => candidate.id === item.id,
            );
            const style = SERIES_STYLES[index];
            const errorId = `${item.id}-error`;
            return (
              <li
                className="rounded-lg border border-slate-200 p-4"
                key={item.id}
              >
                <div className="grid items-start gap-3 sm:grid-cols-[auto_1fr]">
                  <label className="flex min-h-11 items-center gap-2 text-sm font-bold text-content-primary">
                    <input
                      checked={item.active}
                      onChange={(event) =>
                        updateFunction(item.id, {
                          active: event.target.checked,
                        })
                      }
                      type="checkbox"
                    />
                    <span
                      aria-hidden="true"
                      className="inline-block size-3 rounded-full"
                      style={{ backgroundColor: style.color }}
                    />
                    {style.label}
                  </label>
                  <div>
                    <label
                      className="sr-only"
                      htmlFor={`${item.id}-expression`}
                    >
                      Expressão da função {style.label}
                    </label>
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="font-mono text-sm text-content-muted"
                      >
                        y =
                      </span>
                      <input
                        aria-describedby={runtime?.error ? errorId : undefined}
                        className={inputClass}
                        id={`${item.id}-expression`}
                        maxLength={CALC_02_MAX_EXPRESSION_LENGTH}
                        onChange={(event) =>
                          updateFunction(item.id, {
                            expression: event.target.value,
                          })
                        }
                        placeholder={
                          index === 0 ? "Ex.: x^2 ou 2x + 1" : "Ex.: sin(x)"
                        }
                        spellCheck={false}
                        type="text"
                        value={item.expression}
                      />
                    </div>
                    {runtime?.error ? (
                      <p
                        className="mt-2 text-sm font-semibold text-danger-700"
                        id={errorId}
                      >
                        {runtime.error}
                      </p>
                    ) : null}
                    {runtime?.sample ? (
                      <p className="mt-2 text-xs text-content-muted">
                        Domínio{" "}
                        {runtime.sample.domain === "complete"
                          ? "completo na janela"
                          : runtime.sample.domain === "partial"
                            ? "parcial/descontínuo na janela"
                            : "sem pontos válidos na janela"}
                        ; {runtime.sample.evaluationCount} avaliações limitadas.
                      </p>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        <p
          aria-live="polite"
          className="min-h-5 text-sm font-medium text-content-secondary"
        >
          {processing ? "Atualizando curvas…" : notice}
        </p>
      </div>
    </ToolFrameworkShell>
  );
}

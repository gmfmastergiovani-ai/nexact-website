"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";

import type { AngleMode } from "../calc-01/types";
import type {
  Calc02Engine,
  CompiledGraphFunction,
  GraphAnalysisOperation,
  GraphAnalysisPoint,
  GraphAnalysisResult,
  GraphViewport,
} from "./types";

type AnalysisFunction = {
  compiled: CompiledGraphFunction;
  id: string;
  label: string;
};

type AnalysisPanelProps = {
  angleMode: AngleMode;
  engine: Calc02Engine;
  functions: readonly AnalysisFunction[];
  onMarkersChange: (markers: readonly GraphAnalysisPoint[]) => void;
  onPointSelect: (point: GraphAnalysisPoint) => void;
  onSelectedMarkerChange: (id: string) => void;
  selectedMarkerId: string;
  viewport: GraphViewport;
};

const OPERATIONS: readonly {
  label: string;
  value: GraphAnalysisOperation;
}[] = [
  { label: "Zero", value: "zero" },
  { label: "Interseção", value: "intersection" },
  { label: "Mínimo", value: "minimum" },
  { label: "Máximo", value: "maximum" },
];

const OPERATION_LABELS: Record<GraphAnalysisOperation, string> = {
  intersection: "Interseção",
  maximum: "Máximo local",
  minimum: "Mínimo local",
  zero: "Zero",
};

const inputClass =
  "min-h-11 w-full rounded-md border border-slate-300 bg-white px-3.5 text-content-primary shadow-xs outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

function parseFinite(value: string) {
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 8,
    useGrouping: false,
  }).format(value);
}

export function AnalysisPanel({
  angleMode,
  engine,
  functions,
  onMarkersChange,
  onPointSelect,
  onSelectedMarkerChange,
  selectedMarkerId,
  viewport,
}: AnalysisPanelProps) {
  const [operation, setOperation] = useState<GraphAnalysisOperation>("zero");
  const [firstId, setFirstId] = useState(functions[0]?.id ?? "");
  const [secondId, setSecondId] = useState(functions[1]?.id ?? "");
  const [xMin, setXMin] = useState(String(viewport.xMin));
  const [xMax, setXMax] = useState(String(viewport.xMax));
  const [result, setResult] = useState<GraphAnalysisResult | null>(null);
  const [error, setError] = useState("");

  const first =
    functions.find((item) => item.id === firstId) ?? functions[0] ?? null;
  const second =
    functions.find((item) => item.id === secondId) ?? functions[1] ?? null;

  function chooseOperation(next: GraphAnalysisOperation) {
    setOperation(next);
    setResult(null);
    setError("");
    onMarkersChange([]);
    onSelectedMarkerChange("");
  }

  function useViewportInterval() {
    setXMin(String(viewport.xMin));
    setXMax(String(viewport.xMax));
    setResult(null);
    setError("");
    onMarkersChange([]);
    onSelectedMarkerChange("");
  }

  function analyze() {
    const minimum = parseFinite(xMin);
    const maximum = parseFinite(xMax);
    if (minimum === null || maximum === null || maximum <= minimum) {
      setError("Informe um intervalo finito com x máximo maior que x mínimo.");
      setResult(null);
      onMarkersChange([]);
      return;
    }
    if (!first) {
      setError("Ative ao menos uma função válida para analisar.");
      return;
    }
    if (operation === "intersection" && (!second || second.id === first.id)) {
      setError("Escolha duas funções válidas diferentes para a interseção.");
      return;
    }

    const interval = { xMax: maximum, xMin: minimum };
    let next: GraphAnalysisResult;
    if (operation === "zero") {
      next = engine.analyzeZeros(first.compiled, first.id, interval, angleMode);
    } else if (operation === "intersection" && second) {
      next = engine.analyzeIntersection(
        first.compiled,
        first.id,
        second.compiled,
        second.id,
        interval,
        angleMode,
      );
    } else {
      const extremumKind = operation === "maximum" ? "maximum" : "minimum";
      next = engine.analyzeExtrema(
        first.compiled,
        first.id,
        interval,
        angleMode,
        extremumKind,
      );
    }
    setResult(next);
    setError("");
    onMarkersChange(next.points);
    const firstPoint = next.points[0];
    if (firstPoint) {
      onSelectedMarkerChange(firstPoint.id);
      onPointSelect(firstPoint);
    } else {
      onSelectedMarkerChange("");
    }
  }

  function selectPoint(point: GraphAnalysisPoint) {
    onSelectedMarkerChange(point.id);
    onPointSelect(point);
  }

  function moveSelection(direction: -1 | 1) {
    if (!result || result.points.length === 0) return;
    const current = result.points.findIndex(
      (point) => point.id === selectedMarkerId,
    );
    const nextIndex =
      (Math.max(current, 0) + direction + result.points.length) %
      result.points.length;
    selectPoint(result.points[nextIndex]);
  }

  return (
    <section
      aria-labelledby="calc02-analysis-title"
      className="rounded-lg border border-slate-200 p-4"
    >
      <h3 className="font-bold text-content-primary" id="calc02-analysis-title">
        Análise numérica
      </h3>
      <p className="mt-1 text-sm text-content-secondary">
        Busca limitada ao intervalo informado. A análise só é executada ao
        selecionar “Analisar” e não altera a janela do gráfico.
      </p>

      <div
        aria-label="Tipo de análise"
        className="mt-4 flex flex-wrap gap-2"
        role="group"
      >
        {OPERATIONS.map((item) => (
          <Button
            aria-pressed={operation === item.value}
            key={item.value}
            onClick={() => chooseOperation(item.value)}
            size="sm"
            variant={operation === item.value ? "secondary" : "outline"}
          >
            {item.label}
          </Button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-content-primary">
          {operation === "intersection" ? "Primeira função" : "Função"}
          <select
            className={`${inputClass} mt-2`}
            onChange={(event) => {
              setFirstId(event.target.value);
              setResult(null);
              onMarkersChange([]);
            }}
            value={first?.id ?? ""}
          >
            {functions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        {operation === "intersection" ? (
          <label className="text-sm font-semibold text-content-primary">
            Segunda função
            <select
              className={`${inputClass} mt-2`}
              onChange={(event) => {
                setSecondId(event.target.value);
                setResult(null);
                onMarkersChange([]);
              }}
              value={second?.id ?? ""}
            >
              {functions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="text-sm font-semibold text-content-primary">
          x mínimo
          <input
            className={`${inputClass} mt-2`}
            onChange={(event) => setXMin(event.target.value)}
            step="any"
            type="number"
            value={xMin}
          />
        </label>
        <label className="text-sm font-semibold text-content-primary">
          x máximo
          <input
            className={`${inputClass} mt-2`}
            onChange={(event) => setXMax(event.target.value)}
            step="any"
            type="number"
            value={xMax}
          />
        </label>
        <Button onClick={useViewportInterval} size="sm" variant="ghost">
          Usar viewport
        </Button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button disabled={functions.length === 0} onClick={analyze}>
          Analisar
        </Button>
        <p aria-live="polite" className="text-sm text-content-secondary">
          {error
            ? error
            : result
              ? `${result.points.length} resultado(s) em [${formatNumber(result.interval.xMin)}, ${formatNumber(result.interval.xMax)}]; ${result.evaluationCount} avaliações.`
              : "Nenhuma análise executada."}
        </p>
      </div>

      {result ? (
        <div className="mt-4">
          {result.points.length === 0 ? (
            <p className="rounded-md bg-slate-50 p-3 text-sm font-medium text-content-secondary">
              Nenhum resultado robusto encontrado no intervalo analisado.
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-content-primary">
                  {OPERATION_LABELS[result.operation]} — selecione um resultado
                  para realçá-lo no gráfico.
                </p>
                <div className="flex gap-2">
                  <Button
                    aria-label="Resultado anterior"
                    onClick={() => moveSelection(-1)}
                    size="sm"
                    variant="ghost"
                  >
                    ← Anterior
                  </Button>
                  <Button
                    aria-label="Próximo resultado"
                    onClick={() => moveSelection(1)}
                    size="sm"
                    variant="ghost"
                  >
                    Próximo →
                  </Button>
                </div>
              </div>
              <ol className="mt-3 grid gap-2 sm:grid-cols-2">
                {result.points.map((point, index) => (
                  <li key={point.id}>
                    <button
                      aria-pressed={selectedMarkerId === point.id}
                      className={`min-h-11 w-full rounded-md border p-3 text-left text-sm transition focus:outline-none focus:ring-2 focus:ring-brand-200 ${
                        selectedMarkerId === point.id
                          ? "border-brand-500 bg-brand-50"
                          : "border-slate-200 bg-white hover:border-brand-300"
                      }`}
                      onClick={() => selectPoint(point)}
                      type="button"
                    >
                      <span className="font-bold">
                        {OPERATION_LABELS[point.kind]} {index + 1}
                      </span>
                      <span className="mt-1 block">
                        x = {formatNumber(point.x)}; y = {formatNumber(point.y)}
                      </span>
                      <span className="mt-1 block text-xs text-content-muted">
                        {point.functionIds
                          .map((id) => id.toUpperCase())
                          .join(" × ")}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
              {result.truncated ? (
                <p className="mt-3 text-sm font-semibold text-warning-700">
                  Lista limitada aos primeiros 64 resultados.
                </p>
              ) : null}
            </>
          )}
        </div>
      ) : null}
    </section>
  );
}

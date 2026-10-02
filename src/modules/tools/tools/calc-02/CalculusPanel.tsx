"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";

import type { AngleMode } from "../calc-01/types";
import type {
  Calc02Engine,
  CompiledGraphFunction,
  GraphDerivativeResult,
  GraphIntegralRegion,
  GraphIntegralResult,
  GraphPoint,
  GraphTangentOverlay,
} from "./types";

type CalculusFunction = {
  compiled: CompiledGraphFunction;
  id: string;
  label: string;
};

type CalculusDisplay = {
  point: GraphPoint | null;
  regions: readonly GraphIntegralRegion[];
  tangent: GraphTangentOverlay | null;
};

type Operation = "area" | "derivative" | "integral" | "tangent";

type Props = {
  angleMode: AngleMode;
  engine: Calc02Engine;
  functions: readonly CalculusFunction[];
  onDisplayChange: (display: CalculusDisplay) => void;
  onPointSelect: (x: number) => void;
};

const OPERATIONS: readonly { label: string; value: Operation }[] = [
  { label: "Derivada", value: "derivative" },
  { label: "Tangente", value: "tangent" },
  { label: "Integral", value: "integral" },
  { label: "Área", value: "area" },
];

const inputClass =
  "min-h-11 w-full rounded-md border border-slate-300 bg-white px-3.5 text-content-primary shadow-xs outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

function parseFinite(value: string) {
  if (!value.trim()) return null;
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 10,
    useGrouping: false,
  }).format(value);
}

export function CalculusPanel({
  angleMode,
  engine,
  functions,
  onDisplayChange,
  onPointSelect,
}: Props) {
  const [operation, setOperation] = useState<Operation>("derivative");
  const [functionId, setFunctionId] = useState(functions[0]?.id ?? "");
  const [point, setPoint] = useState("0");
  const [lower, setLower] = useState("0");
  const [upper, setUpper] = useState("1");
  const [result, setResult] = useState<
    GraphDerivativeResult | GraphIntegralResult | null
  >(null);
  const [notice, setNotice] = useState("");

  const selected =
    functions.find((item) => item.id === functionId) ?? functions[0] ?? null;
  const isPointOperation =
    operation === "derivative" || operation === "tangent";

  function clearDisplay() {
    setResult(null);
    setNotice("");
    onDisplayChange({ point: null, regions: [], tangent: null });
  }

  function execute() {
    if (!selected) {
      setNotice("Ative ao menos uma função válida.");
      return;
    }
    if (isPointOperation) {
      const x = parseFinite(point);
      if (x === null) {
        setNotice("Informe um ponto x₀ finito.");
        return;
      }
      const next = engine.analyzeDerivative(
        selected.compiled,
        selected.id,
        x,
        angleMode,
      );
      setResult(next);
      setNotice(next.ok ? "Derivada numérica concluída." : next.message);
      onDisplayChange({
        point: next.ok ? next.point : null,
        regions: [],
        tangent: next.ok && operation === "tangent" ? next.tangent : null,
      });
      if (next.ok) onPointSelect(next.point.x);
      return;
    }

    const xMin = parseFinite(lower);
    const xMax = parseFinite(upper);
    if (xMin === null || xMax === null || xMin === xMax) {
      setNotice("Informe limites finitos e diferentes.");
      return;
    }
    const next = engine.integrate(
      selected.compiled,
      selected.id,
      { xMax, xMin },
      angleMode,
      operation === "area" ? "geometric" : "signed",
    );
    setResult(next);
    setNotice(next.ok ? "Integração numérica concluída." : next.message);
    onDisplayChange({
      point: null,
      regions: next.ok ? next.regions : [],
      tangent: null,
    });
  }

  const summary = result
    ? result.ok
      ? "slope" in result
        ? `${operation === "tangent" ? "Tangente" : "Derivada"} de ${result.functionId.toUpperCase()} em x₀=${formatNumber(result.point.x)}: f′(x₀)=${formatNumber(result.slope)}${operation === "tangent" ? `; y=${formatNumber(result.slope)}x ${result.tangent.intercept < 0 ? "−" : "+"} ${formatNumber(Math.abs(result.tangent.intercept))}` : ""}. Método ${result.method}, h=${result.h.toExponential(3)}, ${result.evaluationCount} avaliações.${result.warning ? ` ${result.warning}` : ""}`
        : `${result.mode === "geometric" ? "Área geométrica" : "Integral algébrica"} de ${result.functionId.toUpperCase()} em [${formatNumber(result.interval.xMin)}, ${formatNumber(result.interval.xMax)}]: ${formatNumber(result.value)}. Tolerâncias abs/rel ${result.absoluteTolerance.toExponential(1)}/${result.relativeTolerance.toExponential(1)}, ${result.evaluationCount} avaliações.`
      : result.message
    : "Nenhum cálculo local executado.";

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(summary);
      setNotice("Resumo copiado.");
    } catch {
      setNotice("Não foi possível copiar neste navegador.");
    }
  }

  return (
    <section
      aria-labelledby="calc02-calculus-title"
      className="rounded-lg border border-slate-200 p-4"
    >
      <h3 className="font-bold text-content-primary" id="calc02-calculus-title">
        Derivada, tangente e integração
      </h3>
      <p className="mt-1 text-sm text-content-secondary">
        Cálculos numéricos explícitos, limitados e independentes do pan/zoom.
      </p>
      <div
        aria-label="Operação de cálculo local"
        className="mt-4 flex flex-wrap gap-2"
        role="group"
      >
        {OPERATIONS.map((item) => (
          <Button
            aria-pressed={operation === item.value}
            key={item.value}
            onClick={() => {
              setOperation(item.value);
              clearDisplay();
            }}
            size="sm"
            variant={operation === item.value ? "secondary" : "outline"}
          >
            {item.label}
          </Button>
        ))}
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-semibold text-content-primary">
          Função
          <select
            className={`${inputClass} mt-2`}
            onChange={(event) => {
              setFunctionId(event.target.value);
              clearDisplay();
            }}
            value={selected?.id ?? ""}
          >
            {functions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        {isPointOperation ? (
          <label className="text-sm font-semibold text-content-primary">
            Ponto x₀
            <input
              className={`${inputClass} mt-2`}
              onChange={(event) => setPoint(event.target.value)}
              step="any"
              type="number"
              value={point}
            />
          </label>
        ) : (
          <>
            <label className="text-sm font-semibold text-content-primary">
              Limite a
              <input
                className={`${inputClass} mt-2`}
                onChange={(event) => setLower(event.target.value)}
                step="any"
                type="number"
                value={lower}
              />
            </label>
            <label className="text-sm font-semibold text-content-primary">
              Limite b
              <input
                className={`${inputClass} mt-2`}
                onChange={(event) => setUpper(event.target.value)}
                step="any"
                type="number"
                value={upper}
              />
            </label>
          </>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button disabled={functions.length === 0} onClick={execute}>
          Calcular
        </Button>
        {result?.ok ? (
          <Button onClick={copySummary} size="sm" variant="outline">
            Copiar resultado
          </Button>
        ) : null}
        <p aria-live="polite" className="text-sm text-content-secondary">
          {notice}
        </p>
      </div>
      <div
        className={`mt-4 rounded-md p-3 text-sm ${result && !result.ok ? "bg-red-50 text-danger-700" : "bg-slate-50 text-content-primary"}`}
        role={result && !result.ok ? "alert" : "status"}
      >
        {summary}
      </div>
      {!isPointOperation && result?.ok && "regions" in result ? (
        <p className="mt-3 text-xs text-content-secondary">
          Hachura azul “/”: contribuição positiva. Hachura vermelha “\\”:
          contribuição negativa. Na área geométrica, ambas entram em módulo.
        </p>
      ) : null}
    </section>
  );
}

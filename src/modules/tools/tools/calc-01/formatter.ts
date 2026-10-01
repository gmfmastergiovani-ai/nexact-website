import { CalculatorEngineError } from "./errors";
import type { DisplayMode } from "./types";

export const MIN_DISPLAY_PRECISION = 0;
export const MAX_DISPLAY_PRECISION = 12;
export const DEFAULT_DISPLAY_PRECISION = 8;

export function normalizePrecision(precision: number) {
  if (!Number.isInteger(precision)) return DEFAULT_DISPLAY_PRECISION;
  return Math.max(
    MIN_DISPLAY_PRECISION,
    Math.min(MAX_DISPLAY_PRECISION, precision),
  );
}

function localize(value: string) {
  return value.replace(".", ",").replace(/e([+-]?)0+(\d+)/u, "e$1$2");
}

export function formatCalculatorValue(
  value: number,
  mode: DisplayMode,
  requestedPrecision: number,
) {
  if (!Number.isFinite(value)) {
    throw new CalculatorEngineError(
      "NON_FINITE_RESULT",
      "O resultado está fora da faixa numérica finita suportada.",
    );
  }
  const precision = normalizePrecision(requestedPrecision);
  const normalized = Object.is(value, -0) ? 0 : value;
  if (mode === "sci") return localize(normalized.toExponential(precision));
  if (mode === "eng") {
    const exponent =
      normalized === 0
        ? 0
        : Math.floor(Math.log10(Math.abs(normalized)) / 3) * 3;
    const mantissa = normalized / 10 ** exponent;
    return `${localize(mantissa.toFixed(precision))}e${exponent >= 0 ? "+" : ""}${exponent}`;
  }
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: precision,
    minimumFractionDigits: 0,
    useGrouping: false,
  }).format(normalized);
}

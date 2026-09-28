import type { PrecisionDefinition } from "./contracts";

export const defaultPrecision: PrecisionDefinition = {
  default: 2,
  maximum: 8,
  minimum: 0,
  rounding: "half-away-from-zero",
};

export function clampPrecision(
  requested: number | undefined,
  definition: PrecisionDefinition = defaultPrecision,
) {
  if (requested === undefined || !Number.isInteger(requested)) {
    return definition.default;
  }
  return Math.min(definition.maximum, Math.max(definition.minimum, requested));
}

export function roundForPresentation(value: number, precision: number) {
  const factor = 10 ** precision;
  const magnitude =
    Math.round((Math.abs(value) + Number.EPSILON) * factor) / factor;
  return Object.is(value, -0) || value < 0 ? -magnitude : magnitude;
}

export function formatNumber(
  value: number,
  options: {
    locale?: "pt-BR";
    precision?: number;
    precisionDefinition?: PrecisionDefinition;
    unit?: string;
  } = {},
) {
  const precision = clampPrecision(
    options.precision,
    options.precisionDefinition,
  );
  const rounded = roundForPresentation(value, precision);
  const formatted = new Intl.NumberFormat(options.locale ?? "pt-BR", {
    maximumFractionDigits: precision,
    minimumFractionDigits: precision,
    useGrouping: false,
  }).format(rounded);
  return options.unit ? `${formatted} ${options.unit}` : formatted;
}

export function formatEngineeringNumber(value: number, precision: number) {
  const safePrecision = clampPrecision(precision);
  const magnitude = Math.abs(value);
  if (value !== 0 && (magnitude < 10 ** -safePrecision || magnitude >= 1e15)) {
    return new Intl.NumberFormat("pt-BR", {
      maximumFractionDigits: safePrecision,
      minimumFractionDigits: safePrecision,
      notation: "scientific",
      useGrouping: false,
    }).format(value);
  }
  return formatNumber(value, { precision: safePrecision });
}

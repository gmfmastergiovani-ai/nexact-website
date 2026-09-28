import type { ToolStageResult, UnitDefinition } from "./contracts";
import { toolError } from "./issues";

export const frameworkLengthUnits = [
  {
    dimension: "length",
    factorToCanonical: 1,
    label: "metro",
    symbol: "m",
  },
  {
    dimension: "length",
    factorToCanonical: 0.01,
    label: "centímetro",
    symbol: "cm",
  },
  {
    dimension: "length",
    factorToCanonical: 0.001,
    label: "milímetro",
    symbol: "mm",
  },
  {
    dimension: "length",
    factorToCanonical: 1_000,
    label: "quilômetro",
    symbol: "km",
  },
] as const satisfies readonly UnitDefinition[];

export function toCanonicalUnit(value: number, unit: UnitDefinition): number {
  return value * unit.factorToCanonical + (unit.offsetToCanonical ?? 0);
}

export function fromCanonicalUnit(value: number, unit: UnitDefinition): number {
  return (value - (unit.offsetToCanonical ?? 0)) / unit.factorToCanonical;
}

export function convertUnit(
  value: number,
  from: UnitDefinition,
  to: UnitDefinition,
): ToolStageResult<number> {
  if (from.dimension !== to.dimension) {
    return {
      issues: [
        toolError(
          "UNSUPPORTED",
          "As unidades pertencem a grandezas diferentes.",
        ),
      ],
      ok: false,
    };
  }
  if (
    !Number.isFinite(value) ||
    from.factorToCanonical === 0 ||
    to.factorToCanonical === 0
  ) {
    return {
      issues: [toolError("INPUT_INVALID", "Valor ou unidade inválida.")],
      ok: false,
    };
  }
  return {
    ok: true,
    value: fromCanonicalUnit(toCanonicalUnit(value, from), to),
  };
}

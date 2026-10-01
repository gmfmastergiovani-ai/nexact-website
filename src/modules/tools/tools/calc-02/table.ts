import type { AngleMode } from "../calc-01/types";
import { evaluateGraphExpression } from "./compiler";
import {
  CALC_02_MAX_TABLE_ROWS,
  type CompiledGraphFunction,
  type GraphTableRow,
} from "./types";

function displayNumber(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 10,
    useGrouping: false,
  }).format(value);
}

export function createGraphTable(
  functions: readonly (CompiledGraphFunction | null)[],
  input: { angleMode: AngleMode; count: number; start: number; step: number },
): readonly GraphTableRow[] {
  if (
    !Number.isFinite(input.start) ||
    !Number.isFinite(input.step) ||
    input.step === 0 ||
    !Number.isInteger(input.count) ||
    input.count < 1 ||
    input.count > CALC_02_MAX_TABLE_ROWS
  ) {
    return [];
  }

  return Array.from({ length: input.count }, (_, index) => {
    const x = input.start + input.step * index;
    return {
      cells: functions.map((compiled) => {
        if (!compiled)
          return { display: "inválida", status: "invalid", value: null };
        const result = evaluateGraphExpression(compiled, x, input.angleMode);
        return result.ok
          ? {
              display: displayNumber(result.value),
              status: "value" as const,
              value: result.value,
            }
          : { display: "—", status: "domain" as const, value: null };
      }),
      x,
    };
  });
}

import { asCalculatorError } from "./errors";
import { evaluateAst } from "./evaluator";
import { formatCalculatorValue } from "./formatter";
import { parseExpression } from "./parser";
import type { CalculatorInput, CalculatorResult } from "./types";

export const CALC_01_ENGINE_VERSION = "calc-01.1.0.0";

export function evaluateCalculatorExpression(
  input: CalculatorInput,
): CalculatorResult {
  try {
    const ast = parseExpression(input.expression);
    const value = evaluateAst(ast, {
      angleMode: input.angleMode,
      ans: input.ans,
    });
    return {
      ast,
      display: formatCalculatorValue(value, input.displayMode, input.precision),
      normalizedExpression: input.expression
        .replaceAll("×", "*")
        .replaceAll("÷", "/")
        .replaceAll("−", "-"),
      ok: true,
      value,
    };
  } catch (error) {
    return { error: asCalculatorError(error), ok: false };
  }
}

export type Calc01Engine = typeof evaluateCalculatorExpression;

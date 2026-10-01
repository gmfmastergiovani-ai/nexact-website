import { asCalculatorError, CalculatorEngineError } from "../calc-01/errors";
import { evaluateAst } from "../calc-01/evaluator";
import { parseExpression } from "../calc-01/parser";
import type { AngleMode } from "../calc-01/types";
import {
  CALC_02_MAX_EXPRESSION_LENGTH,
  type CompiledGraphFunction,
  type GraphCompileResult,
  type GraphEvaluation,
} from "./types";

function normalizeGraphExpression(source: string) {
  return source
    .trim()
    .replaceAll("²", "^2")
    .replaceAll("³", "^3")
    .replace(/(\d|\)|π)\s*(?=x\b)/giu, "$1*");
}

export function compileGraphExpression(expression: string): GraphCompileResult {
  if (expression.length > CALC_02_MAX_EXPRESSION_LENGTH) {
    return {
      error: {
        code: "EXPRESSION_TOO_LONG",
        message: `Cada função aceita no máximo ${CALC_02_MAX_EXPRESSION_LENGTH} caracteres.`,
      },
      ok: false,
    };
  }

  try {
    const normalizedExpression = normalizeGraphExpression(expression);
    return {
      compiled: {
        ast: parseExpression(normalizedExpression, {
          allowedVariables: ["x"],
        }),
        expression,
        normalizedExpression,
      },
      ok: true,
    };
  } catch (error) {
    return { error: asCalculatorError(error), ok: false };
  }
}

export function evaluateGraphExpression(
  compiled: CompiledGraphFunction,
  x: number,
  angleMode: AngleMode,
): GraphEvaluation {
  if (!Number.isFinite(x)) {
    return {
      code: "non-finite",
      message: "x deve ser um número finito.",
      ok: false,
    };
  }
  try {
    const value = evaluateAst(compiled.ast, {
      angleMode,
      ans: null,
      variables: { x },
    });
    return { ok: true, value };
  } catch (error) {
    const publicError =
      error instanceof CalculatorEngineError
        ? error.toPublicError()
        : asCalculatorError(error);
    return {
      code: publicError.code === "NON_FINITE_RESULT" ? "non-finite" : "domain",
      message: publicError.message,
      ok: false,
    };
  }
}

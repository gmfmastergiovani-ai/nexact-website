import { CalculatorEngineError } from "./errors";
import {
  applyBinaryScientificFunction,
  applyScientificFunction,
} from "./functions";
import { MAX_AST_DEPTH } from "./parser";
import type { EvaluationContext, ExpressionNode } from "./types";

function ensureFinite(value: number) {
  if (!Number.isFinite(value)) {
    throw new CalculatorEngineError(
      "NON_FINITE_RESULT",
      "O resultado está fora da faixa numérica finita suportada.",
    );
  }
  return Object.is(value, -0) ? 0 : value;
}

export function applyBinaryOperator(
  operator: "+" | "-" | "*" | "/" | "^",
  left: number,
  right: number,
) {
  if (operator === "/" && right === 0) {
    throw new CalculatorEngineError(
      "DIVISION_BY_ZERO",
      "Divisão por zero não é permitida.",
    );
  }
  const value =
    operator === "+"
      ? left + right
      : operator === "-"
        ? left - right
        : operator === "*"
          ? left * right
          : operator === "/"
            ? left / right
            : Math.pow(left, right);
  if (Number.isNaN(value)) {
    throw new CalculatorEngineError(
      "DOMAIN_ERROR",
      "A potência informada não possui resultado real.",
    );
  }
  return ensureFinite(value);
}

export function applyFactorial(value: number) {
  if (!Number.isInteger(value) || value < 0 || value > 170) {
    throw new CalculatorEngineError(
      "FACTORIAL_INVALID",
      "O fatorial aceita apenas inteiros entre 0 e 170.",
    );
  }
  let result = 1;
  for (let factor = 2; factor <= value; factor += 1) result *= factor;
  return ensureFinite(result);
}

export function evaluateAst(
  node: ExpressionNode,
  context: EvaluationContext,
  depth = 0,
): number {
  if (depth > MAX_AST_DEPTH) {
    throw new CalculatorEngineError(
      "NESTING_LIMIT",
      `A avaliação excede o limite de ${MAX_AST_DEPTH} níveis.`,
    );
  }
  if (node.type === "number") return node.value;
  if (node.type === "constant") {
    if (node.name === "pi") return Math.PI;
    if (node.name === "e") return Math.E;
    if (node.name === "tau") return 2 * Math.PI;
    return (1 + Math.sqrt(5)) / 2;
  }
  if (node.type === "ans") {
    if (context.ans === null || !Number.isFinite(context.ans)) {
      throw new CalculatorEngineError(
        "ANS_UNAVAILABLE",
        "ANS ainda não possui um resultado válido.",
      );
    }
    return context.ans;
  }
  if (node.type === "variable") {
    const value = context.variables?.[node.name];
    if (value === undefined || !Number.isFinite(value)) {
      throw new CalculatorEngineError(
        "DOMAIN_ERROR",
        `A variável “${node.name}” não possui valor finito.`,
      );
    }
    return value;
  }
  if (node.type === "unary") {
    const value = evaluateAst(node.operand, context, depth + 1);
    return ensureFinite(node.operator === "-" ? -value : value);
  }
  if (node.type === "binary") {
    return applyBinaryOperator(
      node.operator,
      evaluateAst(node.left, context, depth + 1),
      evaluateAst(node.right, context, depth + 1),
    );
  }
  if (node.type === "function") {
    if (node.arguments.length === 1) {
      return ensureFinite(
        applyScientificFunction(
          node.name,
          evaluateAst(node.arguments[0], context, depth + 1),
          context.angleMode,
        ),
      );
    }
    if (node.arguments.length === 2) {
      return ensureFinite(
        applyBinaryScientificFunction(
          node.name,
          evaluateAst(node.arguments[0], context, depth + 1),
          evaluateAst(node.arguments[1], context, depth + 1),
        ),
      );
    }
    throw new CalculatorEngineError(
      "ARITY_ERROR",
      "A função exige um ou dois argumentos.",
    );
  }
  const value = evaluateAst(node.operand, context, depth + 1);
  return node.operator === "!"
    ? applyFactorial(value)
    : ensureFinite(value / 100);
}

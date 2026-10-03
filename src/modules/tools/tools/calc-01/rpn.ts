import { asCalculatorError, CalculatorEngineError } from "./errors";
import { applyBinaryOperator, applyFactorial } from "./evaluator";
import {
  applyBinaryScientificFunction,
  applyScientificFunction,
} from "./functions";
import type { AngleMode, RpnResult, RpnStack, RpnState } from "./types";
export { EMPTY_RPN_STATE } from "./types";

function finite(value: number) {
  if (!Number.isFinite(value)) {
    throw new CalculatorEngineError(
      "NON_FINITE_RESULT",
      "O valor RPN está fora da faixa numérica finita suportada.",
    );
  }
  return Object.is(value, -0) ? 0 : value;
}

function success(state: RpnState): RpnResult {
  const value = state.stack[0];
  if (value === null) {
    return {
      error: {
        code: "EXPRESSION_INCOMPLETE",
        message: "A pilha RPN está vazia.",
      },
      ok: false,
      state,
    };
  }
  return { ok: true, state, value };
}

function failure(state: RpnState, error: unknown): RpnResult {
  return { error: asCalculatorError(error), ok: false, state };
}

export function pushRpnValue(state: RpnState, rawValue: number): RpnState {
  const value = finite(rawValue);
  const [x, y, z] = state.stack;
  if (!state.liftOnNextEntry) {
    return {
      depth: Math.max(1, state.depth) as RpnState["depth"],
      liftOnNextEntry: false,
      stack: [value, y, z, state.stack[3]],
    };
  }
  return {
    depth: Math.min(4, state.depth + 1) as RpnState["depth"],
    liftOnNextEntry: false,
    stack: [value, x, y, z],
  };
}

export function enterRpn(state: RpnState): RpnResult {
  const [x, y, z] = state.stack;
  if (x === null) {
    return failure(
      state,
      new CalculatorEngineError(
        "EXPRESSION_INCOMPLETE",
        "A pilha RPN está vazia.",
      ),
    );
  }
  return success({
    depth: Math.min(4, state.depth + 1) as RpnState["depth"],
    liftOnNextEntry: false,
    stack: [x, x, y, z],
  });
}

export function applyRpnBinary(
  state: RpnState,
  operator: "+" | "-" | "*" | "/" | "^" | "mod" | "ncr" | "npr" | "root",
): RpnResult {
  const [x, y, z, t] = state.stack;
  if (x === null || y === null) {
    return {
      error: {
        code: "EXPRESSION_INCOMPLETE",
        message: "A operação binária exige valores em X e Y.",
      },
      ok: false,
      state,
    };
  }
  try {
    return success({
      depth: Math.max(1, state.depth - 1) as RpnState["depth"],
      liftOnNextEntry: true,
      stack: [
        ["+", "-", "*", "/", "^"].includes(operator)
          ? applyBinaryOperator(operator as "+" | "-" | "*" | "/" | "^", y, x)
          : applyBinaryScientificFunction(operator, y, x),
        z,
        t,
        t,
      ],
    });
  } catch (error) {
    return failure(state, error);
  }
}

export function applyRpnUnary(
  state: RpnState,
  operation:
    | "abs"
    | "acos"
    | "asin"
    | "atan"
    | "cos"
    | "factorial"
    | "cbrt"
    | "ceil"
    | "cube"
    | "exp10"
    | "exp2"
    | "expE"
    | "floor"
    | "inverse"
    | "ln"
    | "log10"
    | "log2"
    | "sin"
    | "sqrt"
    | "square"
    | "tan"
    | "negate"
    | "percent"
    | "trunc",
  angleMode: AngleMode,
): RpnResult {
  const [x, y, z, t] = state.stack;
  if (x === null) {
    return failure(
      state,
      new CalculatorEngineError(
        "EXPRESSION_INCOMPLETE",
        "A pilha RPN está vazia.",
      ),
    );
  }
  try {
    const value =
      operation === "factorial"
        ? applyFactorial(x)
        : applyScientificFunction(
            operation === "expE" ? "exp" : operation,
            x,
            angleMode,
          );
    return success({
      ...state,
      liftOnNextEntry: true,
      stack: [value, y, z, t],
    });
  } catch (error) {
    return failure(state, error);
  }
}

export function swapRpn(state: RpnState): RpnResult {
  const [x, y, z, t] = state.stack;
  if (x === null || y === null) {
    return failure(
      state,
      new CalculatorEngineError(
        "EXPRESSION_INCOMPLETE",
        "A troca exige valores em X e Y.",
      ),
    );
  }
  return success({ ...state, liftOnNextEntry: true, stack: [y, x, z, t] });
}

export function rollDownRpn(state: RpnState): RpnResult {
  if (state.depth < 2) {
    return failure(
      state,
      new CalculatorEngineError(
        "EXPRESSION_INCOMPLETE",
        "R↓ exige ao menos dois valores.",
      ),
    );
  }
  const active = state.stack.slice(0, state.depth) as (number | null)[];
  const first = active.shift();
  active.push(first ?? null);
  const next: (number | null)[] = [...active, null, null, null, null];
  return success({
    ...state,
    liftOnNextEntry: true,
    stack: next.slice(0, 4) as unknown as RpnStack,
  });
}

export function dropRpn(state: RpnState): RpnResult {
  const [x, y, z, t] = state.stack;
  if (x === null) {
    return failure(
      state,
      new CalculatorEngineError(
        "EXPRESSION_INCOMPLETE",
        "A pilha RPN está vazia.",
      ),
    );
  }
  const nextDepth = Math.max(0, state.depth - 1) as RpnState["depth"];
  const nextState: RpnState = {
    depth: nextDepth,
    liftOnNextEntry: false,
    stack: nextDepth === 0 ? [null, null, null, null] : [y, z, t, null],
  };
  return nextDepth === 0
    ? { ok: true, state: nextState, value: null }
    : success(nextState);
}

export type Calc01RpnEngine = {
  applyBinary: typeof applyRpnBinary;
  applyUnary: typeof applyRpnUnary;
  drop: typeof dropRpn;
  enter: typeof enterRpn;
  pushValue: typeof pushRpnValue;
  rollDown: typeof rollDownRpn;
  swap: typeof swapRpn;
};

export const calc01RpnEngine: Calc01RpnEngine = {
  applyBinary: applyRpnBinary,
  applyUnary: applyRpnUnary,
  drop: dropRpn,
  enter: enterRpn,
  pushValue: pushRpnValue,
  rollDown: rollDownRpn,
  swap: swapRpn,
};

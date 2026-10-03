import { CalculatorEngineError } from "./errors";
import type { AngleMode } from "./types";

export type ScientificFunction = {
  description: string;
  evaluate: (value: number, angleMode: AngleMode) => number;
  name: string;
};

export type BinaryScientificFunction = {
  description: string;
  evaluate: (left: number, right: number) => number;
  name: string;
};

function ensureFinite(value: number) {
  if (!Number.isFinite(value)) {
    throw new CalculatorEngineError(
      "NON_FINITE_RESULT",
      "O resultado está fora da faixa numérica finita suportada.",
    );
  }
  return Object.is(value, -0) ? 0 : value;
}

function requireCombinatorialOperands(n: number, r: number) {
  if (
    !Number.isInteger(n) ||
    !Number.isInteger(r) ||
    n < 0 ||
    r < 0 ||
    r > n ||
    n > 170
  ) {
    throw new CalculatorEngineError(
      "DOMAIN_ERROR",
      "nPr e nCr exigem inteiros com 0 ≤ r ≤ n ≤ 170.",
    );
  }
}

function toRadians(value: number, mode: AngleMode) {
  if (mode === "deg") return (value * Math.PI) / 180;
  if (mode === "grad") return (value * Math.PI) / 200;
  return value;
}

function fromRadians(value: number, mode: AngleMode) {
  if (mode === "deg") return (value * 180) / Math.PI;
  if (mode === "grad") return (value * 200) / Math.PI;
  return value;
}

function requireRange(value: number, minimum: number, maximum: number) {
  if (value < minimum || value > maximum) {
    throw new CalculatorEngineError(
      "DOMAIN_ERROR",
      `O argumento deve estar entre ${minimum} e ${maximum}.`,
    );
  }
}

export const scientificFunctions: Readonly<Record<string, ScientificFunction>> =
  {
    abs: {
      description: "Valor absoluto",
      evaluate: (value) => Math.abs(value),
      name: "abs",
    },
    cbrt: {
      description: "Raiz cúbica real",
      evaluate: (value) => Math.cbrt(value),
      name: "cbrt",
    },
    ceil: {
      description: "Menor inteiro maior ou igual",
      evaluate: (value) => Math.ceil(value),
      name: "ceil",
    },
    cube: {
      description: "Cubo",
      evaluate: (value) => value ** 3,
      name: "cube",
    },
    acos: {
      description: "Arco cosseno",
      evaluate: (value, mode) => {
        requireRange(value, -1, 1);
        return fromRadians(Math.acos(value), mode);
      },
      name: "acos",
    },
    asin: {
      description: "Arco seno",
      evaluate: (value, mode) => {
        requireRange(value, -1, 1);
        return fromRadians(Math.asin(value), mode);
      },
      name: "asin",
    },
    atan: {
      description: "Arco tangente",
      evaluate: (value, mode) => fromRadians(Math.atan(value), mode),
      name: "atan",
    },
    cos: {
      description: "Cosseno",
      evaluate: (value, mode) => Math.cos(toRadians(value, mode)),
      name: "cos",
    },
    exp: {
      description: "Exponencial natural",
      evaluate: (value) => Math.exp(value),
      name: "exp",
    },
    exp10: {
      description: "Potência de base dez",
      evaluate: (value) => 10 ** value,
      name: "exp10",
    },
    exp2: {
      description: "Potência de base dois",
      evaluate: (value) => 2 ** value,
      name: "exp2",
    },
    floor: {
      description: "Maior inteiro menor ou igual",
      evaluate: (value) => Math.floor(value),
      name: "floor",
    },
    inverse: {
      description: "Inverso multiplicativo",
      evaluate: (value) => {
        if (value === 0) {
          throw new CalculatorEngineError(
            "DIVISION_BY_ZERO",
            "O inverso de zero não está definido.",
          );
        }
        return 1 / value;
      },
      name: "inverse",
    },
    ln: {
      description: "Logaritmo natural",
      evaluate: (value) => {
        if (value <= 0) {
          throw new CalculatorEngineError(
            "DOMAIN_ERROR",
            "ln exige um argumento maior que zero.",
          );
        }
        return Math.log(value);
      },
      name: "ln",
    },
    log10: {
      description: "Logaritmo decimal",
      evaluate: (value) => {
        if (value <= 0) {
          throw new CalculatorEngineError(
            "DOMAIN_ERROR",
            "log10 exige um argumento maior que zero.",
          );
        }
        return Math.log10(value);
      },
      name: "log10",
    },
    log2: {
      description: "Logaritmo de base dois",
      evaluate: (value) => {
        if (value <= 0) {
          throw new CalculatorEngineError(
            "DOMAIN_ERROR",
            "log2 exige um argumento maior que zero.",
          );
        }
        return Math.log2(value);
      },
      name: "log2",
    },
    negate: {
      description: "Troca de sinal",
      evaluate: (value) => -value,
      name: "negate",
    },
    percent: {
      description: "Percentual",
      evaluate: (value) => value / 100,
      name: "percent",
    },
    sin: {
      description: "Seno",
      evaluate: (value, mode) => Math.sin(toRadians(value, mode)),
      name: "sin",
    },
    sqrt: {
      description: "Raiz quadrada real",
      evaluate: (value) => {
        if (value < 0) {
          throw new CalculatorEngineError(
            "DOMAIN_ERROR",
            "A raiz quadrada real exige um argumento não negativo.",
          );
        }
        return Math.sqrt(value);
      },
      name: "sqrt",
    },
    square: {
      description: "Quadrado",
      evaluate: (value) => value ** 2,
      name: "square",
    },
    tan: {
      description: "Tangente",
      evaluate: (value, mode) => {
        const radians = toRadians(value, mode);
        if (Math.abs(Math.cos(radians)) < 1e-15) {
          throw new CalculatorEngineError(
            "DOMAIN_ERROR",
            "A tangente não está definida para este ângulo.",
          );
        }
        return Math.tan(radians);
      },
      name: "tan",
    },
    trunc: {
      description: "Parte inteira por truncamento em direção a zero",
      evaluate: (value) => Math.trunc(value),
      name: "trunc",
    },
  };

export const binaryScientificFunctions: Readonly<
  Record<string, BinaryScientificFunction>
> = {
  mod: {
    description: "Resto da divisão com sinal do dividendo",
    evaluate: (left, right) => {
      if (right === 0) {
        throw new CalculatorEngineError(
          "DIVISION_BY_ZERO",
          "O resto por zero não está definido.",
        );
      }
      return left % right;
    },
    name: "mod",
  },
  ncr: {
    description: "Combinações de n elementos, r a r",
    evaluate: (n, r) => {
      requireCombinatorialOperands(n, r);
      const count = Math.min(r, n - r);
      let result = 1;
      for (let index = 1; index <= count; index += 1) {
        result = (result * (n - count + index)) / index;
      }
      return result;
    },
    name: "ncr",
  },
  npr: {
    description: "Arranjos de n elementos, r a r",
    evaluate: (n, r) => {
      requireCombinatorialOperands(n, r);
      let result = 1;
      for (let index = 0; index < r; index += 1) result *= n - index;
      return result;
    },
    name: "npr",
  },
  root: {
    description: "Raiz n-ésima real",
    evaluate: (index, radicand) => {
      if (index === 0) {
        throw new CalculatorEngineError(
          "DOMAIN_ERROR",
          "O índice da raiz não pode ser zero.",
        );
      }
      if (radicand < 0) {
        if (!Number.isInteger(index) || Math.abs(index) % 2 !== 1) {
          throw new CalculatorEngineError(
            "DOMAIN_ERROR",
            "Radicando negativo exige índice inteiro ímpar.",
          );
        }
        return -(Math.abs(radicand) ** (1 / index));
      }
      return radicand ** (1 / index);
    },
    name: "root",
  },
};

export function applyScientificFunction(
  name: string,
  value: number,
  angleMode: AngleMode,
) {
  const definition = scientificFunctions[name];
  if (!definition) {
    throw new CalculatorEngineError(
      "UNKNOWN_FUNCTION",
      `Função não suportada: “${name}”.`,
    );
  }
  return ensureFinite(definition.evaluate(value, angleMode));
}

export function applyBinaryScientificFunction(
  name: string,
  left: number,
  right: number,
) {
  const definition = binaryScientificFunctions[name];
  if (!definition) {
    throw new CalculatorEngineError(
      "UNKNOWN_FUNCTION",
      `Função binária não suportada: “${name}”.`,
    );
  }
  return ensureFinite(definition.evaluate(left, right));
}

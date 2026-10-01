import { CalculatorEngineError } from "./errors";
import type { AngleMode } from "./types";

export type ScientificFunction = {
  description: string;
  evaluate: (value: number, angleMode: AngleMode) => number;
  name: string;
};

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
  return definition.evaluate(value, angleMode);
}

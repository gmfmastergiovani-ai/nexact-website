import { describe, expect, it } from "vitest";

import { evaluateCalculatorExpression } from "@/modules/tools/tools/calc-01/engine";
import { evaluateAst } from "@/modules/tools/tools/calc-01/evaluator";
import { parseExpression } from "@/modules/tools/tools/calc-01/parser";
import type {
  AngleMode,
  DisplayMode,
} from "@/modules/tools/tools/calc-01/types";

function calculate(
  expression: string,
  options: {
    angleMode?: AngleMode;
    ans?: number | null;
    displayMode?: DisplayMode;
    precision?: number;
  } = {},
) {
  return evaluateCalculatorExpression({
    angleMode: options.angleMode ?? "rad",
    ans: options.ans ?? null,
    displayMode: options.displayMode ?? "normal",
    expression,
    precision: options.precision ?? 8,
  });
}

function expectValue(
  expression: string,
  expected: number,
  options?: Parameters<typeof calculate>[1],
) {
  const result = calculate(expression, options);
  expect(result.ok).toBe(true);
  if (result.ok) expect(result.value).toBeCloseTo(expected, 12);
}

describe("CALC-01 precedência, AST e golden cases", () => {
  it.each([
    ["2 + 3 * 4", 14],
    ["2 + 3 × 4", 14],
    ["(2 + 3) * 4", 20],
    ["20 ÷ 5 − 1", 3],
    ["2^10", 1024],
    ["2^3^2", 512],
    ["-2^2", -4],
    ["(-2)^2", 4],
    ["2^-2", 0.25],
    ["sqrt(144)", 12],
    ["1 / 8", 0.125],
    ["2 * pi", 2 * Math.PI],
    ["2 × π", 2 * Math.PI],
    ["5!", 120],
    ["50%", 0.5],
    ["abs(-12)", 12],
    ["log10(1000)", 3],
    ["ln(e)", 1],
    ["10^3", 1000],
    ["e^2", Math.E ** 2],
  ])("avalia %s = %s", (expression, expected) => {
    expectValue(expression, expected);
  });

  it("reutiliza ANS sem alterar seu valor intermediariamente", () => {
    expectValue("ANS * 2", 28, { ans: 14 });
    expect(calculate("ANS + 1")).toMatchObject({
      error: { code: "ANS_UNAVAILABLE" },
      ok: false,
    });
  });

  it("expõe AST e avaliação com variável para a futura CALC-02", () => {
    const ast = parseExpression("x^2 + 1", { allowedVariables: ["x"] });
    expect(
      evaluateAst(ast, { angleMode: "rad", ans: null, variables: { x: 3 } }),
    ).toBe(10);
  });
});

describe("CALC-01 modos angulares", () => {
  it.each([
    ["sin(30)", "deg", 0.5],
    ["cos(60)", "deg", 0.5],
    ["sin(pi/2)", "rad", 1],
    ["sin(100)", "grad", 1],
    ["asin(0.5)", "deg", 30],
    ["acos(0.5)", "deg", 60],
    ["atan(1)", "rad", Math.PI / 4],
    ["atan(1)", "grad", 50],
  ] as const)("avalia %s em %s", (expression, angleMode, expected) => {
    expectValue(expression, expected, { angleMode });
  });
});

describe("CALC-01 apresentação e precisão", () => {
  it("mantém o valor interno idêntico entre Normal, SCI e ENG", () => {
    const modes = (["normal", "sci", "eng"] as const).map((displayMode) =>
      calculate("10000/3", { displayMode, precision: 3 }),
    );
    expect(modes.every((result) => result.ok)).toBe(true);
    const values = modes.flatMap((result) => (result.ok ? [result.value] : []));
    expect(new Set(values).size).toBe(1);
    expect(modes[0]).toMatchObject({ display: "3333,333", ok: true });
    expect(modes[1]).toMatchObject({ display: "3,333e+3", ok: true });
    expect(modes[2]).toMatchObject({ display: "3,333e+3", ok: true });
  });

  it("usa expoente múltiplo de três em ENG para valores pequenos e grandes", () => {
    expect(
      calculate("12345", { displayMode: "eng", precision: 2 }),
    ).toMatchObject({
      display: "12,35e+3",
      ok: true,
    });
    expect(
      calculate("0,0000123", { displayMode: "eng", precision: 2 }),
    ).toMatchObject({
      display: "12,30e-6",
      ok: true,
    });
  });

  it("aceita vírgula e ponto decimal sem separador de milhar implícito", () => {
    expectValue("1,5 + 2.5", 4);
    expect(calculate("1,2.3").ok).toBe(false);
  });
});

describe("CALC-01C funções finais e constantes", () => {
  it.each([
    ["square(5)", 25],
    ["cube(3)", 27],
    ["cbrt(-27)", -3],
    ["root(3;27)", 3],
    ["root(3;-8)", -2],
    ["exp10(3)", 1000],
    ["exp(1)", Math.E],
    ["exp2(10)", 1024],
    ["log2(8)", 3],
    ["negate(12)", -12],
    ["trunc(-2,9)", -2],
    ["floor(-2,1)", -3],
    ["ceil(-2,9)", -2],
    ["mod(10;3)", 1],
    ["mod(-10;3)", -1],
    ["npr(5;2)", 20],
    ["ncr(5;2)", 10],
    ["tau", 2 * Math.PI],
    ["phi", (1 + Math.sqrt(5)) / 2],
  ])("avalia %s = %s", (expression, expected) => {
    expectValue(expression, expected);
  });

  it.each([
    ["root(0;9)", "DOMAIN_ERROR"],
    ["root(2;-9)", "DOMAIN_ERROR"],
    ["root(2,5;-9)", "DOMAIN_ERROR"],
    ["mod(10;0)", "DIVISION_BY_ZERO"],
    ["ncr(3;4)", "DOMAIN_ERROR"],
    ["npr(5,5;2)", "DOMAIN_ERROR"],
    ["ncr(171;1)", "DOMAIN_ERROR"],
    ["exp10(400)", "NON_FINITE_RESULT"],
    ["root(2;9;3)", "ARITY_ERROR"],
  ])("recusa domínio/limite %s com %s", (expression, code) => {
    expect(calculate(expression)).toMatchObject({ error: { code }, ok: false });
  });
});

describe("CALC-01 erros matemáticos e entradas adversariais", () => {
  it.each([
    ["1/0", "DIVISION_BY_ZERO"],
    ["sqrt(-1)", "DOMAIN_ERROR"],
    ["ln(0)", "DOMAIN_ERROR"],
    ["log10(-1)", "DOMAIN_ERROR"],
    ["asin(2)", "DOMAIN_ERROR"],
    ["tan(90)", "DOMAIN_ERROR", "deg"],
    ["(-1)!", "FACTORIAL_INVALID"],
    ["1,5!", "FACTORIAL_INVALID"],
    ["171!", "FACTORIAL_INVALID"],
    ["2+", "EXPRESSION_INCOMPLETE"],
    ["(2+3", "MISMATCHED_PARENTHESES"],
    ["2+3)", "MISMATCHED_PARENTHESES"],
    ["2^^3", "EXPRESSION_INCOMPLETE"],
    ["unknown(1)", "UNKNOWN_FUNCTION"],
    ["1e309", "NON_FINITE_RESULT"],
    ["10^1000", "NON_FINITE_RESULT"],
  ] satisfies readonly (readonly [string, string, AngleMode?])[])(
    "recusa %s com %s",
    (expression, code, angleMode: AngleMode = "rad") => {
      expect(calculate(expression, { angleMode })).toMatchObject({
        error: { code },
        ok: false,
      });
    },
  );

  it.each([
    "globalThis.alert(1)",
    "constructor.constructor(1)",
    "<script>alert(1)</script>",
    "process.exit()",
    "__proto__.polluted",
    "2;window.location=1",
  ])("trata tentativa de código como dado inválido: %s", (expression) => {
    expect(calculate(expression).ok).toBe(false);
  });

  it("limita comprimento, tokens e profundidade", () => {
    expect(calculate("1".repeat(513))).toMatchObject({
      error: { code: "EXPRESSION_TOO_LONG" },
      ok: false,
    });
    expect(
      calculate(Array.from({ length: 130 }, () => "1").join("+")),
    ).toMatchObject({
      error: { code: "TOKEN_LIMIT" },
      ok: false,
    });
    expect(calculate(`${"(".repeat(50)}1${")".repeat(50)}`)).toMatchObject({
      error: { code: "NESTING_LIMIT" },
      ok: false,
    });
  });
});

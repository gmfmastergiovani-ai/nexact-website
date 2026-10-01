import { describe, expect, it } from "vitest";

import {
  compileGraphExpression,
  evaluateGraphExpression,
} from "@/modules/tools/tools/calc-02/compiler";
import { sampleGraphFunction } from "@/modules/tools/tools/calc-02/sampler";
import { createGraphTable } from "@/modules/tools/tools/calc-02/table";
import {
  CALC_02_MAX_SAMPLES_PER_FUNCTION,
  type CompiledGraphFunction,
} from "@/modules/tools/tools/calc-02/types";
import {
  DEFAULT_GRAPH_VIEWPORT,
  fitViewportY,
  panViewport,
  zoomViewport,
} from "@/modules/tools/tools/calc-02/viewport";

function compile(expression: string) {
  const result = compileGraphExpression(expression);
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error(result.error.message);
  return result.compiled;
}

function value(
  expression: string,
  x: number,
  angleMode: "deg" | "rad" | "grad" = "rad",
) {
  const result = evaluateGraphExpression(compile(expression), x, angleMode);
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error(result.message);
  return result.value;
}

describe("CALC-02 compiler compartilhado com CALC-01", () => {
  it.each([
    ["x", 3, 3],
    ["x²", 3, 9],
    ["x^3 - 4x", 3, 15],
    ["2x + 1", 4, 9],
    ["sqrt(x)", 9, 3],
    ["ln(x)", Math.E, 1],
    ["1/x", 4, 0.25],
  ])("avalia %s em x=%s", (expression, x, expected) => {
    expect(value(expression, x)).toBeCloseTo(expected, 12);
  });

  it("respeita DEG, RAD e GRAD nas funções trigonométricas", () => {
    expect(value("sin(x)", 30, "deg")).toBeCloseTo(0.5, 12);
    expect(value("sin(x)", Math.PI / 2, "rad")).toBeCloseTo(1, 12);
    expect(value("cos(x)", 100, "grad")).toBeCloseTo(0, 12);
  });

  it("mantém erros sintáticos e de domínio como dados, nunca código", () => {
    expect(compileGraphExpression("2+")).toMatchObject({
      error: { code: "EXPRESSION_INCOMPLETE" },
      ok: false,
    });
    expect(compileGraphExpression("globalThis.alert(x)").ok).toBe(false);
    expect(
      evaluateGraphExpression(compile("sqrt(x)"), -1, "rad"),
    ).toMatchObject({ code: "domain", ok: false });
    expect(evaluateGraphExpression(compile("1/x"), 0, "rad")).toMatchObject({
      code: "domain",
      ok: false,
    });
  });

  it("impõe o limite próprio de 256 caracteres sem relaxar o parser", () => {
    expect(compileGraphExpression("1".repeat(257))).toMatchObject({
      error: { code: "EXPRESSION_TOO_LONG" },
      ok: false,
    });
  });
});

describe("CALC-02 sampler e descontinuidades", () => {
  it("mantém seis curvas dentro do budget local de 80 ms", () => {
    const functions = ["x", "x^2", "2x+1", "sin(x)", "cos(x)", "x^3-4x"].map(
      compile,
    );
    const started = performance.now();
    const samples = functions.map((item) =>
      sampleGraphFunction(item, DEFAULT_GRAPH_VIEWPORT, "rad", 420),
    );
    const elapsed = performance.now() - started;
    expect(samples).toHaveLength(6);
    expect(samples.every((sample) => sample.segments.length > 0)).toBe(true);
    expect(elapsed).toBeLessThan(80);
  });

  it("não conecta os lados de 1/x através da assíntota", () => {
    const sample = sampleGraphFunction(
      compile("1/x"),
      DEFAULT_GRAPH_VIEWPORT,
      "rad",
      400,
    );
    expect(sample.domain).toBe("partial");
    expect(sample.discontinuities).toBeGreaterThan(0);
    expect(
      sample.segments.some(
        (segment) =>
          segment.some((point) => point.x < 0) &&
          segment.some((point) => point.x > 0),
      ),
    ).toBe(false);
  });

  it("separa assíntotas da tangente sem perder segmentos válidos", () => {
    const sample = sampleGraphFunction(
      compile("tan(x)"),
      { xMax: 2, xMin: -2, yMax: 8, yMin: -8 },
      "rad",
      480,
    );
    expect(sample.segments.length).toBeGreaterThanOrEqual(3);
    expect(sample.discontinuities).toBeGreaterThanOrEqual(2);
  });

  it("trata raiz e log como domínios parciais, não falha global", () => {
    for (const expression of ["sqrt(x)", "ln(x)"]) {
      const sample = sampleGraphFunction(
        compile(expression),
        DEFAULT_GRAPH_VIEWPORT,
        "rad",
      );
      expect(sample.domain).toBe("partial");
      expect(sample.segments.length).toBeGreaterThan(0);
    }
  });

  it("limita avaliações mesmo quando são solicitadas amostras ilimitadas", () => {
    const sample = sampleGraphFunction(
      compile("sin(x)"),
      DEFAULT_GRAPH_VIEWPORT,
      "rad",
      Number.MAX_SAFE_INTEGER,
    );
    expect(sample.evaluationCount).toBeLessThanOrEqual(
      CALC_02_MAX_SAMPLES_PER_FUNCTION * 2 + 1,
    );
  });
});

describe("CALC-02 viewport e tabela", () => {
  it("aplica zoom, pan, reset e ajuste Y com limites finitos", () => {
    const zoomed = zoomViewport(DEFAULT_GRAPH_VIEWPORT, 0.5);
    expect(zoomed).toEqual({ xMax: 5, xMin: -5, yMax: 5, yMin: -5 });
    expect(panViewport(zoomed, 2, -1)).toEqual({
      xMax: 7,
      xMin: -3,
      yMax: 4,
      yMin: -6,
    });
    expect(
      fitViewportY(DEFAULT_GRAPH_VIEWPORT, [
        [
          { x: -1, y: 20 },
          { x: 1, y: 40 },
        ],
      ]),
    ).toMatchObject({ yMax: 42.4, yMin: 17.6 });
    expect(zoomViewport(DEFAULT_GRAPH_VIEWPORT, Number.POSITIVE_INFINITY)).toBe(
      DEFAULT_GRAPH_VIEWPORT,
    );
  });

  it("gera tabela limitada para múltiplas funções e preserva domínio parcial", () => {
    const functions: readonly CompiledGraphFunction[] = [
      compile("x^2"),
      compile("1/x"),
    ];
    const rows = createGraphTable(functions, {
      angleMode: "rad",
      count: 3,
      start: -1,
      step: 1,
    });
    expect(rows).toHaveLength(3);
    expect(rows[0].cells[0]).toMatchObject({ status: "value", value: 1 });
    expect(rows[1].cells[1]).toMatchObject({ status: "domain", value: null });
    expect(
      createGraphTable(functions, {
        angleMode: "rad",
        count: 101,
        start: 0,
        step: 1,
      }),
    ).toEqual([]);
  });
});

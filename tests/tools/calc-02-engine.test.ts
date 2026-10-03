import { describe, expect, it } from "vitest";

import {
  compileGraphExpression,
  evaluateGraphExpression,
} from "@/modules/tools/tools/calc-02/compiler";
import {
  CALC_02_ANALYSIS_MAX_EVALUATIONS,
  CALC_02_ANALYSIS_MAX_ITERATIONS,
  CALC_02_ANALYSIS_TIME_BUDGET_MS,
  CALC_02_ANALYSIS_X_RELATIVE_TOLERANCE,
  CALC_02_ANALYSIS_Y_TOLERANCE,
  analyzeGraphExtrema,
  analyzeGraphIntersection,
  analyzeGraphZeros,
} from "@/modules/tools/tools/calc-02/analysis";
import {
  CALC_02_CALCULUS_ABSOLUTE_TOLERANCE,
  CALC_02_CALCULUS_MAX_EVALUATIONS,
  CALC_02_CALCULUS_MAX_SUBDIVISIONS,
  CALC_02_CALCULUS_RELATIVE_TOLERANCE,
  analyzeGraphDerivative,
  integrateGraphFunction,
} from "@/modules/tools/tools/calc-02/calculus";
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

function xs(points: readonly { x: number }[]) {
  return points.map((point) => point.x);
}

describe("CALC-02B raízes e limites numéricos", () => {
  const interval = { xMax: 10, xMin: -10 };

  it.each([
    ["2x-4", [2]],
    ["x^2-4", [-2, 2]],
    ["x^3-x", [-1, 0, 1]],
    ["(x-2)^2", [2]],
  ])("encontra raízes golden de %s", (expression, expected) => {
    const result = analyzeGraphZeros(
      compile(expression),
      "f1",
      interval,
      "rad",
    );
    expect(xs(result.points)).toHaveLength(expected.length);
    expected.forEach((value, index) =>
      expect(result.points[index].x).toBeCloseTo(value, 7),
    );
  });

  it("encontra raízes trigonométricas coerentes no intervalo", () => {
    const result = analyzeGraphZeros(
      compile("sin(x)"),
      "f1",
      { xMax: 7, xMin: -7 },
      "rad",
    );
    const expected = [-2 * Math.PI, -Math.PI, 0, Math.PI, 2 * Math.PI];
    expect(result.points).toHaveLength(expected.length);
    expected.forEach((value, index) =>
      expect(result.points[index].x).toBeCloseTo(value, 7),
    );
  });

  it("não declara raiz inexistente nem atravessa assíntota", () => {
    expect(
      analyzeGraphZeros(compile("x^2+1"), "f1", interval, "rad").points,
    ).toEqual([]);
    expect(
      analyzeGraphZeros(compile("1/x"), "f1", interval, "rad").points,
    ).toEqual([]);
    const tangent = analyzeGraphZeros(
      compile("tan(x)"),
      "f1",
      { xMax: 2, xMin: -2 },
      "rad",
    );
    expect(tangent.points).toHaveLength(1);
    expect(tangent.points[0]).toMatchObject({ x: 0, y: 0 });
  });

  it("expõe tolerâncias e nunca ultrapassa limites de iteração/avaliação", () => {
    expect(CALC_02_ANALYSIS_X_RELATIVE_TOLERANCE).toBe(1e-10);
    expect(CALC_02_ANALYSIS_Y_TOLERANCE).toBe(1e-8);
    expect(CALC_02_ANALYSIS_MAX_ITERATIONS).toBe(72);
    expect(CALC_02_ANALYSIS_TIME_BUDGET_MS).toBe(500);
    const result = analyzeGraphZeros(
      compile("sin(100x)"),
      "f1",
      interval,
      "rad",
    );
    expect(result.evaluationCount).toBeLessThanOrEqual(
      CALC_02_ANALYSIS_MAX_EVALUATIONS,
    );
    expect(result.points.length).toBeLessThanOrEqual(64);
  });
});

describe("CALC-02B interseções", () => {
  it.each([
    ["x", "2-x", [1]],
    ["x^2", "4", [-2, 2]],
    ["x^2", "0", [0]],
  ])("resolve %s = %s", (first, second, expected) => {
    const result = analyzeGraphIntersection(
      compile(first),
      "f1",
      compile(second),
      "f2",
      { xMax: 5, xMin: -5 },
      "rad",
    );
    expect(result.points).toHaveLength(expected.length);
    expected.forEach((value, index) =>
      expect(result.points[index].x).toBeCloseTo(value, 7),
    );
  });

  it("informa nenhuma interseção e respeita domínio parcial", () => {
    expect(
      analyzeGraphIntersection(
        compile("x^2"),
        "f1",
        compile("-1"),
        "f2",
        { xMax: 5, xMin: -5 },
        "rad",
      ).points,
    ).toEqual([]);
    const partial = analyzeGraphIntersection(
      compile("sqrt(x)"),
      "f1",
      compile("x"),
      "f2",
      { xMax: 4, xMin: -4 },
      "rad",
    );
    expect(xs(partial.points)).toHaveLength(2);
    expect(partial.points[0].x).toBeCloseTo(0, 7);
    expect(partial.points[1].x).toBeCloseTo(1, 7);
  });

  it("não transforma assíntota comum em interseção", () => {
    const result = analyzeGraphIntersection(
      compile("1/x"),
      "f1",
      compile("0"),
      "f2",
      { xMax: 1, xMin: -1 },
      "rad",
    );
    expect(result.points).toEqual([]);
  });
});

describe("CALC-02B extremos locais", () => {
  it.each([
    ["x^2", "minimum" as const, 0, 0],
    ["-x^2", "maximum" as const, 0, 0],
    ["(x-3)^2+2", "minimum" as const, 3, 2],
  ])(
    "refina o extremo golden de %s",
    (expression, kind, expectedX, expectedY) => {
      const result = analyzeGraphExtrema(
        compile(expression),
        "f1",
        { xMax: 5, xMin: -5 },
        "rad",
        kind,
      );
      expect(result.points).toHaveLength(1);
      expect(result.points[0].x).toBeCloseTo(expectedX, 6);
      expect(result.points[0].y).toBeCloseTo(expectedY, 6);
    },
  );

  it("encontra múltiplos extremos sem misturar mínimo e máximo", () => {
    const compiled = compile("x^4-2x^2");
    const minima = analyzeGraphExtrema(
      compiled,
      "f1",
      { xMax: 2, xMin: -2 },
      "rad",
      "minimum",
    );
    const maxima = analyzeGraphExtrema(
      compiled,
      "f1",
      { xMax: 2, xMin: -2 },
      "rad",
      "maximum",
    );
    expect(xs(minima.points)).toHaveLength(2);
    expect(minima.points[0].x).toBeCloseTo(-1, 6);
    expect(minima.points[1].x).toBeCloseTo(1, 6);
    expect(maxima.points).toHaveLength(1);
    expect(maxima.points[0].x).toBeCloseTo(0, 6);
  });

  it("não confunde monotonia, borda ou descontinuidade com extremo local", () => {
    expect(
      analyzeGraphExtrema(
        compile("x"),
        "f1",
        { xMax: 4, xMin: -4 },
        "rad",
        "minimum",
      ).points,
    ).toEqual([]);
    expect(
      analyzeGraphExtrema(
        compile("x^2"),
        "f1",
        { xMax: 3, xMin: 1 },
        "rad",
        "minimum",
      ).points,
    ).toEqual([]);
    expect(
      analyzeGraphExtrema(
        compile("1/x"),
        "f1",
        { xMax: 1, xMin: -1 },
        "rad",
        "maximum",
      ).points,
    ).toEqual([]);
  });

  it("mantém uma rodada das quatro análises dentro do budget de 150 ms", () => {
    const quadratic = compile("x^2-4");
    const line = compile("x");
    const started = performance.now();
    analyzeGraphZeros(quadratic, "f1", { xMax: 10, xMin: -10 }, "rad");
    analyzeGraphIntersection(
      quadratic,
      "f1",
      line,
      "f2",
      { xMax: 10, xMin: -10 },
      "rad",
    );
    analyzeGraphExtrema(
      quadratic,
      "f1",
      { xMax: 10, xMin: -10 },
      "rad",
      "minimum",
    );
    analyzeGraphExtrema(
      compile("-x^2"),
      "f2",
      { xMax: 10, xMin: -10 },
      "rad",
      "maximum",
    );
    expect(performance.now() - started).toBeLessThan(150);
  });
});

describe("CALC-02C derivada numérica e tangente", () => {
  it.each([
    ["x^2", 3, "rad" as const, 6],
    ["sin(x)", 0, "rad" as const, 1],
    ["sin(x)", 30, "deg" as const, (Math.cos(Math.PI / 6) * Math.PI) / 180],
    ["7", 2, "rad" as const, 0],
    ["4x-9", -2, "rad" as const, 4],
    ["x^2", 1e6, "rad" as const, 2e6],
  ])("deriva o golden case %s em x=%s", (expression, x, mode, expected) => {
    const result = analyzeGraphDerivative(compile(expression), "f1", x, mode);
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.message);
    expect(
      Math.abs(result.slope - expected) / Math.max(1, Math.abs(expected)),
    ).toBeLessThan(1e-8);
    expect(result.tangent.slope).toBe(result.slope);
    expect(result.tangent.point).toEqual(result.point);
    expect(result.evaluationCount).toBeLessThanOrEqual(
      CALC_02_CALCULUS_MAX_EVALUATIONS,
    );
  });

  it("mantém a equação da tangente coerente", () => {
    const result = analyzeGraphDerivative(compile("x^2"), "f1", 3, "rad");
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.message);
    expect(result.point.y).toBeCloseTo(9, 10);
    expect(result.tangent.intercept).toBeCloseTo(-9, 5);
  });

  it.each([
    ["sqrt(x)", -1, "domain"],
    ["abs(x)", 0, "non-differentiable"],
    ["1/x", 0, "domain"],
  ])("rejeita derivada enganosa para %s", (expression, x, code) => {
    expect(
      analyzeGraphDerivative(compile(expression), "f1", x, "rad"),
    ).toMatchObject({ code, ok: false });
  });
});

describe("CALC-02C integral algébrica e área geométrica", () => {
  const integrate = (
    expression: string,
    xMin: number,
    xMax: number,
    mode: "geometric" | "signed" = "signed",
  ) =>
    integrateGraphFunction(
      compile(expression),
      "f1",
      { xMax, xMin },
      "rad",
      mode,
    );

  it.each([
    ["3", 0, 2, 6],
    ["2x", 0, 3, 9],
    ["x^2", 0, 3, 9],
    ["sin(x)", 0, Math.PI, 2],
    ["x", -1, 1, 0],
    ["-2", 0, 3, -6],
  ])("integra o golden case %s em [%s,%s]", (expression, a, b, expected) => {
    const result = integrate(expression, a, b);
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.message);
    expect(result.value).toBeCloseTo(expected, 7);
    expect(result.evaluationCount).toBeLessThanOrEqual(
      CALC_02_CALCULUS_MAX_EVALUATIONS,
    );
    expect(result.subdivisions).toBeLessThanOrEqual(
      CALC_02_CALCULUS_MAX_SUBDIVISIONS,
    );
  });

  it("preserva o sinal no intervalo invertido", () => {
    const result = integrate("x^2", 3, 0);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toBeCloseTo(-9, 7);
  });

  it("distingue integral algébrica de área geométrica e regiões visuais", () => {
    const signed = integrate("x", -1, 1, "signed");
    const geometric = integrate("x", -1, 1, "geometric");
    expect(signed.ok && signed.value).toBeCloseTo(0, 8);
    expect(geometric.ok && geometric.value).toBeCloseTo(1, 7);
    if (!geometric.ok) throw new Error(geometric.message);
    expect(geometric.regions.map((region) => region.sign)).toEqual([
      "negative",
      "positive",
    ]);
  });

  it.each([
    ["1/x", -1, 1],
    ["tan(x)", -2, 2],
    ["ln(x)", -1, 1],
    ["sqrt(x)", -1, 1],
  ])("recusa singularidade ou domínio parcial de %s", (expression, a, b) => {
    expect(integrate(expression, a, b)).toMatchObject({
      code: "discontinuity",
      ok: false,
    });
  });

  it("expõe tolerâncias independentes da apresentação", () => {
    expect(CALC_02_CALCULUS_ABSOLUTE_TOLERANCE).toBe(1e-8);
    expect(CALC_02_CALCULUS_RELATIVE_TOLERANCE).toBe(1e-8);
  });
});

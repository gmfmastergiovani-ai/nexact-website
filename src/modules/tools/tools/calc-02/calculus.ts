import type { AngleMode } from "../calc-01/types";
import { evaluateGraphExpression } from "./compiler";
import { sampleGraphEvaluator } from "./sampler";
import type {
  CompiledGraphFunction,
  GraphAnalysisInterval,
  GraphDerivativeResult,
  GraphIntegralRegion,
  GraphIntegralResult,
  GraphPoint,
} from "./types";

export const CALC_02_CALCULUS_ABSOLUTE_TOLERANCE = 1e-8;
export const CALC_02_CALCULUS_RELATIVE_TOLERANCE = 1e-8;
export const CALC_02_CALCULUS_MAX_EVALUATIONS = 30_000;
export const CALC_02_CALCULUS_MAX_SUBDIVISIONS = 4_096;
export const CALC_02_CALCULUS_MAX_ITERATIONS = 20;
export const CALC_02_CALCULUS_TIME_BUDGET_MS = 500;
const PREFLIGHT_SAMPLES = 1_000;
const REGION_SAMPLES = 180;

type Evaluation = { ok: true; value: number } | { ok: false };

function now() {
  return typeof performance === "undefined" ? Date.now() : performance.now();
}

function closeEnough(first: number, second: number, multiplier = 1) {
  return (
    Math.abs(first - second) <=
    multiplier *
      (CALC_02_CALCULUS_ABSOLUTE_TOLERANCE +
        CALC_02_CALCULUS_RELATIVE_TOLERANCE *
          Math.max(1, Math.abs(first), Math.abs(second)))
  );
}

function evaluator(compiled: CompiledGraphFunction, angleMode: AngleMode) {
  let count = 0;
  const startedAt = now();
  const cache = new Map<number, Evaluation>();
  let exhausted = false;
  return {
    count: () => count,
    exhausted: () => exhausted,
    evaluate(x: number): Evaluation {
      const cached = cache.get(x);
      if (cached) return cached;
      if (
        count >= CALC_02_CALCULUS_MAX_EVALUATIONS ||
        now() - startedAt > CALC_02_CALCULUS_TIME_BUDGET_MS
      ) {
        exhausted = true;
        return { ok: false };
      }
      count += 1;
      const result = evaluateGraphExpression(compiled, x, angleMode);
      const normalized: Evaluation = result.ok
        ? { ok: true, value: result.value }
        : { ok: false };
      cache.set(x, normalized);
      return normalized;
    },
  };
}

export function analyzeGraphDerivative(
  compiled: CompiledGraphFunction,
  functionId: string,
  x: number,
  angleMode: AngleMode,
): GraphDerivativeResult {
  if (!Number.isFinite(x)) {
    return {
      code: "invalid-input",
      evaluationCount: 0,
      message: "Informe um ponto x₀ finito.",
      ok: false,
    };
  }
  const limited = evaluator(compiled, angleMode);
  const center = limited.evaluate(x);
  if (!center.ok) {
    return {
      code: "domain",
      evaluationCount: limited.count(),
      message: "O ponto x₀ está fora do domínio da função.",
      ok: false,
    };
  }

  const scale = Math.max(1, Math.abs(x));
  let h = Math.max(scale * Math.cbrt(Number.EPSILON), 1e-7);
  let previous: number | null = null;
  let unilateral: {
    h: number;
    method: "backward" | "forward";
    slope: number;
  } | null = null;

  for (
    let iteration = 0;
    iteration < CALC_02_CALCULUS_MAX_ITERATIONS;
    iteration += 1
  ) {
    const left = limited.evaluate(x - h);
    const right = limited.evaluate(x + h);
    if (limited.exhausted()) {
      return {
        code: "budget",
        evaluationCount: limited.count(),
        message: "O limite seguro de tempo ou avaliações foi atingido.",
        ok: false,
      };
    }

    if (left.ok && right.ok) {
      const central = (right.value - left.value) / (2 * h);
      const leftSlope = (center.value - left.value) / h;
      const rightSlope = (right.value - center.value) / h;
      if (![central, leftSlope, rightSlope].every(Number.isFinite)) break;
      if (!closeEnough(leftSlope, rightSlope, 2_000)) {
        return {
          code: "non-differentiable",
          evaluationCount: limited.count(),
          message:
            "As inclinações laterais não convergem; o ponto pode ser um canto ou uma descontinuidade.",
          ok: false,
        };
      }
      if (previous !== null && closeEnough(central, previous, 50)) {
        const slope = central;
        const intercept = center.value - slope * x;
        return {
          evaluationCount: limited.count(),
          functionId,
          h,
          method: "central",
          ok: true,
          point: { x, y: center.value },
          slope,
          tangent: {
            functionId,
            intercept,
            point: { x, y: center.value },
            slope,
          },
          tolerance: CALC_02_CALCULUS_RELATIVE_TOLERANCE,
        };
      }
      previous = central;
    } else if (right.ok) {
      const method = "forward" as const;
      const slope = (right.value - center.value) / h;
      if (Number.isFinite(slope)) {
        if (
          unilateral &&
          unilateral.method === method &&
          closeEnough(slope, unilateral.slope, 50)
        ) {
          const intercept = center.value - slope * x;
          return {
            evaluationCount: limited.count(),
            functionId,
            h,
            method,
            ok: true,
            point: { x, y: center.value },
            slope,
            tangent: {
              functionId,
              intercept,
              point: { x, y: center.value },
              slope,
            },
            tolerance: CALC_02_CALCULUS_RELATIVE_TOLERANCE,
            warning:
              "Derivada unilateral: o outro lado de x₀ está fora do domínio.",
          };
        }
        unilateral = { h, method, slope };
      }
    } else if (left.ok) {
      const method = "backward" as const;
      const slope = (center.value - left.value) / h;
      if (Number.isFinite(slope)) {
        if (
          unilateral &&
          unilateral.method === method &&
          closeEnough(slope, unilateral.slope, 50)
        ) {
          const intercept = center.value - slope * x;
          return {
            evaluationCount: limited.count(),
            functionId,
            h,
            method,
            ok: true,
            point: { x, y: center.value },
            slope,
            tangent: {
              functionId,
              intercept,
              point: { x, y: center.value },
              slope,
            },
            tolerance: CALC_02_CALCULUS_RELATIVE_TOLERANCE,
            warning:
              "Derivada unilateral: o outro lado de x₀ está fora do domínio.",
          };
        }
        unilateral = { h, method, slope };
      }
    }
    h /= 2;
  }

  return {
    code: "non-convergence",
    evaluationCount: limited.count(),
    message:
      "A derivada não convergiu com segurança; verifique domínio, canto ou assíntota.",
    ok: false,
  };
}

function buildRegions(
  evaluate: (x: number) => Evaluation,
  minimum: number,
  maximum: number,
): readonly GraphIntegralRegion[] {
  const regions: GraphIntegralRegion[] = [];
  let current: {
    points: { x: number; y: number }[];
    sign: "negative" | "positive";
  } | null = null;
  for (let index = 0; index <= REGION_SAMPLES; index += 1) {
    const x = minimum + ((maximum - minimum) * index) / REGION_SAMPLES;
    const value = evaluate(x);
    if (!value.ok) return [];
    const point = { x, y: value.value };
    const sign = value.value < 0 ? "negative" : "positive";
    if (current && current.sign !== sign && current.points.length > 0) {
      const previous: GraphPoint = current.points.at(-1)!;
      const ratio =
        Math.abs(previous.y) / (Math.abs(previous.y) + Math.abs(point.y));
      const zero: GraphPoint = {
        x: previous.x + (point.x - previous.x) * ratio,
        y: 0,
      };
      current.points.push(zero);
      regions.push(current);
      current = { points: [zero, point], sign };
    } else if (current) {
      current.points.push(point);
    } else {
      current = { points: [point], sign };
    }
  }
  if (current) regions.push(current);
  return regions.filter((region) => region.points.length >= 2);
}

export function integrateGraphFunction(
  compiled: CompiledGraphFunction,
  functionId: string,
  interval: GraphAnalysisInterval,
  angleMode: AngleMode,
  mode: "geometric" | "signed",
): GraphIntegralResult {
  if (
    !Number.isFinite(interval.xMin) ||
    !Number.isFinite(interval.xMax) ||
    interval.xMin === interval.xMax
  ) {
    return {
      code: "invalid-input",
      evaluationCount: 0,
      message: "Informe limites finitos e diferentes para a integração.",
      ok: false,
    };
  }
  const minimum = Math.min(interval.xMin, interval.xMax);
  const maximum = Math.max(interval.xMin, interval.xMax);
  const orientation = interval.xMax >= interval.xMin ? 1 : -1;
  const limited = evaluator(compiled, angleMode);
  const preflight = sampleGraphEvaluator(
    limited.evaluate,
    { xMax: maximum, xMin: minimum, yMax: 1, yMin: -1 },
    PREFLIGHT_SAMPLES,
  );
  if (
    limited.exhausted() ||
    preflight.domain !== "complete" ||
    preflight.discontinuities > 0 ||
    preflight.segments.length !== 1
  ) {
    return {
      code: limited.exhausted() ? "budget" : "discontinuity",
      evaluationCount: limited.count(),
      message:
        "O intervalo contém domínio inválido ou descontinuidade e não será integrado silenciosamente.",
      ok: false,
    };
  }

  const integrand = (x: number): Evaluation => {
    const result = limited.evaluate(x);
    return result.ok && mode === "geometric"
      ? { ok: true, value: Math.abs(result.value) }
      : result;
  };
  const aValue = integrand(minimum);
  const bValue = integrand(maximum);
  const midpoint = (minimum + maximum) / 2;
  const mValue = integrand(midpoint);
  if (!aValue.ok || !bValue.ok || !mValue.ok) {
    return {
      code: limited.exhausted() ? "budget" : "domain",
      evaluationCount: limited.count(),
      message: "Não foi possível avaliar todo o intervalo com segurança.",
      ok: false,
    };
  }

  const simpson = (
    left: number,
    right: number,
    fl: number,
    fm: number,
    fr: number,
  ) => ((right - left) / 6) * (fl + 4 * fm + fr);
  const initial = simpson(
    minimum,
    maximum,
    aValue.value,
    mValue.value,
    bValue.value,
  );
  const stack = [
    {
      depth: 0,
      estimate: initial,
      fl: aValue.value,
      fm: mValue.value,
      fr: bValue.value,
      left: minimum,
      right: maximum,
      tolerance:
        CALC_02_CALCULUS_ABSOLUTE_TOLERANCE +
        CALC_02_CALCULUS_RELATIVE_TOLERANCE * Math.abs(initial),
    },
  ];
  let total = 0;
  let subdivisions = 0;

  while (stack.length > 0) {
    const item = stack.pop()!;
    const middle = (item.left + item.right) / 2;
    const leftMiddle = (item.left + middle) / 2;
    const rightMiddle = (middle + item.right) / 2;
    const leftValue = integrand(leftMiddle);
    const rightValue = integrand(rightMiddle);
    if (!leftValue.ok || !rightValue.ok || limited.exhausted()) {
      return {
        code: limited.exhausted() ? "budget" : "domain",
        evaluationCount: limited.count(),
        message:
          "O limite seguro ou o domínio impediu a convergência da integral.",
        ok: false,
      };
    }
    const leftEstimate = simpson(
      item.left,
      middle,
      item.fl,
      leftValue.value,
      item.fm,
    );
    const rightEstimate = simpson(
      middle,
      item.right,
      item.fm,
      rightValue.value,
      item.fr,
    );
    const combined = leftEstimate + rightEstimate;
    const error = Math.abs(combined - item.estimate) / 15;
    if (error <= item.tolerance) {
      total += combined + (combined - item.estimate) / 15;
      continue;
    }
    if (
      item.depth >= CALC_02_CALCULUS_MAX_ITERATIONS ||
      subdivisions + 2 > CALC_02_CALCULUS_MAX_SUBDIVISIONS
    ) {
      return {
        code: "non-convergence",
        evaluationCount: limited.count(),
        message: "A integral não convergiu dentro do limite de subdivisões.",
        ok: false,
      };
    }
    subdivisions += 2;
    const halfTolerance = item.tolerance / 2;
    stack.push(
      {
        depth: item.depth + 1,
        estimate: rightEstimate,
        fl: item.fm,
        fm: rightValue.value,
        fr: item.fr,
        left: middle,
        right: item.right,
        tolerance: halfTolerance,
      },
      {
        depth: item.depth + 1,
        estimate: leftEstimate,
        fl: item.fl,
        fm: leftValue.value,
        fr: item.fm,
        left: item.left,
        right: middle,
        tolerance: halfTolerance,
      },
    );
  }

  const regions = buildRegions(limited.evaluate, minimum, maximum);
  return {
    absoluteTolerance: CALC_02_CALCULUS_ABSOLUTE_TOLERANCE,
    evaluationCount: limited.count(),
    functionId,
    interval,
    mode,
    ok: true,
    regions,
    relativeTolerance: CALC_02_CALCULUS_RELATIVE_TOLERANCE,
    subdivisions,
    value: mode === "signed" ? total * orientation : total,
  };
}

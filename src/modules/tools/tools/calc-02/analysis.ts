import type { AngleMode } from "../calc-01/types";
import { evaluateGraphExpression } from "./compiler";
import { sampleGraphEvaluator, type GraphPointEvaluator } from "./sampler";
import {
  CALC_02_MAX_ANALYSIS_RESULTS,
  type CompiledGraphFunction,
  type GraphAnalysisInterval,
  type GraphAnalysisOperation,
  type GraphAnalysisPoint,
  type GraphAnalysisResult,
  type GraphPoint,
} from "./types";

export const CALC_02_ANALYSIS_SAMPLES = 1_000;
export const CALC_02_ANALYSIS_MAX_ITERATIONS = 72;
export const CALC_02_ANALYSIS_MAX_CANDIDATES = 256;
export const CALC_02_ANALYSIS_MAX_EVALUATIONS = 30_000;
export const CALC_02_ANALYSIS_TIME_BUDGET_MS = 500;
export const CALC_02_ANALYSIS_X_RELATIVE_TOLERANCE = 1e-10;
export const CALC_02_ANALYSIS_Y_TOLERANCE = 1e-8;

type Evaluation = ReturnType<GraphPointEvaluator>;

function validInterval(interval: GraphAnalysisInterval) {
  return (
    Number.isFinite(interval.xMin) &&
    Number.isFinite(interval.xMax) &&
    interval.xMax > interval.xMin
  );
}

function toleranceFor(interval: GraphAnalysisInterval) {
  return Math.max(
    1e-10,
    (interval.xMax - interval.xMin) * CALC_02_ANALYSIS_X_RELATIVE_TOLERANCE,
  );
}

function emptyResult(
  operation: GraphAnalysisOperation,
  interval: GraphAnalysisInterval,
): GraphAnalysisResult {
  return {
    evaluationCount: 0,
    interval,
    operation,
    points: [],
    truncated: false,
  };
}

function createLimitedEvaluator(evaluate: GraphPointEvaluator) {
  let count = 0;
  let exhausted = false;
  const startedAt = performance.now();
  return {
    count: () => count,
    exhausted: () => exhausted,
    evaluate(x: number): Evaluation {
      if (
        count >= CALC_02_ANALYSIS_MAX_EVALUATIONS ||
        performance.now() - startedAt > CALC_02_ANALYSIS_TIME_BUDGET_MS
      ) {
        exhausted = true;
        return { ok: false };
      }
      count += 1;
      return evaluate(x);
    },
  };
}

function refineBracketedRoot(
  evaluate: GraphPointEvaluator,
  leftPoint: GraphPoint,
  rightPoint: GraphPoint,
  xTolerance: number,
) {
  let left = leftPoint;
  let right = rightPoint;
  if (Math.abs(left.y) <= CALC_02_ANALYSIS_Y_TOLERANCE) return left;
  if (Math.abs(right.y) <= CALC_02_ANALYSIS_Y_TOLERANCE) return right;
  if (Math.sign(left.y) === Math.sign(right.y)) return null;

  for (
    let iteration = 0;
    iteration < CALC_02_ANALYSIS_MAX_ITERATIONS;
    iteration += 1
  ) {
    const x = (left.x + right.x) / 2;
    const middle = evaluate(x);
    if (!middle.ok) return null;
    const point = { x, y: middle.value };
    if (
      Math.abs(point.y) <= CALC_02_ANALYSIS_Y_TOLERANCE ||
      right.x - left.x <= xTolerance
    ) {
      return point;
    }
    if (Math.sign(left.y) === Math.sign(point.y)) left = point;
    else right = point;
  }
  return Math.abs(left.y) <= Math.abs(right.y) ? left : right;
}

function refineLocalCandidate(
  evaluate: GraphPointEvaluator,
  left: number,
  right: number,
  objective: (value: number) => number,
  xTolerance: number,
) {
  const ratio = (Math.sqrt(5) - 1) / 2;
  let a = left;
  let b = right;
  let c = b - ratio * (b - a);
  let d = a + ratio * (b - a);
  let cValue = evaluate(c);
  let dValue = evaluate(d);
  if (!cValue.ok || !dValue.ok) return null;

  for (
    let iteration = 0;
    iteration < CALC_02_ANALYSIS_MAX_ITERATIONS && b - a > xTolerance;
    iteration += 1
  ) {
    if (objective(cValue.value) <= objective(dValue.value)) {
      b = d;
      d = c;
      dValue = cValue;
      c = b - ratio * (b - a);
      cValue = evaluate(c);
      if (!cValue.ok) return null;
    } else {
      a = c;
      c = d;
      cValue = dValue;
      d = a + ratio * (b - a);
      dValue = evaluate(d);
      if (!dValue.ok) return null;
    }
  }

  const x = (a + b) / 2;
  const result = evaluate(x);
  return result.ok ? { x, y: result.value } : null;
}

function deduplicate(points: readonly GraphPoint[], xTolerance: number) {
  const sorted = [...points].sort((first, second) => first.x - second.x);
  const result: GraphPoint[] = [];
  const mergeTolerance = Math.max(xTolerance * 32, 1e-9);
  for (const point of sorted) {
    const previous = result.at(-1);
    if (!previous || Math.abs(previous.x - point.x) > mergeTolerance) {
      result.push(point);
    } else if (Math.abs(point.y) < Math.abs(previous.y)) {
      result[result.length - 1] = point;
    }
  }
  return result;
}

function toAnalysisResult(
  operation: GraphAnalysisOperation,
  interval: GraphAnalysisInterval,
  functionIds: readonly string[],
  points: readonly GraphPoint[],
  evaluationCount: number,
  forcedTruncated = false,
): GraphAnalysisResult {
  const limited = points.slice(0, CALC_02_MAX_ANALYSIS_RESULTS);
  return {
    evaluationCount,
    interval,
    operation,
    points: limited.map((point, index) => ({
      ...point,
      functionIds,
      id: `${operation}-${functionIds.join("-")}-${index + 1}`,
      kind: operation,
    })),
    truncated: forcedTruncated || points.length > limited.length,
  };
}

function analyzeRoots(
  evaluateSource: GraphPointEvaluator,
  operation: "zero" | "intersection",
  functionIds: readonly string[],
  interval: GraphAnalysisInterval,
) {
  if (!validInterval(interval)) return emptyResult(operation, interval);
  const limited = createLimitedEvaluator(evaluateSource);
  const sample = sampleGraphEvaluator(
    limited.evaluate,
    { ...interval, yMax: 1, yMin: -1 },
    CALC_02_ANALYSIS_SAMPLES,
  );
  const xTolerance = toleranceFor(interval);
  const candidates: GraphPoint[] = [];

  for (const segment of sample.segments) {
    for (
      let index = 0;
      index < segment.length &&
      candidates.length < CALC_02_ANALYSIS_MAX_CANDIDATES;
      index += 1
    ) {
      const point = segment[index];
      if (Math.abs(point.y) <= CALC_02_ANALYSIS_Y_TOLERANCE) {
        candidates.push(point);
      }
      if (index === 0) continue;
      const previous = segment[index - 1];
      if (Math.sign(previous.y) !== Math.sign(point.y)) {
        const refined = refineBracketedRoot(
          limited.evaluate,
          previous,
          point,
          xTolerance,
        );
        if (refined) candidates.push(refined);
      }
    }

    for (
      let index = 1;
      index < segment.length - 1 &&
      candidates.length < CALC_02_ANALYSIS_MAX_CANDIDATES;
      index += 1
    ) {
      const previous = segment[index - 1];
      const current = segment[index];
      const next = segment[index + 1];
      if (
        Math.abs(current.y) <= Math.abs(previous.y) &&
        Math.abs(current.y) <= Math.abs(next.y) &&
        (Math.abs(current.y) < Math.abs(previous.y) ||
          Math.abs(current.y) < Math.abs(next.y))
      ) {
        const refined = refineLocalCandidate(
          limited.evaluate,
          previous.x,
          next.x,
          Math.abs,
          xTolerance,
        );
        if (refined && Math.abs(refined.y) <= CALC_02_ANALYSIS_Y_TOLERANCE) {
          candidates.push(refined);
        }
      }
    }
  }

  return toAnalysisResult(
    operation,
    interval,
    functionIds,
    deduplicate(candidates, xTolerance),
    limited.count(),
    limited.exhausted(),
  );
}

export function analyzeGraphZeros(
  compiled: CompiledGraphFunction,
  functionId: string,
  interval: GraphAnalysisInterval,
  angleMode: AngleMode,
) {
  return analyzeRoots(
    (x) => evaluateGraphExpression(compiled, x, angleMode),
    "zero",
    [functionId],
    interval,
  );
}

export function analyzeGraphIntersection(
  first: CompiledGraphFunction,
  firstId: string,
  second: CompiledGraphFunction,
  secondId: string,
  interval: GraphAnalysisInterval,
  angleMode: AngleMode,
) {
  const difference: GraphPointEvaluator = (x) => {
    const firstValue = evaluateGraphExpression(first, x, angleMode);
    const secondValue = evaluateGraphExpression(second, x, angleMode);
    if (!firstValue.ok || !secondValue.ok) return { ok: false };
    return { ok: true, value: firstValue.value - secondValue.value };
  };
  const roots = analyzeRoots(
    difference,
    "intersection",
    [firstId, secondId],
    interval,
  );
  const points: GraphAnalysisPoint[] = [];
  for (const point of roots.points) {
    if (
      roots.evaluationCount + points.length >=
      CALC_02_ANALYSIS_MAX_EVALUATIONS
    ) {
      break;
    }
    const value = evaluateGraphExpression(first, point.x, angleMode);
    if (value.ok) points.push({ ...point, y: value.value });
  }
  return {
    ...roots,
    evaluationCount: roots.evaluationCount + points.length,
    points,
    truncated: roots.truncated || points.length < roots.points.length,
  };
}

export function analyzeGraphExtrema(
  compiled: CompiledGraphFunction,
  functionId: string,
  interval: GraphAnalysisInterval,
  angleMode: AngleMode,
  kind: "minimum" | "maximum",
) {
  if (!validInterval(interval)) return emptyResult(kind, interval);
  const limited = createLimitedEvaluator((x) =>
    evaluateGraphExpression(compiled, x, angleMode),
  );
  const sample = sampleGraphEvaluator(
    limited.evaluate,
    { ...interval, yMax: 1, yMin: -1 },
    CALC_02_ANALYSIS_SAMPLES,
  );
  const xTolerance = toleranceFor(interval);
  const objective =
    kind === "minimum" ? (value: number) => value : (value: number) => -value;
  const candidates: GraphPoint[] = [];

  for (const segment of sample.segments) {
    for (
      let index = 1;
      index < segment.length - 1 &&
      candidates.length < CALC_02_ANALYSIS_MAX_CANDIDATES;
      index += 1
    ) {
      const previous = segment[index - 1];
      const current = segment[index];
      const next = segment[index + 1];
      const isCandidate =
        kind === "minimum"
          ? current.y <= previous.y && current.y <= next.y
          : current.y >= previous.y && current.y >= next.y;
      const isStrict =
        kind === "minimum"
          ? current.y < previous.y || current.y < next.y
          : current.y > previous.y || current.y > next.y;
      if (!isCandidate || !isStrict) continue;
      const refined = refineLocalCandidate(
        limited.evaluate,
        previous.x,
        next.x,
        objective,
        xTolerance,
      );
      if (!refined) continue;
      const probe = Math.max(xTolerance * 32, (next.x - previous.x) / 20);
      const left = limited.evaluate(refined.x - probe);
      const right = limited.evaluate(refined.x + probe);
      if (!left.ok || !right.ok) continue;
      const validated =
        kind === "minimum"
          ? refined.y < left.value && refined.y < right.value
          : refined.y > left.value && refined.y > right.value;
      if (validated) candidates.push(refined);
    }
  }

  return toAnalysisResult(
    kind,
    interval,
    [functionId],
    deduplicate(candidates, xTolerance),
    limited.count(),
    limited.exhausted(),
  );
}

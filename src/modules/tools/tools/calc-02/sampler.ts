import { evaluateGraphExpression } from "./compiler";
import {
  CALC_02_MAX_SAMPLES_PER_FUNCTION,
  type CompiledGraphFunction,
  type GraphPoint,
  type GraphSample,
  type GraphViewport,
} from "./types";
import type { AngleMode } from "../calc-01/types";

export const CALC_02_DEFAULT_SAMPLES = 420;
const MIN_SAMPLES = 80;

export type GraphPointEvaluator = (
  x: number,
) => { ok: true; value: number } | { ok: false };

function boundedSampleCount(requested: number) {
  if (!Number.isFinite(requested)) return CALC_02_DEFAULT_SAMPLES;
  return Math.min(
    CALC_02_MAX_SAMPLES_PER_FUNCTION,
    Math.max(MIN_SAMPLES, Math.round(requested)),
  );
}

export function shouldBreakGraphSegment(
  left: GraphPoint,
  middle: GraphPoint,
  right: GraphPoint,
  ySpan: number,
) {
  const jump = Math.abs(right.y - left.y);
  const midpointDeviation = Math.abs(middle.y - (left.y + right.y) / 2);
  const oppositeLarge =
    Math.sign(left.y) !== Math.sign(right.y) &&
    Math.min(Math.abs(left.y), Math.abs(right.y)) > ySpan * 1.5 &&
    midpointDeviation > ySpan * 0.5;
  return (
    oppositeLarge ||
    (jump > ySpan * 8 && midpointDeviation > ySpan * 2) ||
    midpointDeviation > ySpan * 12
  );
}

export function sampleGraphFunction(
  compiled: CompiledGraphFunction,
  viewport: GraphViewport,
  angleMode: AngleMode,
  requestedSamples = CALC_02_DEFAULT_SAMPLES,
): GraphSample {
  return sampleGraphEvaluator(
    (x) => evaluateGraphExpression(compiled, x, angleMode),
    viewport,
    requestedSamples,
  );
}

export function sampleGraphEvaluator(
  evaluate: GraphPointEvaluator,
  viewport: GraphViewport,
  requestedSamples = CALC_02_DEFAULT_SAMPLES,
): GraphSample {
  const xSpan = viewport.xMax - viewport.xMin;
  const ySpan = viewport.yMax - viewport.yMin;
  if (
    !Number.isFinite(xSpan) ||
    !Number.isFinite(ySpan) ||
    xSpan <= 0 ||
    ySpan <= 0
  ) {
    return {
      discontinuities: 0,
      domain: "empty",
      evaluationCount: 0,
      segments: [],
    };
  }

  const sampleCount = boundedSampleCount(requestedSamples);
  const segments: GraphPoint[][] = [];
  let current: GraphPoint[] = [];
  let discontinuities = 0;
  let invalidCount = 0;
  let evaluationCount = 0;

  const finishSegment = () => {
    if (current.length >= 2) segments.push(current);
    current = [];
  };

  let previous: GraphPoint | null = null;
  for (let index = 0; index <= sampleCount; index += 1) {
    const x = viewport.xMin + (xSpan * index) / sampleCount;
    const evaluated = evaluate(x);
    evaluationCount += 1;
    if (!evaluated.ok) {
      invalidCount += 1;
      if (current.length > 0) discontinuities += 1;
      finishSegment();
      previous = null;
      continue;
    }

    const point = { x, y: evaluated.value };
    if (previous) {
      const midpointX = (previous.x + point.x) / 2;
      const midpointValue = evaluate(midpointX);
      evaluationCount += 1;
      if (
        !midpointValue.ok ||
        shouldBreakGraphSegment(
          previous,
          { x: midpointX, y: midpointValue.value },
          point,
          ySpan,
        )
      ) {
        discontinuities += 1;
        if (!midpointValue.ok) invalidCount += 1;
        finishSegment();
      }
    }
    current.push(point);
    previous = point;
  }
  finishSegment();

  const pointCount = segments.reduce(
    (total, segment) => total + segment.length,
    0,
  );
  return {
    discontinuities,
    domain:
      pointCount === 0
        ? "empty"
        : invalidCount > 0 || discontinuities > 0
          ? "partial"
          : "complete",
    evaluationCount,
    segments,
  };
}

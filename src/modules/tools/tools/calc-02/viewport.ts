import type { GraphPoint, GraphViewport } from "./types";

export const DEFAULT_GRAPH_VIEWPORT: GraphViewport = {
  xMax: 10,
  xMin: -10,
  yMax: 10,
  yMin: -10,
};

const MIN_SPAN = 1e-8;
const MAX_SPAN = 2e9;
const MAX_COORDINATE = 1e9;

export function isSafeViewport(value: unknown): value is GraphViewport {
  if (!value || typeof value !== "object") return false;
  const viewport = value as Partial<GraphViewport>;
  const values = [viewport.xMin, viewport.xMax, viewport.yMin, viewport.yMax];
  if (
    !values.every(
      (item) =>
        typeof item === "number" &&
        Number.isFinite(item) &&
        Math.abs(item) <= MAX_COORDINATE,
    )
  ) {
    return false;
  }
  const xSpan = viewport.xMax! - viewport.xMin!;
  const ySpan = viewport.yMax! - viewport.yMin!;
  return (
    xSpan >= MIN_SPAN &&
    ySpan >= MIN_SPAN &&
    xSpan <= MAX_SPAN &&
    ySpan <= MAX_SPAN
  );
}

function normalizeViewport(viewport: GraphViewport) {
  return isSafeViewport(viewport) ? viewport : DEFAULT_GRAPH_VIEWPORT;
}

export function zoomViewport(
  viewport: GraphViewport,
  factor: number,
  anchor = {
    x: (viewport.xMin + viewport.xMax) / 2,
    y: (viewport.yMin + viewport.yMax) / 2,
  },
) {
  if (!Number.isFinite(factor) || factor <= 0) return viewport;
  return normalizeViewport({
    xMax: anchor.x + (viewport.xMax - anchor.x) * factor,
    xMin: anchor.x + (viewport.xMin - anchor.x) * factor,
    yMax: anchor.y + (viewport.yMax - anchor.y) * factor,
    yMin: anchor.y + (viewport.yMin - anchor.y) * factor,
  });
}

export function panViewport(
  viewport: GraphViewport,
  deltaX: number,
  deltaY: number,
) {
  if (!Number.isFinite(deltaX) || !Number.isFinite(deltaY)) return viewport;
  return normalizeViewport({
    xMax: viewport.xMax + deltaX,
    xMin: viewport.xMin + deltaX,
    yMax: viewport.yMax + deltaY,
    yMin: viewport.yMin + deltaY,
  });
}

export function fitViewportY(
  viewport: GraphViewport,
  segments: readonly (readonly GraphPoint[])[],
) {
  const visibleValues = segments
    .flatMap((segment) => segment)
    .filter(
      (point) =>
        point.x >= viewport.xMin &&
        point.x <= viewport.xMax &&
        Number.isFinite(point.y),
    )
    .map((point) => point.y)
    .sort((a, b) => a - b);
  if (visibleValues.length < 2) return viewport;
  const trim = Math.floor(visibleValues.length * 0.02);
  const yMin = visibleValues[trim];
  const yMax = visibleValues[visibleValues.length - 1 - trim];
  if (!Number.isFinite(yMin) || !Number.isFinite(yMax) || yMin === yMax)
    return viewport;
  const padding = (yMax - yMin) * 0.12;
  return normalizeViewport({
    ...viewport,
    yMax: yMax + padding,
    yMin: yMin - padding,
  });
}

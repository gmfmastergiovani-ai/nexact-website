"use client";

import { useId, useRef, type KeyboardEvent, type PointerEvent } from "react";

import type {
  GraphAnalysisPoint,
  GraphIntegralRegion,
  GraphPoint,
  GraphSeries,
  GraphTangentOverlay,
  GraphViewport,
} from "./types";

const WIDTH = 860;
const HEIGHT = 500;
const MARGIN = { bottom: 46, left: 64, right: 24, top: 24 };
const PLOT_WIDTH = WIDTH - MARGIN.left - MARGIN.right;
const PLOT_HEIGHT = HEIGHT - MARGIN.top - MARGIN.bottom;
const DASH_PATTERNS = ["", "10 5", "3 4", "12 4 3 4", "2 3", "16 5"];
const MARKER_LABELS = {
  intersection: "I",
  maximum: "Máx",
  minimum: "Mín",
  zero: "Z",
} as const;

function niceStep(span: number) {
  const raw = span / 8;
  const power = 10 ** Math.floor(Math.log10(raw));
  const fraction = raw / power;
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return nice * power;
}

function ticks(minimum: number, maximum: number) {
  const step = niceStep(maximum - minimum);
  const first = Math.ceil(minimum / step) * step;
  const values: number[] = [];
  for (let value = first; value <= maximum + step * 1e-9; value += step) {
    values.push(Object.is(value, -0) ? 0 : value);
    if (values.length >= 16) break;
  }
  return values;
}

function formatTick(value: number) {
  const absolute = Math.abs(value);
  if ((absolute > 0 && absolute < 0.001) || absolute >= 10_000)
    return value.toExponential(1);
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 4,
    useGrouping: false,
  }).format(value);
}

export type GraphPlotProps = {
  calculusPoint?: GraphPoint | null;
  cursorX: number;
  integralRegions?: readonly GraphIntegralRegion[];
  markers?: readonly GraphAnalysisPoint[];
  onCursorXChange: (x: number) => void;
  onPan: (deltaX: number, deltaY: number) => void;
  onZoom: (factor: number, anchor?: { x: number; y: number }) => void;
  series: readonly GraphSeries[];
  selectedMarkerId?: string;
  tangent?: GraphTangentOverlay | null;
  viewport: GraphViewport;
};

export function GraphPlot({
  calculusPoint,
  cursorX,
  integralRegions = [],
  markers = [],
  onCursorXChange,
  onPan,
  onZoom,
  series,
  selectedMarkerId,
  tangent,
  viewport,
}: GraphPlotProps) {
  const clipId = useId();
  const positivePatternId = useId();
  const negativePatternId = useId();
  const drag = useRef<{
    moved: boolean;
    pointerId: number;
    x: number;
    y: number;
  } | null>(null);
  const xSpan = viewport.xMax - viewport.xMin;
  const ySpan = viewport.yMax - viewport.yMin;
  const xToScreen = (value: number) =>
    MARGIN.left + ((value - viewport.xMin) / xSpan) * PLOT_WIDTH;
  const yToScreen = (value: number) => {
    const raw = MARGIN.top + ((viewport.yMax - value) / ySpan) * PLOT_HEIGHT;
    return Math.max(-HEIGHT * 4, Math.min(HEIGHT * 5, raw));
  };
  const screenToGraph = (
    clientX: number,
    clientY: number,
    element: SVGSVGElement,
  ) => {
    const bounds = element.getBoundingClientRect();
    const px = ((clientX - bounds.left) / bounds.width) * WIDTH;
    const py = ((clientY - bounds.top) / bounds.height) * HEIGHT;
    return {
      x: viewport.xMin + ((px - MARGIN.left) / PLOT_WIDTH) * xSpan,
      y: viewport.yMax - ((py - MARGIN.top) / PLOT_HEIGHT) * ySpan,
    };
  };
  const xTicks = ticks(viewport.xMin, viewport.xMax);
  const yTicks = ticks(viewport.yMin, viewport.yMax);
  const cursorVisible = cursorX >= viewport.xMin && cursorX <= viewport.xMax;

  function onKeyDown(event: KeyboardEvent<SVGSVGElement>) {
    const panX = xSpan * 0.1;
    const panY = ySpan * 0.1;
    if (event.key === "ArrowLeft") onPan(-panX, 0);
    else if (event.key === "ArrowRight") onPan(panX, 0);
    else if (event.key === "ArrowUp") onPan(0, panY);
    else if (event.key === "ArrowDown") onPan(0, -panY);
    else if (event.key === "+" || event.key === "=") onZoom(0.8);
    else if (event.key === "-") onZoom(1.25);
    else return;
    event.preventDefault();
  }

  function onPointerDown(event: PointerEvent<SVGSVGElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      moved: false,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
  }

  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    const active = drag.current;
    if (!active || active.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - active.x;
    const deltaY = event.clientY - active.y;
    if (Math.abs(deltaX) + Math.abs(deltaY) > 3) active.moved = true;
    if (active.moved) {
      const bounds = event.currentTarget.getBoundingClientRect();
      onPan(-(deltaX / bounds.width) * xSpan, (deltaY / bounds.height) * ySpan);
      active.x = event.clientX;
      active.y = event.clientY;
    }
  }

  function onPointerUp(event: PointerEvent<SVGSVGElement>) {
    const active = drag.current;
    if (!active || active.pointerId !== event.pointerId) return;
    if (!active.moved) {
      onCursorXChange(
        screenToGraph(event.clientX, event.clientY, event.currentTarget).x,
      );
    }
    drag.current = null;
    event.currentTarget.releasePointerCapture(event.pointerId);
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <svg
        aria-label={`Plano cartesiano: x de ${formatTick(viewport.xMin)} a ${formatTick(viewport.xMax)}; y de ${formatTick(viewport.yMin)} a ${formatTick(viewport.yMax)}. Use setas para mover e mais ou menos para aplicar zoom.`}
        className="block aspect-[43/25] w-full cursor-crosshair select-none"
        onKeyDown={onKeyDown}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onWheel={(event) => {
          event.preventDefault();
          const anchor = screenToGraph(
            event.clientX,
            event.clientY,
            event.currentTarget,
          );
          onZoom(event.deltaY < 0 ? 0.82 : 1.22, anchor);
        }}
        role="img"
        style={{ touchAction: "none" }}
        tabIndex={0}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      >
        <defs>
          <clipPath id={clipId}>
            <rect
              height={PLOT_HEIGHT}
              width={PLOT_WIDTH}
              x={MARGIN.left}
              y={MARGIN.top}
            />
          </clipPath>
          <pattern
            height="8"
            id={positivePatternId}
            patternUnits="userSpaceOnUse"
            width="8"
          >
            <rect fill="#dbeafe" height="8" width="8" />
            <path
              d="M-2 8 L8 -2 M2 10 L10 2"
              stroke="#2563eb"
              strokeWidth="1"
            />
          </pattern>
          <pattern
            height="8"
            id={negativePatternId}
            patternUnits="userSpaceOnUse"
            width="8"
          >
            <rect fill="#fee2e2" height="8" width="8" />
            <path
              d="M-2 0 L8 10 M2 -2 L10 6"
              stroke="#dc2626"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect fill="#ffffff" height={HEIGHT} width={WIDTH} />
        <g clipPath={`url(#${clipId})`}>
          {xTicks.map((tick) => (
            <line
              key={`gx-${tick}`}
              stroke={tick === 0 ? "#334155" : "#e2e8f0"}
              strokeWidth={tick === 0 ? 1.8 : 1}
              x1={xToScreen(tick)}
              x2={xToScreen(tick)}
              y1={MARGIN.top}
              y2={MARGIN.top + PLOT_HEIGHT}
            />
          ))}
          {yTicks.map((tick) => (
            <line
              key={`gy-${tick}`}
              stroke={tick === 0 ? "#334155" : "#e2e8f0"}
              strokeWidth={tick === 0 ? 1.8 : 1}
              x1={MARGIN.left}
              x2={MARGIN.left + PLOT_WIDTH}
              y1={yToScreen(tick)}
              y2={yToScreen(tick)}
            />
          ))}
          {integralRegions.map((region, regionIndex) => {
            const first = region.points[0];
            const last = region.points.at(-1);
            if (!first || !last) return null;
            const line = region.points
              .map(
                (point) =>
                  `L${xToScreen(point.x).toFixed(2)},${yToScreen(point.y).toFixed(2)}`,
              )
              .join(" ");
            return (
              <path
                aria-label={`Região de contribuição ${region.sign === "positive" ? "positiva" : "negativa"}`}
                d={`M${xToScreen(first.x).toFixed(2)},${yToScreen(0).toFixed(2)} ${line} L${xToScreen(last.x).toFixed(2)},${yToScreen(0).toFixed(2)} Z`}
                fill={`url(#${region.sign === "positive" ? positivePatternId : negativePatternId})`}
                key={`${region.sign}-${regionIndex}`}
                opacity={0.72}
                stroke={region.sign === "positive" ? "#2563eb" : "#dc2626"}
                strokeWidth={1}
              />
            );
          })}
          {series.flatMap((item, seriesIndex) =>
            item.segments.map((segment, segmentIndex) => (
              <path
                d={segment
                  .map(
                    (point, pointIndex) =>
                      `${pointIndex === 0 ? "M" : "L"}${xToScreen(point.x).toFixed(2)},${yToScreen(point.y).toFixed(2)}`,
                  )
                  .join(" ")}
                fill="none"
                key={`${item.id}-${segmentIndex}`}
                stroke={item.color}
                strokeDasharray={DASH_PATTERNS[seriesIndex]}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.4}
                vectorEffect="non-scaling-stroke"
              />
            )),
          )}
          {tangent ? (
            <line
              aria-label="Reta tangente"
              stroke="#9333ea"
              strokeDasharray="9 5"
              strokeWidth={2.2}
              vectorEffect="non-scaling-stroke"
              x1={xToScreen(viewport.xMin)}
              x2={xToScreen(viewport.xMax)}
              y1={yToScreen(tangent.slope * viewport.xMin + tangent.intercept)}
              y2={yToScreen(tangent.slope * viewport.xMax + tangent.intercept)}
            />
          ) : null}
          {cursorVisible ? (
            <line
              stroke="#0f172a"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              x1={xToScreen(cursorX)}
              x2={xToScreen(cursorX)}
              y1={MARGIN.top}
              y2={MARGIN.top + PLOT_HEIGHT}
            />
          ) : null}
          {markers.map((marker, index) => {
            const visible =
              marker.x >= viewport.xMin &&
              marker.x <= viewport.xMax &&
              marker.y >= viewport.yMin &&
              marker.y <= viewport.yMax;
            if (!visible) return null;
            const selected = marker.id === selectedMarkerId;
            const label = `${MARKER_LABELS[marker.kind]}${index + 1}`;
            return (
              <g key={marker.id} pointerEvents="none">
                <circle
                  cx={xToScreen(marker.x)}
                  cy={yToScreen(marker.y)}
                  fill={selected ? "#fef3c7" : "#ffffff"}
                  r={selected ? 8 : 6}
                  stroke="#0f172a"
                  strokeWidth={selected ? 3 : 2}
                  vectorEffect="non-scaling-stroke"
                />
                <text
                  fill="#0f172a"
                  fontSize="12"
                  fontWeight="700"
                  x={xToScreen(marker.x) + 10}
                  y={yToScreen(marker.y) - 10}
                >
                  {label}
                </text>
              </g>
            );
          })}
          {calculusPoint &&
          calculusPoint.x >= viewport.xMin &&
          calculusPoint.x <= viewport.xMax &&
          calculusPoint.y >= viewport.yMin &&
          calculusPoint.y <= viewport.yMax ? (
            <g pointerEvents="none">
              <rect
                fill="#ffffff"
                height={12}
                stroke="#9333ea"
                strokeWidth={2.5}
                transform={`rotate(45 ${xToScreen(calculusPoint.x)} ${yToScreen(calculusPoint.y)})`}
                width={12}
                x={xToScreen(calculusPoint.x) - 6}
                y={yToScreen(calculusPoint.y) - 6}
              />
              <text
                fill="#6b21a8"
                fontSize="12"
                fontWeight="700"
                x={xToScreen(calculusPoint.x) + 11}
                y={yToScreen(calculusPoint.y) - 11}
              >
                D
              </text>
            </g>
          ) : null}
        </g>
        {xTicks.map((tick) => (
          <text
            fill="#64748b"
            fontSize="12"
            key={`tx-${tick}`}
            textAnchor="middle"
            x={xToScreen(tick)}
            y={HEIGHT - 18}
          >
            {formatTick(tick)}
          </text>
        ))}
        {yTicks.map((tick) => (
          <text
            dominantBaseline="middle"
            fill="#64748b"
            fontSize="12"
            key={`ty-${tick}`}
            textAnchor="end"
            x={MARGIN.left - 9}
            y={yToScreen(tick)}
          >
            {formatTick(tick)}
          </text>
        ))}
        <text
          fill="#334155"
          fontSize="13"
          fontWeight="700"
          x={WIDTH - 18}
          y={yToScreen(0) - 8}
        >
          x
        </text>
        <text
          fill="#334155"
          fontSize="13"
          fontWeight="700"
          x={xToScreen(0) + 8}
          y={18}
        >
          y
        </text>
      </svg>
    </div>
  );
}

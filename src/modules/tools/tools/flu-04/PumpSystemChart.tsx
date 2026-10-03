"use client";

import { useState } from "react";

import type { Flu04CanonicalResult } from "./types";

const WIDTH = 760;
const HEIGHT = 380;
const PAD = { bottom: 58, left: 74, right: 28, top: 36 };

function format(value: number) {
  return value.toLocaleString("pt-BR", { maximumFractionDigits: 4 });
}

export function PumpSystemChart({ result }: { result: Flu04CanonicalResult }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const validSystem = result.samples.filter(
    (sample) => sample.systemHeadMetres !== null,
  );
  const yValues = [
    ...result.samples.map((sample) => sample.pumpHeadMetres),
    ...validSystem.map((sample) => sample.systemHeadMetres as number),
  ];
  const xMin = result.pumpPoints[0].flowCubicMetresPerSecond;
  const xMax =
    result.pumpPoints[result.pumpPoints.length - 1].flowCubicMetresPerSecond;
  const yMin = Math.min(0, ...yValues);
  const yMax = Math.max(1, ...yValues);
  const x = (value: number) =>
    PAD.left +
    ((value - xMin) / Math.max(xMax - xMin, Number.EPSILON)) *
      (WIDTH - PAD.left - PAD.right);
  const y = (value: number) =>
    PAD.top +
    ((yMax - value) / Math.max(yMax - yMin, Number.EPSILON)) *
      (HEIGHT - PAD.top - PAD.bottom);
  const pumpPath = result.samples
    .map(
      (sample, index) =>
        `${index === 0 ? "M" : "L"}${x(sample.flowCubicMetresPerSecond).toFixed(2)} ${y(sample.pumpHeadMetres).toFixed(2)}`,
    )
    .join(" ");
  const systemPath = result.samples
    .map((sample, index) => {
      if (sample.systemHeadMetres === null) return "";
      const command =
        index > 0 && result.samples[index - 1].systemHeadMetres !== null
          ? "L"
          : "M";
      return `${command}${x(sample.flowCubicMetresPerSecond).toFixed(2)} ${y(sample.systemHeadMetres).toFixed(2)}`;
    })
    .join(" ");
  const selected =
    result.samples[Math.min(selectedIndex, result.samples.length - 1)];

  return (
    <section className="space-y-4" aria-labelledby="flu04-chart-title">
      <div>
        <h3 className="font-bold text-content-primary" id="flu04-chart-title">
          Curva da bomba × curva do sistema
        </h3>
        <p className="mt-1 text-sm text-content-secondary">
          Bomba em azul contínuo; sistema em laranja tracejado. Lacunas indicam
          regime transitório sem perda distribuída arbitrada.
        </p>
      </div>
      <div
        aria-label="Gráfico rolável das curvas da bomba e do sistema"
        className="overflow-x-auto rounded-xl border border-slate-200 bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
        role="region"
        tabIndex={0}
      >
        <svg
          aria-labelledby="flu04-chart-svg-title flu04-chart-svg-description"
          className="h-auto min-w-[42rem]"
          role="img"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        >
          <title id="flu04-chart-svg-title">Curvas da bomba e do sistema</title>
          <desc id="flu04-chart-svg-description">
            Interseções representam os pontos de operação calculados dentro da
            faixa informada da bomba.
          </desc>
          <line
            stroke="#94a3b8"
            x1={PAD.left}
            x2={PAD.left}
            y1={PAD.top}
            y2={HEIGHT - PAD.bottom}
          />
          <line
            stroke="#94a3b8"
            x1={PAD.left}
            x2={WIDTH - PAD.right}
            y1={y(0)}
            y2={y(0)}
          />
          <path d={pumpPath} fill="none" stroke="#0369a1" strokeWidth="3" />
          <path
            d={systemPath}
            fill="none"
            stroke="#c2410c"
            strokeDasharray="9 6"
            strokeWidth="3"
          />
          {result.intersections.map((point, index) => (
            <circle
              aria-label={`Ponto de operação ${index + 1}: ${format(point.flowCubicMetresPerSecond * 3_600)} metros cúbicos por hora e ${format(point.headMetres)} metros`}
              cx={x(point.flowCubicMetresPerSecond)}
              cy={y(point.headMetres)}
              fill="#15803d"
              key={`${point.flowCubicMetresPerSecond}-${index}`}
              r="7"
              stroke="white"
              strokeWidth="3"
              tabIndex={0}
            >
              <title>
                Q = {format(point.flowCubicMetresPerSecond * 3_600)} m³/h; H ={" "}
                {format(point.headMetres)} m
              </title>
            </circle>
          ))}
          <text
            fill="#0369a1"
            fontSize="14"
            fontWeight="700"
            x={PAD.left + 12}
            y={PAD.top + 18}
          >
            Bomba — linha contínua
          </text>
          <text
            fill="#c2410c"
            fontSize="14"
            fontWeight="700"
            x={PAD.left + 12}
            y={PAD.top + 39}
          >
            Sistema – – linha tracejada
          </text>
          <text
            fill="#334155"
            fontSize="14"
            textAnchor="middle"
            x={WIDTH / 2}
            y={HEIGHT - 16}
          >
            Vazão Q (m³/h)
          </text>
          <text
            fill="#334155"
            fontSize="14"
            transform={`translate(20 ${HEIGHT / 2}) rotate(-90)`}
            textAnchor="middle"
          >
            Carga H (m)
          </text>
          <text
            fill="#475569"
            fontSize="12"
            textAnchor="end"
            x={PAD.left - 8}
            y={y(yMax) + 4}
          >
            {format(yMax)}
          </text>
          <text
            fill="#475569"
            fontSize="12"
            textAnchor="end"
            x={PAD.left - 8}
            y={y(yMin) + 4}
          >
            {format(yMin)}
          </text>
          <text
            fill="#475569"
            fontSize="12"
            textAnchor="middle"
            x={x(xMin)}
            y={HEIGHT - PAD.bottom + 22}
          >
            {format(xMin * 3_600)}
          </text>
          <text
            fill="#475569"
            fontSize="12"
            textAnchor="middle"
            x={x(xMax)}
            y={HEIGHT - PAD.bottom + 22}
          >
            {format(xMax * 3_600)}
          </text>
        </svg>
      </div>
      <label
        className="block text-sm font-semibold text-content-primary"
        htmlFor="flu04-inspect-point"
      >
        Inspecionar amostra da curva
      </label>
      <select
        className="min-h-11 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-base"
        id="flu04-inspect-point"
        onChange={(event) => setSelectedIndex(Number(event.target.value))}
        value={selectedIndex}
      >
        {result.samples.map((sample, index) => (
          <option
            key={`${sample.flowCubicMetresPerSecond}-${index}`}
            value={index}
          >
            Q {format(sample.flowCubicMetresPerSecond * 3_600)} m³/h
          </option>
        ))}
      </select>
      <p
        className="rounded-lg bg-slate-50 p-4 text-sm text-content-secondary"
        aria-live="polite"
      >
        Q = {format(selected.flowCubicMetresPerSecond * 3_600)} m³/h; H bomba ={" "}
        {format(selected.pumpHeadMetres)} m; H sistema ={" "}
        {selected.systemHeadMetres === null
          ? "indeterminada na transição"
          : `${format(selected.systemHeadMetres)} m`}
        .
      </p>
    </section>
  );
}

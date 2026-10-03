import type { Str01CanonicalResult, Str01DiagramPoint } from "./types";

const WIDTH = 760;
const HEIGHT = 260;
const PADDING = { bottom: 38, left: 66, right: 24, top: 24 };

type PositiveDirection = "down" | "up";

function formatCompact(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 3,
    useGrouping: false,
  }).format(value);
}

export function projectDiagramValueToY(
  value: number,
  minValue: number,
  maxValue: number,
  positiveDirection: PositiveDirection,
) {
  const range = Math.max(maxValue - minValue, 1e-12);
  const chartHeight = HEIGHT - PADDING.top - PADDING.bottom;

  return positiveDirection === "down"
    ? PADDING.top + ((value - minValue) / range) * chartHeight
    : PADDING.top + ((maxValue - value) / range) * chartHeight;
}

function DiagramChart({
  id,
  label,
  points,
  positiveDirection,
  span,
  unit,
  xUnit,
}: {
  id: string;
  label: string;
  points: readonly Str01DiagramPoint[];
  positiveDirection: PositiveDirection;
  span: number;
  unit: string;
  xUnit: string;
}) {
  const values = points.map((point) => point.value);
  const minValue = Math.min(0, ...values);
  const maxValue = Math.max(0, ...values);
  const chartWidth = WIDTH - PADDING.left - PADDING.right;
  const x = (value: number) => PADDING.left + (value / span) * chartWidth;
  const y = (value: number) =>
    projectDiagramValueToY(value, minValue, maxValue, positiveDirection);
  const path = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${x(point.xMetres).toFixed(3)} ${y(point.value).toFixed(3)}`,
    )
    .join(" ");
  const zeroY = y(0);

  return (
    <figure className="rounded-lg border border-slate-200 bg-white p-3 sm:p-4">
      <svg
        aria-labelledby={`${id}-title ${id}-description`}
        className="h-auto w-full min-w-[34rem]"
        data-diagram-id={id}
        data-positive-direction={positiveDirection}
        role="img"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      >
        <title id={`${id}-title`}>{label}</title>
        <desc id={`${id}-description`}>
          {label} ao longo da viga, de x igual a zero até x igual a {span}
          {xUnit}. Valores positivos são desenhados
          {positiveDirection === "down" ? " abaixo" : " acima"} do eixo e
          valores negativos
          {positiveDirection === "down" ? " acima" : " abaixo"}, sem alterar
          seus sinais matemáticos.
        </desc>
        <line
          stroke="rgb(148 163 184)"
          strokeWidth="1"
          x1={PADDING.left}
          x2={WIDTH - PADDING.right}
          y1={zeroY}
          y2={zeroY}
        />
        <line
          stroke="rgb(203 213 225)"
          strokeWidth="1"
          x1={PADDING.left}
          x2={PADDING.left}
          y1={PADDING.top}
          y2={HEIGHT - PADDING.bottom}
        />
        <path
          d={path}
          fill="none"
          stroke="rgb(8 145 178)"
          strokeLinejoin="round"
          strokeWidth="3"
        />
        <text fill="rgb(71 85 105)" fontSize="12" x="8" y={PADDING.top + 4}>
          {formatCompact(positiveDirection === "down" ? minValue : maxValue)}{" "}
          {unit}
        </text>
        <text
          fill="rgb(71 85 105)"
          fontSize="12"
          x="8"
          y={HEIGHT - PADDING.bottom}
        >
          {formatCompact(positiveDirection === "down" ? maxValue : minValue)}{" "}
          {unit}
        </text>
        <text
          fill="rgb(71 85 105)"
          fontSize="12"
          textAnchor="middle"
          x={PADDING.left}
          y={HEIGHT - 12}
        >
          0
        </text>
        <text
          fill="rgb(71 85 105)"
          fontSize="12"
          textAnchor="end"
          x={WIDTH - PADDING.right}
          y={HEIGHT - 12}
        >
          x = {formatCompact(span)} {xUnit}
        </text>
      </svg>
      <figcaption className="mt-2 text-xs text-content-muted">
        {label}. Eixo horizontal em {xUnit}; valores positivos
        {positiveDirection === "down" ? " abaixo" : " acima"} do eixo.
      </figcaption>
    </figure>
  );
}

export function BeamDiagrams({ result }: { result: Str01CanonicalResult }) {
  const forceFactor = result.forceUnit === "kN" ? 1_000 : 1;
  const lengthFactor =
    result.lengthUnit === "mm" ? 0.001 : result.lengthUnit === "cm" ? 0.01 : 1;
  const shear = result.diagram.shear.map((point) => ({
    ...point,
    value: point.value / forceFactor,
    xMetres: point.xMetres / lengthFactor,
  }));
  const moment = result.diagram.moment.map((point) => ({
    ...point,
    value: point.value / forceFactor,
    xMetres: point.xMetres / lengthFactor,
  }));
  const momentUnit = result.forceUnit === "kN" ? "kN·m" : "N·m";
  const span = result.model.spanMetres / lengthFactor;

  return (
    <div className="space-y-5">
      <div
        aria-label="Rolagem do diagrama de esforço cortante"
        className="overflow-x-auto"
        role="region"
        tabIndex={0}
      >
        <DiagramChart
          id="str01-shear-diagram"
          label="Diagrama de esforço cortante V(x)"
          points={shear}
          positiveDirection="up"
          span={span}
          unit={result.forceUnit}
          xUnit={result.lengthUnit}
        />
      </div>
      <div
        aria-label="Rolagem do diagrama de momento fletor"
        className="overflow-x-auto"
        role="region"
        tabIndex={0}
      >
        <DiagramChart
          id="str01-moment-diagram"
          label="Diagrama de momento fletor M(x)"
          points={moment}
          positiveDirection="down"
          span={span}
          unit={momentUnit}
          xUnit={result.lengthUnit}
        />
        <p className="mt-2 text-xs text-content-muted">
          Convenção gráfica: momento positivo (+) representado abaixo do eixo.
        </p>
      </div>
    </div>
  );
}

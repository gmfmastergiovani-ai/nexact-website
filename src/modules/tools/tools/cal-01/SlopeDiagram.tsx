import type { Cal01CanonicalResult } from "./types";

export function SlopeDiagram({ result }: { result: Cal01CanonicalResult }) {
  const isDown = result.verticalMetres < 0;
  const direction =
    result.direction === "level"
      ? "trecho em nível"
      : isDown
        ? "trecho em descida"
        : "trecho em subida";
  const baseY = isDown ? 36 : 128;
  const endY = isDown ? 128 : 36;

  return (
    <figure className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <svg
        aria-labelledby="cal01-diagram-title cal01-diagram-description"
        className="h-auto w-full"
        role="img"
        viewBox="0 0 360 170"
      >
        <title id="cal01-diagram-title">Esquema geométrico da inclinação</title>
        <desc id="cal01-diagram-description">
          Triângulo retângulo ilustrativo, não desenhado em escala, mostrando H
          na horizontal, V na vertical e L na hipotenusa em {direction}.
        </desc>
        <path
          d={`M 42 ${baseY} H 318 V ${endY} Z`}
          fill="rgba(8, 145, 178, 0.10)"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="3"
        />
        <text fill="currentColor" fontSize="14" x="176" y={baseY + 24}>
          H
        </text>
        <text fill="currentColor" fontSize="14" x="326" y="86">
          V
        </text>
        <text fill="currentColor" fontSize="14" x="170" y="76">
          L
        </text>
        <text fill="currentColor" fontSize="13" x="50" y={baseY - 9}>
          θ
        </text>
      </svg>
      <figcaption className="mt-2 text-xs text-content-muted">
        Esquema não proporcional: {direction}. O sinal de V define o sentido.
      </figcaption>
    </figure>
  );
}

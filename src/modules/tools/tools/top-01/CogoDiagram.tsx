import type { Top01CanonicalResult } from "./types";

export function CogoDiagram({ result }: { result: Top01CanonicalResult }) {
  const magnitude = Math.max(
    Math.abs(result.deltaEastMetres),
    Math.abs(result.deltaNorthMetres),
    1,
  );
  const startX = 170;
  const startY = 110;
  const endX = startX + (result.deltaEastMetres / magnitude) * 85;
  const endY = startY - (result.deltaNorthMetres / magnitude) * 70;
  const coincident = result.distanceMetres === 0;

  return (
    <figure className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <svg
        aria-labelledby="top01-diagram-title top01-diagram-description"
        className="h-auto w-full text-content-primary"
        role="img"
        viewBox="0 0 340 190"
      >
        <title id="top01-diagram-title">Esquema plano do cálculo COGO</title>
        <desc id="top01-diagram-description">
          Esquema não cartográfico do ponto inicial ao ponto final, com Norte,
          delta E e delta N.{" "}
          {coincident
            ? "Os pontos coincidem."
            : "A seta indica a direção calculada."}
        </desc>
        <defs>
          <marker
            id="top01-arrow"
            markerHeight="7"
            markerWidth="7"
            orient="auto-start-reverse"
            refX="6"
            refY="3.5"
          >
            <path d="M 0 0 L 7 3.5 L 0 7 Z" fill="currentColor" />
          </marker>
        </defs>
        <path
          d="M 40 66 V 20 M 40 20 L 33 32 M 40 20 L 47 32"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2"
        />
        <text fill="currentColor" fontSize="13" x="34" y="16">
          N
        </text>
        {!coincident ? (
          <>
            <path
              d={`M ${startX} ${startY} L ${endX} ${startY} L ${endX} ${endY}`}
              fill="none"
              stroke="rgb(148 163 184)"
              strokeDasharray="5 4"
              strokeWidth="2"
            />
            <path
              d={`M ${startX} ${startY} L ${endX} ${endY}`}
              fill="none"
              markerEnd="url(#top01-arrow)"
              stroke="rgb(8 145 178)"
              strokeLinecap="round"
              strokeWidth="3"
            />
            <text
              fill="currentColor"
              fontSize="12"
              x={(startX + endX) / 2}
              y={startY + 18}
            >
              ΔE
            </text>
            <text
              fill="currentColor"
              fontSize="12"
              x={endX + 8}
              y={(startY + endY) / 2 + 18}
            >
              ΔN
            </text>
          </>
        ) : null}
        <circle cx={startX} cy={startY} fill="rgb(15 23 42)" r="5" />
        <text fill="currentColor" fontSize="12" x={startX - 12} y={startY + 20}>
          P1
        </text>
        {!coincident ? (
          <>
            <circle cx={endX} cy={endY} fill="rgb(8 145 178)" r="5" />
            <text fill="currentColor" fontSize="12" x={endX + 8} y={endY - 7}>
              P2
            </text>
          </>
        ) : null}
      </svg>
      <figcaption className="mt-2 text-xs text-content-muted">
        Esquema não cartográfico e sem CRS. Norte para cima; E/Leste para a
        direita.
      </figcaption>
    </figure>
  );
}

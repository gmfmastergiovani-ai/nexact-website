import { useId } from "react";

export function PipeSystemDiagram({
  accessoryLabels = [],
  insideDiameterMillimetres,
  sumK,
}: {
  accessoryLabels?: readonly string[];
  insideDiameterMillimetres?: number;
  sumK?: number;
}) {
  const instanceId = useId().replaceAll(":", "");
  const titleId = `flu03-diagram-title-${instanceId}`;
  const descriptionId = `flu03-diagram-description-${instanceId}`;
  const arrowId = `flu03-arrow-${instanceId}`;

  return (
    <figure
      aria-label="Esquema hidráulico rolável horizontalmente"
      className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
      tabIndex={0}
    >
      <svg
        aria-labelledby={`${titleId} ${descriptionId}`}
        className="h-auto min-w-[38rem]"
        role="img"
        viewBox="0 0 760 220"
      >
        <title id={titleId}>Esquema do trecho de tubulação e acessórios</title>
        <desc id={descriptionId}>
          O fluido entra à esquerda, percorre um tubo com diâmetro interno
          explícito, atravessa acessórios representados por K e sai à direita.
        </desc>
        <defs>
          <marker
            id={arrowId}
            markerHeight="8"
            markerWidth="8"
            orient="auto"
            refX="7"
            refY="4"
          >
            <path d="M0 0 L8 4 L0 8 Z" fill="#0369a1" />
          </marker>
        </defs>
        <rect
          fill="#e0f2fe"
          height="64"
          rx="32"
          stroke="#0369a1"
          strokeWidth="3"
          width="570"
          x="95"
          y="78"
        />
        <path
          d="M30 110 H720"
          markerEnd={`url(#${arrowId})`}
          stroke="#0369a1"
          strokeWidth="5"
        />
        <path
          d="M320 78 v64 M380 78 v64 M440 78 v64"
          stroke="#0f172a"
          strokeDasharray="7 5"
          strokeWidth="3"
        />
        <text fill="#0f172a" fontSize="16" fontWeight="700" x="30" y="58">
          Entrada
        </text>
        <text fill="#0f172a" fontSize="16" fontWeight="700" x="660" y="58">
          Saída
        </text>
        <text fill="#0f172a" fontSize="14" textAnchor="middle" x="380" y="42">
          {accessoryLabels.length === 0
            ? "Acessórios: nenhum item catalogado"
            : `${accessoryLabels.length} item(ns): ${accessoryLabels.slice(0, 2).join("; ")}${accessoryLabels.length > 2 ? "…" : ""}`}
        </text>
        <text fill="#0f172a" fontSize="14" textAnchor="middle" x="380" y="64">
          ΣK {sumK === undefined ? "—" : sumK.toLocaleString("pt-BR")}
        </text>
        <text fill="#0f172a" fontSize="16" textAnchor="middle" x="380" y="185">
          D interno{" "}
          {insideDiameterMillimetres === undefined
            ? "—"
            : `${insideDiameterMillimetres.toLocaleString("pt-BR", { maximumFractionDigits: 3 })} mm`}
        </text>
      </svg>
      <figcaption className="mt-2 text-sm text-content-secondary">
        Esquema conceitual, sem escala. DN/NPS não substituem o diâmetro interno
        usado no cálculo.
      </figcaption>
    </figure>
  );
}

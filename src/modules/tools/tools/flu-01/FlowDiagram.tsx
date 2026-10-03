import type { FlowState } from "./types";

export function FlowDiagram({ flow }: { flow?: FlowState }) {
  return (
    <figure className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-4">
      <svg
        aria-labelledby="flu01-flow-title flu01-flow-desc"
        className="min-w-[34rem]"
        role="img"
        viewBox="0 0 620 220"
      >
        <title id="flu01-flow-title">
          Esquema de continuidade em tubo circular
        </title>
        <desc id="flu01-flow-desc">
          Tubo com seção interna, direção da velocidade média e vazão
          volumétrica.
        </desc>
        <defs>
          <marker
            id="flu01-arrow"
            markerHeight="8"
            markerWidth="8"
            orient="auto"
            refX="7"
            refY="4"
          >
            <path d="M0,0 L8,4 L0,8 z" fill="#0891b2" />
          </marker>
        </defs>
        <path
          d="M120 65 H515 V155 H120"
          fill="#dbeafe"
          stroke="#0f172a"
          strokeWidth="3"
        />
        <ellipse
          cx="120"
          cy="110"
          fill="#bfdbfe"
          rx="42"
          ry="45"
          stroke="#0f172a"
          strokeWidth="3"
        />
        <ellipse
          cx="515"
          cy="110"
          fill="#bae6fd"
          rx="42"
          ry="45"
          stroke="#0f172a"
          strokeWidth="3"
        />
        <line
          markerEnd="url(#flu01-arrow)"
          stroke="#0891b2"
          strokeWidth="5"
          x1="220"
          x2="430"
          y1="110"
          y2="110"
        />
        <line
          stroke="#ef4444"
          strokeWidth="2"
          x1="120"
          x2="120"
          y1="67"
          y2="153"
        />
        <text fill="#0f172a" fontSize="16" textAnchor="middle" x="325" y="91">
          v média
        </text>
        <text fill="#0f172a" fontSize="16" textAnchor="middle" x="325" y="137">
          Q = A × v
        </text>
        <text fill="#991b1b" fontSize="15" x="48" y="114">
          D interno
        </text>
        <text fill="#475569" fontSize="14" textAnchor="middle" x="120" y="190">
          A = πD²/4
        </text>
      </svg>
      <figcaption className="mt-2 text-sm text-content-secondary">
        {flow
          ? `Estado canônico: Q=${flow.flowCubicMetresPerSecond} m³/s; v=${flow.velocityMetresPerSecond} m/s; A=${flow.areaSquareMetres} m².`
          : "O diâmetro representado é sempre interno/hidráulico; não é diâmetro nominal."}
      </figcaption>
    </figure>
  );
}

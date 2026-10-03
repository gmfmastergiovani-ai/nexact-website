export function HeadLossDiagram() {
  return (
    <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4">
      <svg
        aria-labelledby="flu02-diagram-title flu02-diagram-desc"
        className="h-auto w-full"
        role="img"
        viewBox="0 0 720 210"
      >
        <title id="flu02-diagram-title">
          Trecho de tubo usado no cálculo de perda de carga
        </title>
        <desc id="flu02-diagram-desc">
          Esquema da entrada, trecho de comprimento L e diâmetro interno D,
          rugosidade do material, perdas localizadas por K e saída.
        </desc>
        <defs>
          <marker
            id="flu02-arrow"
            markerHeight="8"
            markerWidth="8"
            orient="auto"
            refX="7"
            refY="4"
          >
            <path d="M0 0 L8 4 L0 8 Z" fill="#0891b2" />
          </marker>
        </defs>
        <rect fill="#e2e8f0" height="66" rx="12" width="560" x="80" y="72" />
        <rect fill="#ecfeff" height="42" width="560" x="80" y="84" />
        <path
          d="M28 105 H682"
          markerEnd="url(#flu02-arrow)"
          stroke="#0891b2"
          strokeWidth="5"
        />
        <path
          d="M310 82 q18 22 36 0 q18 22 36 0"
          fill="none"
          stroke="#f97316"
          strokeWidth="4"
        />
        <path
          d="M310 128 q18 -22 36 0 q18 -22 36 0"
          fill="none"
          stroke="#f97316"
          strokeWidth="4"
        />
        <line
          stroke="#334155"
          strokeWidth="2"
          x1="92"
          x2="628"
          y1="160"
          y2="160"
        />
        <line
          stroke="#334155"
          strokeWidth="2"
          x1="92"
          x2="92"
          y1="150"
          y2="170"
        />
        <line
          stroke="#334155"
          strokeWidth="2"
          x1="628"
          x2="628"
          y1="150"
          y2="170"
        />
        <text fill="#0f172a" fontSize="14" textAnchor="middle" x="360" y="187">
          Comprimento L
        </text>
        <text fill="#0f172a" fontSize="14" x="86" y="61">
          Entrada: Q ou v
        </text>
        <text fill="#0f172a" fontSize="14" textAnchor="middle" x="360" y="48">
          D interno · material · ε
        </text>
        <text fill="#0f172a" fontSize="14" textAnchor="middle" x="346" y="153">
          ΣK
        </text>
        <text fill="#0f172a" fontSize="14" textAnchor="end" x="638" y="61">
          Saída
        </text>
      </svg>
      <figcaption className="mt-2 text-sm text-content-secondary">
        Esquema conceitual; não representa linha piezométrica nem perfil
        hidráulico.
      </figcaption>
    </figure>
  );
}

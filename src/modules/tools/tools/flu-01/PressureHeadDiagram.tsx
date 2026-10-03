export function PressureHeadDiagram() {
  return (
    <figure className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-4">
      <svg
        aria-labelledby="flu01-head-title flu01-head-desc"
        className="min-w-[28rem]"
        role="img"
        viewBox="0 0 520 250"
      >
        <title id="flu01-head-title">Coluna estática de fluido</title>
        <desc id="flu01-head-desc">
          Coluna vertical com altura h relacionando pressão, massa específica e
          gravidade.
        </desc>
        <path
          d="M175 35 V205 H345 V35"
          fill="#dbeafe"
          stroke="#0f172a"
          strokeWidth="4"
        />
        <path d="M177 80 H343 V203 H177 Z" fill="#7dd3fc" />
        <line
          stroke="#ef4444"
          strokeWidth="2"
          x1="135"
          x2="135"
          y1="80"
          y2="203"
        />
        <path
          d="M128 90 L135 80 L142 90 M128 193 L135 203 L142 193"
          fill="none"
          stroke="#ef4444"
          strokeWidth="2"
        />
        <text fill="#991b1b" fontSize="18" x="105" y="147">
          h
        </text>
        <text fill="#0f172a" fontSize="18" textAnchor="middle" x="260" y="145">
          ρ
        </text>
        <text fill="#0f172a" fontSize="17" textAnchor="middle" x="260" y="230">
          p = ρ × g × h
        </text>
      </svg>
      <figcaption className="mt-2 text-sm text-content-secondary">
        Pressão e carga hidrostática entre níveis; este modelo não calcula perda
        de pressão nem perda de carga.
      </figcaption>
    </figure>
  );
}

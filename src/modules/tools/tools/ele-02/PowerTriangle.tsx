import type { Ele02CanonicalResult } from "./types";

export function PowerTriangle({ result }: { result: Ele02CanonicalResult }) {
  const magnitude = Math.max(
    Math.abs(result.activePowerWatts),
    Math.abs(result.reactivePowerVars),
    result.apparentPowerVoltAmperes,
    1,
  );
  const x = 36 + (176 * result.activePowerWatts) / magnitude;
  const qOffset = (84 * result.reactivePowerVars) / magnitude;
  const y = 110 - qOffset;
  const nature = result.reactivePowerVars < 0 ? "capacitiva" : "indutiva";
  const direction = result.reactivePowerVars < 0 ? "abaixo" : "acima";

  return (
    <figure className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <svg
        aria-label={`Triângulo de potências ${nature}: P no eixo horizontal, Q ${direction} do eixo e S na hipotenusa.`}
        className="h-auto w-full"
        role="img"
        viewBox="0 0 280 220"
      >
        <line
          stroke="#64748b"
          strokeWidth="2"
          x1="28"
          x2="252"
          y1="110"
          y2="110"
        />
        <line
          stroke="#64748b"
          strokeWidth="2"
          x1="36"
          x2="36"
          y1="20"
          y2="200"
        />
        <line
          stroke="#0e7490"
          strokeWidth="5"
          x1="36"
          x2={x}
          y1="110"
          y2="110"
        />
        <line stroke="#7c3aed" strokeWidth="5" x1={x} x2={x} y1="110" y2={y} />
        <line stroke="#dc2626" strokeWidth="5" x1="36" x2={x} y1="110" y2={y} />
        <circle cx={x} cy={y} fill="#dc2626" r="4" />
        <text
          fill="#0e7490"
          fontSize="13"
          fontWeight="700"
          x={(36 + x) / 2}
          y="132"
        >
          P
        </text>
        <text
          fill="#7c3aed"
          fontSize="13"
          fontWeight="700"
          x={x + 8}
          y={(110 + y) / 2}
        >
          Q
        </text>
        <text
          fill="#dc2626"
          fontSize="13"
          fontWeight="700"
          x={(36 + x) / 2 - 8}
          y={(110 + y) / 2 - 8}
        >
          S
        </text>
        <text fill="#475569" fontSize="11" x="42" y="28">
          Q positivo
        </text>
        <text fill="#475569" fontSize="11" x="42" y="195">
          Q negativo
        </text>
      </svg>
      <figcaption className="mt-2 text-sm text-content-secondary">
        P é a potência ativa; Q é positiva para carga indutiva e negativa para
        carga capacitiva; S é a potência aparente. O desenho preserva o sinal
        numérico de Q e de φ.
      </figcaption>
    </figure>
  );
}

import { formatEngineeringNumber } from "../../framework/precision";
import { getEle03Material } from "../ele-03/materials";
import type { Ele04CanonicalResult } from "./types";

export function SelectionDiagram({ result }: { result: Ele04CanonicalResult }) {
  if (!result.selection) return null;
  const selection = result.selection;
  const material = getEle03Material(result.material);
  const value = (number: number) =>
    formatEngineeringNumber(number, result.precision);

  return (
    <figure className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <svg
        aria-label={`Diagrama do circuito: fonte de ${value(result.nominalVoltageVolts)} volts, trecho físico de ${value(result.lengthMetres)} metros em ${material.label}, seção selecionada de ${value(selection.sectionSquareMillimetres)} milímetros quadrados, corrente de ${value(result.currentAmperes)} amperes, queda de ${value(selection.voltageDropVolts)} volts e tensão final de ${value(selection.loadVoltageVolts)} volts.`}
        className="h-auto w-full"
        role="img"
        viewBox="0 0 720 230"
      >
        <defs>
          <marker
            id="ele04-arrow"
            markerHeight="8"
            markerWidth="8"
            orient="auto"
            refX="7"
            refY="4"
          >
            <path d="M0,0 L8,4 L0,8 Z" fill="#2563eb" />
          </marker>
        </defs>
        <rect fill="#dbeafe" height="88" rx="12" width="140" x="28" y="66" />
        <text
          fill="#0f172a"
          fontSize="19"
          fontWeight="700"
          textAnchor="middle"
          x="98"
          y="100"
        >
          Fonte
        </text>
        <text fill="#1e3a8a" fontSize="15" textAnchor="middle" x="98" y="128">
          {value(result.nominalVoltageVolts)} V
        </text>
        <line
          markerEnd="url(#ele04-arrow)"
          stroke="#2563eb"
          strokeWidth="6"
          x1="170"
          x2="548"
          y1="110"
          y2="110"
        />
        <text
          fill="#0f172a"
          fontSize="16"
          fontWeight="700"
          textAnchor="middle"
          x="356"
          y="42"
        >
          {value(selection.sectionSquareMillimetres)} mm² ·{" "}
          {value(result.lengthMetres)} m
        </text>
        <text fill="#475569" fontSize="14" textAnchor="middle" x="356" y="68">
          {material.label} · I = {value(result.currentAmperes)} A
        </text>
        <text
          fill="#b91c1c"
          fontSize="16"
          fontWeight="700"
          textAnchor="middle"
          x="356"
          y="148"
        >
          ΔV = {value(selection.voltageDropVolts)} V (
          {value(selection.voltageDropPercent)}%)
        </text>
        <rect fill="#dcfce7" height="88" rx="12" width="140" x="552" y="66" />
        <text
          fill="#0f172a"
          fontSize="19"
          fontWeight="700"
          textAnchor="middle"
          x="622"
          y="100"
        >
          Carga
        </text>
        <text fill="#166534" fontSize="15" textAnchor="middle" x="622" y="128">
          {value(selection.loadVoltageVolts)} V
        </text>
      </svg>
      <figcaption className="mt-2 text-sm text-content-secondary">
        O comprimento é o trecho físico em um sentido. A seleção considera
        somente queda de tensão e a seção mínima opcional; as verificações
        pendentes permanecem identificadas na matriz.
      </figcaption>
    </figure>
  );
}

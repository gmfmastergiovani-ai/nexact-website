import type { DxfInspectionReport, DxfReportArtifact } from "./types";

const completenessLabels: Record<
  DxfInspectionReport["extents"]["calculatedCompleteness"],
  string
> = {
  complete: "completos",
  partial: "parciais",
  unavailable: "indisponíveis",
};

export function formatCad01Completeness(
  value: DxfInspectionReport["extents"]["calculatedCompleteness"],
) {
  return completenessLabels[value];
}

export function createCad01Summary(report: DxfInspectionReport) {
  return [
    `CAD-01 ${report.inspectorVersion}`,
    `Formato: ${report.format}`,
    `Versão DXF: ${report.version.code ?? "ausente"}${report.version.label ? ` — ${report.version.label}` : ""}`,
    `Unidades: ${report.units.label ?? "ausentes/desconhecidas"}`,
    `Entidades: ${report.counts.entities}`,
    `Layers: ${report.counts.layers}`,
    `Blocos: ${report.counts.blocks}`,
    `Entidades desconhecidas: ${report.counts.unknownEntities}`,
    `Extents calculados: ${formatCad01Completeness(report.extents.calculatedCompleteness)}`,
    `Diagnósticos: ${report.diagnostics.length}`,
  ].join("\n");
}

export function createCad01ReportArtifact(
  report: DxfInspectionReport,
): DxfReportArtifact {
  const entityLines = report.entityTypes.map(
    (entity) =>
      `- ${entity.type}: ${entity.count} (${entity.support === "interpreted" ? "interpretada" : entity.support === "partial" ? "parcial" : "desconhecida"})`,
  );
  const diagnosticLines = report.diagnostics.map(
    (diagnostic) =>
      `- [${diagnostic.severity.toUpperCase()}] ${diagnostic.code}: ${diagnostic.message}`,
  );
  const content = [
    createCad01Summary(report),
    "",
    "Subset interpretado: LINE, POINT, CIRCLE, ARC e LWPOLYLINE.",
    "Subset parcial: propriedades comuns/contagem para INSERT, POLYLINE, TEXT, MTEXT, HATCH, DIMENSION, ELLIPSE, SPLINE, SOLID, 3DFACE, ATTRIB e ATTDEF.",
    "O relatório não inclui nomes de arquivo, layers, blocos, textos, atributos ou coordenadas.",
    "",
    "Entidades:",
    ...entityLines,
    "",
    "Diagnósticos:",
    ...(diagnosticLines.length ? diagnosticLines : ["- Nenhum diagnóstico."]),
  ].join("\r\n");
  return {
    content,
    encoding: "utf-8",
    filename: "relatorio-cad-01.txt",
    mimeType: "text/plain;charset=utf-8",
  };
}

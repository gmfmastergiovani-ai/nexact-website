export type DxfDiagnosticSeverity = "error" | "info" | "warning";

export type DxfDiagnostic = {
  code: string;
  message: string;
  severity: DxfDiagnosticSeverity;
};

export type DxfBounds = {
  maxX: number;
  maxY: number;
  minX: number;
  minY: number;
};

export type DxfLayerReport = {
  aci?: number;
  entityCount: number;
  frozen?: boolean;
  linetype?: string;
  locked?: boolean;
  name: string;
  off?: boolean;
};

export type DxfBlockReport = {
  definitionEntities: number;
  insertions: number;
  name: string;
};

export type DxfEntitySupport = "interpreted" | "partial" | "unknown";

export type DxfEntityTypeReport = {
  count: number;
  support: DxfEntitySupport;
  type: string;
};

export type DxfVersionReport = {
  code?: string;
  label?: string;
  status: "absent" | "homologated" | "unvalidated" | "unknown";
};

export type DxfUnitsReport = {
  code?: number;
  label?: string;
  status: "absent" | "defined" | "undefined" | "unknown";
};

export type DxfInspectionReport = {
  blocks: readonly DxfBlockReport[];
  counts: {
    blocks: number;
    entities: number;
    groups: number;
    layers: number;
    unknownEntities: number;
  };
  diagnostics: readonly DxfDiagnostic[];
  entityTypes: readonly DxfEntityTypeReport[];
  extents: {
    calculated?: DxfBounds;
    calculatedCompleteness: "complete" | "partial" | "unavailable";
    declared?: DxfBounds;
    limits?: DxfBounds;
  };
  format: "DXF ASCII";
  inspectorVersion: string;
  layers: readonly DxfLayerReport[];
  sections: readonly string[];
  units: DxfUnitsReport;
  version: DxfVersionReport;
};

export type DxfInspectionResult =
  | { diagnostics: readonly DxfDiagnostic[]; ok: false }
  | { ok: true; report: DxfInspectionReport };

export type DxfReportArtifact = {
  content: string;
  encoding: "utf-8";
  filename: string;
  mimeType: string;
};

export type PointField =
  "description" | "east" | "elevation" | "id" | "ignore" | "north";

export type PointFormat = "ENZ" | "NEZ" | "PENZD" | "PNEZD";
export type PointDelimiter = "," | ";" | "\t" | " ";
export type DecimalSeparator = "," | ".";
export type DetectionConfidence = "ambiguous" | "high" | "medium";

export type CanonicalPoint = {
  description?: string;
  east: number;
  elevation: number;
  id?: string;
  north: number;
  sourceLine: number;
};

export type PointIssueCode =
  | "ambiguous-format"
  | "duplicate-id"
  | "empty-input"
  | "field-too-long"
  | "formula-id"
  | "ignored-line"
  | "invalid-column-count"
  | "invalid-number"
  | "line-too-long"
  | "missing-coordinate"
  | "processing-limit"
  | "too-large"
  | "too-many-lines"
  | "unknown-column";

export type PointIssue = {
  code: PointIssueCode;
  line?: number;
  message: string;
  severity: "error" | "warning";
};

export type DetectionResult = {
  columnCount: number;
  confidence: DetectionConfidence;
  decimal: DecimalSeparator;
  delimiter: PointDelimiter;
  formatCandidates: readonly PointFormat[];
  hasHeader: boolean;
  issues: readonly PointIssue[];
  mapping: readonly PointField[];
  preview: readonly (readonly string[])[];
};

export type ParserConfiguration = {
  decimal: DecimalSeparator;
  delimiter: PointDelimiter;
  hasHeader: boolean;
  mapping: readonly PointField[];
};

export type RejectedPointLine = {
  line: number;
  raw: string;
  reasons: readonly string[];
};

export type NormalizationResult = {
  issues: readonly PointIssue[];
  points: readonly CanonicalPoint[];
  rejected: readonly RejectedPointLine[];
  stats: {
    empty: number;
    invalid: number;
    total: number;
    valid: number;
  };
};

export type OutputConfiguration = {
  decimal: DecimalSeparator;
  delimiter: PointDelimiter;
  extension: "csv" | "txt";
  format: PointFormat;
  includeHeader: boolean;
  precision: number;
};

export type PointExportArtifact = {
  content: string;
  encoding: "utf-8";
  exported: number;
  extension: "csv" | "txt";
  filename: string;
  formulaCellsMitigated: number;
  mimeType: string;
  rejected: number;
};

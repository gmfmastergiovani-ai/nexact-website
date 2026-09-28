export const NXT_FRAMEWORK_VERSION = "1.0.0";
export const NXT_SHARE_STATE_VERSION = 1;
export const NXT_LOCAL_STATE_VERSION = 2;

export type ToolIssueCode =
  | "INPUT_INVALID"
  | "ASSUMPTION_REQUIRED"
  | "UNSUPPORTED"
  | "LIMIT_EXCEEDED"
  | "PROCESSING_FAILED"
  | "RESULT_WARNING";

export type ToolIssue = {
  code: ToolIssueCode;
  field?: string;
  message: string;
  severity: "error" | "warning";
};

export type CanonicalPrimitive = string | number | boolean | null;
export type CanonicalValue =
  | CanonicalPrimitive
  | readonly CanonicalPrimitive[]
  | Readonly<Record<string, CanonicalPrimitive>>;

export type ToolValueMap = Readonly<Record<string, CanonicalValue>>;

export type UnitDefinition = {
  dimension: string;
  factorToCanonical: number;
  label: string;
  offsetToCanonical?: number;
  symbol: string;
};

export type PrecisionDefinition = {
  default: number;
  maximum: number;
  minimum: number;
  rounding: "half-away-from-zero";
};

type BaseInputDefinition = {
  help?: string;
  id: string;
  label: string;
  required?: boolean;
  sensitive?: boolean;
  shareable?: boolean;
};

export type NumberInputDefinition = BaseInputDefinition & {
  canonicalUnit?: string;
  maximum?: number;
  minimum?: number;
  precision?: PrecisionDefinition;
  type: "number";
  units?: readonly UnitDefinition[];
};

export type TextInputDefinition = BaseInputDefinition & {
  allowedPattern?: string;
  maximumLength?: number;
  type: "text";
};

export type EnumInputDefinition = BaseInputDefinition & {
  options: readonly { label: string; value: string }[];
  type: "enum";
};

export type BooleanInputDefinition = BaseInputDefinition & {
  type: "boolean";
};

export type RepeatingRowsInputDefinition = BaseInputDefinition & {
  columns: readonly ToolInputDefinition[];
  maximumRows: number;
  type: "rows" | "table";
};

export type CoordinateInputDefinition = BaseInputDefinition & {
  axes: readonly ("x" | "y" | "z")[];
  crsRequired: boolean;
  type: "coordinate";
};

export type AngleInputDefinition = BaseInputDefinition & {
  formats: readonly ("decimal" | "dms" | "gon")[];
  type: "angle";
};

export type FileInputDefinition = BaseInputDefinition & {
  acceptedExtensions: readonly string[];
  maximumBytes: number;
  type: "file";
};

export type ToolInputDefinition =
  | NumberInputDefinition
  | TextInputDefinition
  | EnumInputDefinition
  | BooleanInputDefinition
  | RepeatingRowsInputDefinition
  | CoordinateInputDefinition
  | AngleInputDefinition
  | FileInputDefinition;

export type ToolResultField = {
  id: string;
  label: string;
  precision?: PrecisionDefinition;
  unit: string | null;
  value: CanonicalValue;
};

export type ToolCanonicalResult = {
  fields: readonly ToolResultField[];
  metadata?: Readonly<Record<string, CanonicalPrimitive>>;
  warnings: readonly ToolIssue[];
};

export type ToolPipelineFailure = {
  issues: readonly ToolIssue[];
  ok: false;
  stage: "parse" | "normalize" | "validate" | "process" | "format";
};

export type ToolPipelineSuccess<TCanonical, TFormatted> = {
  canonical: TCanonical;
  formatted: TFormatted;
  ok: true;
  warnings: readonly ToolIssue[];
};

export type ToolPipelineResult<TCanonical, TFormatted> =
  ToolPipelineFailure | ToolPipelineSuccess<TCanonical, TFormatted>;

export type ToolStageResult<T> =
  | { issues?: readonly ToolIssue[]; ok: true; value: T }
  | { issues: readonly ToolIssue[]; ok: false };

export type ToolPipelineDefinition<
  TRaw,
  TParsed,
  TNormalized,
  TCanonical,
  TFormatted,
> = {
  engineVersion: string;
  format: (canonical: TCanonical) => ToolStageResult<TFormatted>;
  frameworkVersion: typeof NXT_FRAMEWORK_VERSION;
  normalize: (parsed: TParsed) => ToolStageResult<TNormalized>;
  parse: (raw: TRaw) => ToolStageResult<TParsed>;
  process: (
    normalized: TNormalized,
  ) => ToolStageResult<TCanonical> | Promise<ToolStageResult<TCanonical>>;
  validate: (normalized: TNormalized) => ToolStageResult<TNormalized>;
};

export type ToolEngine<TRaw, TCanonical, TFormatted> = {
  engineVersion: string;
  frameworkVersion: typeof NXT_FRAMEWORK_VERSION;
  run: (raw: TRaw) => Promise<ToolPipelineResult<TCanonical, TFormatted>>;
};

export type ToolAction = "copy" | "clear" | "reset" | "share" | "export";

export type ExportFormat = "csv" | "json" | "txt";

export type ExportContract = {
  delimiter?: "," | ";" | "\t";
  encoding: "utf-8";
  extension: ExportFormat;
  format: ExportFormat;
  includeUnits: boolean;
};

export type ExportArtifact = {
  content: string;
  encoding: "utf-8";
  filename: string;
  mimeType: string;
};

export type ShareFieldContract = {
  id: string;
  sensitive: false;
  type: "boolean" | "number" | "string";
};

export type ShareContract = {
  fields: readonly ShareFieldContract[];
  maximumUrlLength: number;
  version: typeof NXT_SHARE_STATE_VERSION;
};

export type SimulatedFileDescriptor = {
  extension: string;
  name: string;
  size: number;
};

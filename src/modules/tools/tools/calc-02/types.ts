import type {
  AngleMode,
  CalculatorError,
  ExpressionNode,
} from "../calc-01/types";

export const CALC_02_MAX_FUNCTIONS = 6;
export const CALC_02_MAX_EXPRESSION_LENGTH = 256;
export const CALC_02_MAX_TOTAL_EXPRESSION_LENGTH = 1_536;
export const CALC_02_MAX_SAMPLES_PER_FUNCTION = 1_200;
export const CALC_02_MAX_TABLE_ROWS = 100;
export const CALC_02_MAX_ANALYSIS_RESULTS = 64;

export type GraphCalculusFailureCode =
  | "budget"
  | "discontinuity"
  | "domain"
  | "invalid-input"
  | "non-convergence"
  | "non-differentiable";

export type GraphTangentOverlay = {
  functionId: string;
  intercept: number;
  point: GraphPoint;
  slope: number;
};

export type GraphDerivativeResult =
  | {
      evaluationCount: number;
      functionId: string;
      h: number;
      method: "backward" | "central" | "forward";
      ok: true;
      point: GraphPoint;
      slope: number;
      tangent: GraphTangentOverlay;
      tolerance: number;
      warning?: string;
    }
  | {
      code: GraphCalculusFailureCode;
      evaluationCount: number;
      message: string;
      ok: false;
    };

export type GraphIntegralRegion = {
  points: readonly GraphPoint[];
  sign: "negative" | "positive";
};

export type GraphIntegralResult =
  | {
      absoluteTolerance: number;
      evaluationCount: number;
      functionId: string;
      interval: GraphAnalysisInterval;
      mode: "geometric" | "signed";
      ok: true;
      regions: readonly GraphIntegralRegion[];
      relativeTolerance: number;
      subdivisions: number;
      value: number;
    }
  | {
      code: GraphCalculusFailureCode;
      evaluationCount: number;
      message: string;
      ok: false;
    };

export type GraphAnalysisOperation =
  "zero" | "intersection" | "minimum" | "maximum";

export type GraphAnalysisInterval = {
  xMax: number;
  xMin: number;
};

export type GraphAnalysisPoint = GraphPoint & {
  functionIds: readonly string[];
  id: string;
  kind: GraphAnalysisOperation;
};

export type GraphAnalysisResult = {
  evaluationCount: number;
  interval: GraphAnalysisInterval;
  operation: GraphAnalysisOperation;
  points: readonly GraphAnalysisPoint[];
  truncated: boolean;
};

export type GraphViewport = {
  xMax: number;
  xMin: number;
  yMax: number;
  yMin: number;
};

export type GraphFunctionInput = {
  active: boolean;
  expression: string;
  id: string;
};

export type CompiledGraphFunction = {
  ast: ExpressionNode;
  expression: string;
  normalizedExpression: string;
};

export type GraphCompileResult =
  | { compiled: CompiledGraphFunction; ok: true }
  | { error: CalculatorError; ok: false };

export type GraphEvaluation =
  | { ok: true; value: number }
  | {
      code: "domain" | "non-finite";
      message: string;
      ok: false;
    };

export type GraphPoint = { x: number; y: number };

export type GraphSample = {
  discontinuities: number;
  domain: "complete" | "partial" | "empty";
  evaluationCount: number;
  segments: readonly (readonly GraphPoint[])[];
};

export type GraphSeries = GraphSample & {
  color: string;
  id: string;
  label: string;
};

export type GraphTableCell = {
  display: string;
  status: "value" | "domain" | "invalid";
  value: number | null;
};

export type GraphTableRow = {
  cells: readonly GraphTableCell[];
  x: number;
};

export type Calc02PersistedState = {
  angleMode: AngleMode;
  functions: readonly GraphFunctionInput[];
  version: 1;
  viewport: GraphViewport;
};

export type Calc02Engine = {
  analyzeDerivative: (
    compiled: CompiledGraphFunction,
    functionId: string,
    x: number,
    angleMode: AngleMode,
  ) => GraphDerivativeResult;
  analyzeExtrema: (
    compiled: CompiledGraphFunction,
    functionId: string,
    interval: GraphAnalysisInterval,
    angleMode: AngleMode,
    kind: "minimum" | "maximum",
  ) => GraphAnalysisResult;
  analyzeIntersection: (
    first: CompiledGraphFunction,
    firstId: string,
    second: CompiledGraphFunction,
    secondId: string,
    interval: GraphAnalysisInterval,
    angleMode: AngleMode,
  ) => GraphAnalysisResult;
  analyzeZeros: (
    compiled: CompiledGraphFunction,
    functionId: string,
    interval: GraphAnalysisInterval,
    angleMode: AngleMode,
  ) => GraphAnalysisResult;
  integrate: (
    compiled: CompiledGraphFunction,
    functionId: string,
    interval: GraphAnalysisInterval,
    angleMode: AngleMode,
    mode: "geometric" | "signed",
  ) => GraphIntegralResult;
  compile: (expression: string) => GraphCompileResult;
  evaluate: (
    compiled: CompiledGraphFunction,
    x: number,
    angleMode: AngleMode,
  ) => GraphEvaluation;
  sample: (
    compiled: CompiledGraphFunction,
    viewport: GraphViewport,
    angleMode: AngleMode,
    requestedSamples?: number,
  ) => GraphSample;
  table: (
    functions: readonly (CompiledGraphFunction | null)[],
    input: { angleMode: AngleMode; count: number; start: number; step: number },
  ) => readonly GraphTableRow[];
};

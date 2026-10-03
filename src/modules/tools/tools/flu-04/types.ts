import type { ToolIssue } from "../../framework/contracts";
import type { Flu02CanonicalResult } from "../flu-02/types";
import type { Flu03FormState } from "../flu-03/types";

export type Flu04CurvePoint = {
  readonly head: string;
  readonly id: string;
  readonly flow: string;
};

export type Flu04EfficiencyPoint = {
  readonly efficiencyPercent: string;
  readonly flow: string;
  readonly id: string;
};

export type Flu04FormState = {
  readonly curveFlowUnitId: string;
  readonly curveHeadUnitId: string;
  readonly efficiencyPoints: readonly Flu04EfficiencyPoint[];
  readonly elevationDifference: {
    readonly unitId: string;
    readonly value: string;
  };
  readonly pressureDifference: {
    readonly unitId: string;
    readonly value: string;
  };
  readonly pumpPoints: readonly Flu04CurvePoint[];
  readonly sampleCount: number;
  readonly system: Flu03FormState;
};

export type Flu04PumpPoint = {
  readonly flowCubicMetresPerSecond: number;
  readonly headMetres: number;
};

export type Flu04EfficiencyCanonicalPoint = {
  readonly efficiency: number;
  readonly flowCubicMetresPerSecond: number;
};

export type Flu04SystemSample = {
  readonly flowCubicMetresPerSecond: number;
  readonly hydraulic: Flu02CanonicalResult | null;
  readonly pumpHeadMetres: number;
  readonly systemHeadMetres: number | null;
  readonly transition: boolean;
};

export type Flu04OperatingPoint = {
  readonly efficiency: number | null;
  readonly flowCubicMetresPerSecond: number;
  readonly headMetres: number;
  readonly hydraulic: Flu02CanonicalResult | null;
  readonly hydraulicPowerWatts: number;
  readonly shaftPowerWatts: number | null;
};

export type Flu04CanonicalResult = {
  readonly efficiencyPoints: readonly Flu04EfficiencyCanonicalPoint[];
  readonly evaluationCount: number;
  readonly geometricHeadMetres: number;
  readonly intersections: readonly Flu04OperatingPoint[];
  readonly iterations: number;
  readonly pressureHeadMetres: number;
  readonly pumpPoints: readonly Flu04PumpPoint[];
  readonly samples: readonly Flu04SystemSample[];
  readonly staticHeadMetres: number;
  readonly status: "multiple" | "none" | "single";
  readonly transitionSamples: number;
};

export type Flu04FormattedResult = {
  readonly assumptions: readonly string[];
  readonly headline: string;
  readonly values: readonly { readonly label: string; readonly text: string }[];
};

export type Flu04ExecutionResult = {
  readonly canonical: Flu04CanonicalResult;
  readonly formatted: Flu04FormattedResult;
  readonly warnings: readonly ToolIssue[];
};

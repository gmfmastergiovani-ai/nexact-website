import type { FluidPresetId } from "../../integrations/fluids/fluid-properties";

export type Flu01Mode = "continuity" | "mass-flow" | "pressure-head";
export type ContinuityUnknown = "area" | "diameter" | "flow" | "velocity";
export type MassFlowUnknown = "density" | "mass-flow" | "volume-flow";
export type PressureHeadUnknown = "density" | "head" | "pressure";

export type RawValue = {
  readonly unitId: string;
  readonly value: string;
};

export type Geometry =
  | { readonly areaSquareMetres: number; readonly kind: "area" }
  | { readonly diameterMetres: number; readonly kind: "circular" };

export type FlowState = {
  readonly areaSquareMetres: number;
  readonly diameterMetres?: number;
  readonly flowCubicMetresPerSecond: number;
  readonly velocityMetresPerSecond: number;
};

export type Flu01FormState = {
  readonly area: RawValue;
  readonly continuityUnknown: ContinuityUnknown;
  readonly density: RawValue;
  readonly diameter: RawValue;
  readonly fluidPreset: FluidPresetId | "custom";
  readonly flow: RawValue;
  readonly geometryKind: "area" | "circular";
  readonly gravity: RawValue;
  readonly head: RawValue;
  readonly massFlow: RawValue;
  readonly massFlowUnknown: MassFlowUnknown;
  readonly mode: Flu01Mode;
  readonly precision: number;
  readonly pressure: RawValue;
  readonly pressureHeadUnknown: PressureHeadUnknown;
  readonly velocity: RawValue;
};

export type Flu01CanonicalResult = {
  readonly densityKilogramsPerCubicMetre?: number;
  readonly flowState?: FlowState;
  readonly formula: string;
  readonly gravityMetresPerSecondSquared?: number;
  readonly headMetres?: number;
  readonly massFlowKilogramsPerSecond?: number;
  readonly mode: Flu01Mode;
  readonly outputUnitId: string;
  readonly precision: number;
  readonly pressurePascals?: number;
  readonly solved: {
    readonly id: string;
    readonly value: number;
  };
  readonly volumeFlowCubicMetresPerSecond?: number;
};

export type Flu01FormattedResult = {
  readonly assumptions: readonly string[];
  readonly formula: string;
  readonly model: string;
  readonly primary: { readonly label: string; readonly text: string };
  readonly values: readonly { readonly label: string; readonly text: string }[];
};

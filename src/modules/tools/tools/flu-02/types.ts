import type { FluidPresetId } from "../../integrations/fluids/fluid-properties";
import type { PipeMaterial } from "../../integrations/fluids/pipe-materials";

export type Flu02FlowInput = "flow" | "velocity";
export type Flu02ViscosityKind = "dynamic" | "kinematic";
export type Flu02Regime = "laminar" | "transition" | "turbulent";
export type Flu02MaterialId = PipeMaterial["id"] | "custom";

export type Flu02RawValue = {
  readonly unitId: string;
  readonly value: string;
};

export type Flu02FormState = {
  readonly density: Flu02RawValue;
  readonly diameter: Flu02RawValue;
  readonly dynamicViscosity: Flu02RawValue;
  readonly flow: Flu02RawValue;
  readonly flowInput: Flu02FlowInput;
  readonly fluidPreset: FluidPresetId | "custom";
  readonly gravity: Flu02RawValue;
  readonly headOutputUnitId: string;
  readonly kinematicViscosity: Flu02RawValue;
  readonly length: Flu02RawValue;
  readonly localLossCoefficient: string;
  readonly material: Flu02MaterialId;
  readonly precision: number;
  readonly pressureOutputUnitId: string;
  readonly roughness: Flu02RawValue;
  readonly velocity: Flu02RawValue;
  readonly viscosityKind: Flu02ViscosityKind;
};

export type Flu02CanonicalResult = {
  readonly areaSquareMetres: number;
  readonly colebrookIterations: number | null;
  readonly densityKilogramsPerCubicMetre: number;
  readonly diameterMetres: number;
  readonly distributedHeadLossMetres: number | null;
  readonly dynamicViscosityPascalSeconds: number;
  readonly flowCubicMetresPerSecond: number;
  readonly frictionFactorDarcy: number | null;
  readonly frictionMethod:
    | "64/Re"
    | "Colebrook-White iterativo"
    | "indeterminado no regime transitório";
  readonly gravityMetresPerSecondSquared: number;
  readonly headLossGradient: number | null;
  readonly headOutputUnitId: string;
  readonly kinematicViscositySquareMetresPerSecond: number;
  readonly lengthMetres: number;
  readonly localHeadLossMetres: number;
  readonly localLossCoefficient: number;
  readonly precision: number;
  readonly pressureDropPascals: number | null;
  readonly pressureOutputUnitId: string;
  readonly regime: Flu02Regime;
  readonly relativeRoughness: number;
  readonly reynoldsNumber: number;
  readonly roughnessMetres: number;
  readonly totalHeadLossMetres: number | null;
  readonly velocityMetresPerSecond: number;
};

export type Flu02FormattedResult = {
  readonly assumptions: readonly string[];
  readonly formula: string;
  readonly method: string;
  readonly primary: { readonly label: string; readonly text: string };
  readonly values: readonly { readonly label: string; readonly text: string }[];
};

import type { PipeDimensionEntry } from "../../integrations/fluids/pipe-dimensions";
import type {
  Flu02CanonicalResult,
  Flu02FormState,
  Flu02MaterialId,
} from "../flu-02/types";

export type Flu03DimensionMode = "catalog" | "manual";
export type Flu03ManualDimensionKind = "inside" | "outside-wall";

export type Flu03AccessoryRow = {
  readonly catalogId: string | "manual";
  readonly id: string;
  readonly manualK: string;
  readonly manualLabel: string;
  readonly quantity: string;
};

export type Flu03FormState = {
  readonly accessories: readonly Flu03AccessoryRow[];
  readonly catalogEntryId: string;
  readonly comparisonEntryIds: readonly string[];
  readonly dimensionMode: Flu03DimensionMode;
  readonly hydraulic: Flu02FormState;
  readonly manualDimensionKind: Flu03ManualDimensionKind;
  readonly manualInsideDiameter: {
    readonly unitId: string;
    readonly value: string;
  };
  readonly manualOutsideDiameter: {
    readonly unitId: string;
    readonly value: string;
  };
  readonly manualWallThickness: {
    readonly unitId: string;
    readonly value: string;
  };
  readonly manualSumK: string;
  readonly material: Flu02MaterialId;
};

export type Flu03ResolvedDimension = {
  readonly catalogEntry?: PipeDimensionEntry;
  readonly insideDiameterMetres: number;
  readonly mode: Flu03DimensionMode;
  readonly outsideDiameterMetres?: number;
  readonly wallThicknessMetres?: number;
};

export type Flu03AccessoryResult = {
  readonly catalogId: string | "manual";
  readonly label: string;
  readonly quantity: number;
  readonly totalK: number;
  readonly unitK: number;
};

export type Flu03ComparisonResult = {
  readonly dimension: PipeDimensionEntry;
  readonly hydraulic: Flu02CanonicalResult;
};

export type Flu03CanonicalResult = {
  readonly accessories: readonly Flu03AccessoryResult[];
  readonly comparisons: readonly Flu03ComparisonResult[];
  readonly dimension: Flu03ResolvedDimension;
  readonly hydraulic: Flu02CanonicalResult;
  readonly manualSumK: number;
  readonly material: Flu02MaterialId;
  readonly segment: Flu03HydraulicSegmentContract;
  readonly sumK: number;
};

export type Flu03HydraulicSegmentContract = {
  readonly densityKilogramsPerCubicMetre: number;
  readonly dynamicViscosityPascalSeconds: number;
  readonly flowCubicMetresPerSecond: number;
  readonly insideDiameterMetres: number;
  readonly lengthMetres: number;
  readonly roughnessMetres: number;
  readonly sumK: number;
};

export type Flu03FormattedResult = {
  readonly assumptions: readonly string[];
  readonly primary: { readonly label: string; readonly text: string };
  readonly values: readonly { readonly label: string; readonly text: string }[];
};

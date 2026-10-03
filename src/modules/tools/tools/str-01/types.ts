export type Str01SupportType = "simply-supported" | "cantilever";
export type Str01LoadType = "point" | "uniform-full" | "uniform-partial";
export type Str01LengthUnitId = "mm" | "cm" | "m";
export type Str01ForceUnitId = "N" | "kN";
export type Str01DistributedLoadUnitId = "N/m" | "kN/m";

export type Str01RawInput = {
  distributedIntensity: string;
  distributedLoadUnit: Str01DistributedLoadUnitId | string;
  forceUnit: Str01ForceUnitId | string;
  lengthUnit: Str01LengthUnitId | string;
  loadEnd: string;
  loadStart: string;
  loadType: Str01LoadType | string;
  pointMagnitude: string;
  pointPosition: string;
  precision: number;
  span: string;
  supportType: Str01SupportType | string;
};

export type Str01FormState = Str01RawInput;

export type PointLoad = {
  magnitudeNewtons: number;
  positionMetres: number;
  type: "point";
};

export type UniformLoad = {
  endMetres: number;
  intensityNewtonsPerMetre: number;
  startMetres: number;
  type: "uniform";
};

export type Str01Load = PointLoad | UniformLoad;

export type Str01BeamModel = {
  loads: readonly Str01Load[];
  spanMetres: number;
  supportType: Str01SupportType;
};

export type Str01Reactions = {
  fixedMomentNewtonMetres: number | null;
  leftVerticalNewtons: number;
  rightVerticalNewtons: number | null;
};

export type Str01EquilibriumCheck = {
  forceResidualNewtons: number;
  forceToleranceNewtons: number;
  momentResidualNewtonMetres: number;
  momentToleranceNewtonMetres: number;
  passed: boolean;
};

export type Str01DiagramPoint = {
  side?: "left" | "right";
  value: number;
  xMetres: number;
};

export type Str01Extreme = {
  value: number;
  xMetres: number;
};

export type Str01CanonicalResult = {
  diagram: {
    moment: readonly Str01DiagramPoint[];
    shear: readonly Str01DiagramPoint[];
  };
  equilibrium: Str01EquilibriumCheck;
  extrema: {
    maximumMoment: Str01Extreme;
    maximumShear: Str01Extreme;
    minimumMoment: Str01Extreme;
    minimumShear: Str01Extreme;
  };
  forceUnit: Str01ForceUnitId;
  lengthUnit: Str01LengthUnitId;
  model: Str01BeamModel;
  precision: number;
  reactions: Str01Reactions;
};

export type Str01FormattedReaction = {
  label: string;
  value: string;
};

export type Str01FormattedResult = {
  equilibrium: {
    forceResidual: string;
    momentResidual: string;
    status: string;
  };
  extrema: {
    maximumMoment: string;
    maximumShear: string;
    minimumMoment: string;
    minimumShear: string;
  };
  momentUnit: "N·m" | "kN·m";
  reactions: readonly Str01FormattedReaction[];
  resultText: string;
  shearUnit: Str01ForceUnitId;
};

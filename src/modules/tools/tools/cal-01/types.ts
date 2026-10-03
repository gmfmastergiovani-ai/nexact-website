export type Cal01Mode =
  | "horizontal-vertical"
  | "horizontal-percent"
  | "horizontal-angle"
  | "horizontal-ratio"
  | "inclined-angle"
  | "inclined-vertical";

export type Cal01Direction = "up" | "down";

export type Cal01LengthUnitId = "mm" | "cm" | "m" | "km";

export type Cal01RawInput = {
  direction: Cal01Direction | string;
  firstValue: string;
  mode: Cal01Mode | string;
  precision: number;
  secondValue: string;
  unit: Cal01LengthUnitId | string;
};

export type Cal01CanonicalResult = {
  angleDegrees: number;
  direction: "level" | Cal01Direction;
  horizontalMetres: number;
  inclinedMetres: number;
  precision: number;
  ratioN: number | null;
  slopePercent: number;
  unit: Cal01LengthUnitId;
  verticalMetres: number;
};

export type Cal01FormattedResult = {
  angle: string;
  direction: string;
  horizontal: string;
  inclined: string;
  ratio: string;
  resultText: string;
  slope: string;
  vertical: string;
};

export type Cal01FormState = Cal01RawInput;

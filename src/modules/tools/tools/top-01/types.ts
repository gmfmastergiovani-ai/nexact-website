export type Top01Mode = "direct" | "inverse";
export type Top01AngleFormat = "decimal" | "dms";
export type Top01LengthUnitId = "mm" | "cm" | "m" | "km";

export type Top01RawInput = {
  angleFormat: Top01AngleFormat | string;
  azimuth: string;
  distance: string;
  endEast: string;
  endNorth: string;
  mode: Top01Mode | string;
  precision: number;
  startEast: string;
  startNorth: string;
  unit: Top01LengthUnitId | string;
};

export type Top01CanonicalResult = {
  azimuthDegrees: number;
  deltaEastMetres: number;
  deltaNorthMetres: number;
  distanceMetres: number;
  endEastMetres: number;
  endNorthMetres: number;
  mode: Top01Mode;
  precision: number;
  startEastMetres: number;
  startNorthMetres: number;
  unit: Top01LengthUnitId;
};

export type Top01FormattedResult = {
  azimuthDecimal: string;
  azimuthDms: string;
  deltaEast: string;
  deltaNorth: string;
  distance: string;
  endEast: string;
  endNorth: string;
  quadrant: string;
  resultText: string;
  startEast: string;
  startNorth: string;
  summary: string;
};

export type Top01FormState = Top01RawInput;

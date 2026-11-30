import type { EngineeringDimensionId } from "./matrix";

export type Con01RawInput = {
  dimension: EngineeringDimensionId | string;
  fromUnit: string;
  precision: number;
  toUnit: string;
  value: string;
};

export type Con01CanonicalResult = {
  canonicalValue: number;
  convertedValue: number;
  dimension: EngineeringDimensionId;
  fromUnit: string;
  precision: number;
  toUnit: string;
};

export type Con01FormattedResult = {
  formattedValue: string;
  resultText: string;
  unitName: string;
  unitSymbol: string;
};

export type Con01FormState = Con01RawInput;

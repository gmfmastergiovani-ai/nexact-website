import { getEngineeringDimension } from "./matrix";
import type { Con01FormState } from "./types";

export const defaultCon01State: Con01FormState = {
  dimension: "length",
  fromUnit: "m",
  precision: 2,
  toUnit: "cm",
  value: "",
};

export function stateForDimension(
  dimensionId: string,
  current: Con01FormState,
): Con01FormState {
  const dimension = getEngineeringDimension(dimensionId);
  if (!dimension) return current;
  return {
    ...current,
    dimension: dimension.id,
    fromUnit: dimension.defaultFromUnitId,
    toUnit: dimension.defaultToUnitId,
    value: "",
  };
}

export function swapConversionUnits(state: Con01FormState): Con01FormState {
  return {
    ...state,
    fromUnit: state.toUnit,
    toUnit: state.fromUnit,
  };
}

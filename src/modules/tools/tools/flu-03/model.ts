import { getPipeDimensionsForMaterial } from "../../integrations/fluids/pipe-dimensions";
import {
  freshDefaultFlu02State,
  withFlu02FluidPreset,
  withFlu02Material,
} from "../flu-02/model";
import type { Flu02MaterialId } from "../flu-02/types";
import type { Flu03AccessoryRow, Flu03FormState } from "./types";

export const FLU03_MAX_ACCESSORIES = 30;
export const FLU03_MAX_COMPARISONS = 3;

let accessorySequence = 0;

export function createFlu03Accessory(): Flu03AccessoryRow {
  accessorySequence += 1;
  return {
    catalogId: "elbow-long",
    id: `accessory-${accessorySequence}`,
    manualK: "0",
    manualLabel: "Acessório com K informado",
    quantity: "1",
  };
}

export function freshDefaultFlu03State(): Flu03FormState {
  return {
    accessories: [],
    catalogEntryId: "pvc-sch40-5",
    comparisonEntryIds: ["pvc-sch40-4", "pvc-sch40-6"],
    dimensionMode: "catalog",
    hydraulic: freshDefaultFlu02State(),
    manualDimensionKind: "outside-wall",
    manualInsideDiameter: { unitId: "mm", value: "100" },
    manualOutsideDiameter: { unitId: "mm", value: "110" },
    manualSumK: "0",
    manualWallThickness: { unitId: "mm", value: "5" },
    material: "pvc",
  };
}

export function withFlu03Material(
  state: Flu03FormState,
  material: Flu02MaterialId,
): Flu03FormState {
  const candidates = getPipeDimensionsForMaterial(material);
  const currentIsCompatible = candidates.some(
    (entry) => entry.id === state.catalogEntryId,
  );
  return {
    ...state,
    catalogEntryId:
      currentIsCompatible || candidates.length === 0
        ? state.catalogEntryId
        : candidates[0].id,
    comparisonEntryIds: [],
    hydraulic: withFlu02Material(state.hydraulic, material),
    material,
  };
}

export function withFlu03FluidPreset(
  state: Flu03FormState,
  preset: Flu03FormState["hydraulic"]["fluidPreset"],
): Flu03FormState {
  return {
    ...state,
    hydraulic: withFlu02FluidPreset(state.hydraulic, preset),
  };
}

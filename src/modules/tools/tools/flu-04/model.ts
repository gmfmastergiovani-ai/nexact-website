import { freshDefaultFlu03State } from "../flu-03/model";
import type {
  Flu04CurvePoint,
  Flu04EfficiencyPoint,
  Flu04FormState,
} from "./types";

export const FLU04_MAX_PUMP_POINTS = 20;
export const FLU04_MAX_EFFICIENCY_POINTS = 20;
export const FLU04_MIN_SAMPLES = 21;
export const FLU04_MAX_SAMPLES = 101;
export const FLU04_DEFAULT_SAMPLES = 61;
export const FLU04_MAX_EVALUATIONS = 512;
export const FLU04_MAX_ROOT_ITERATIONS = 64;
export const FLU04_HEAD_TOLERANCE_METRES = 1e-7;
export const FLU04_FLOW_RELATIVE_TOLERANCE = 1e-9;

export function createFlu04PumpPoint(
  id: string,
  flow = "",
  head = "",
): Flu04CurvePoint {
  return { flow, head, id };
}

export function createFlu04EfficiencyPoint(
  id: string,
  flow = "",
  efficiencyPercent = "",
): Flu04EfficiencyPoint {
  return { efficiencyPercent, flow, id };
}

export function nextFlu04RowId(
  prefix: "efficiency" | "pump",
  rows: readonly { readonly id: string }[],
) {
  let sequence = 1;
  while (rows.some((row) => row.id === `${prefix}-${sequence}`)) sequence += 1;
  return `${prefix}-${sequence}`;
}

export function freshDefaultFlu04State(): Flu04FormState {
  const system = freshDefaultFlu03State();
  return {
    curveFlowUnitId: "m3h",
    curveHeadUnitId: "m",
    efficiencyPoints: [],
    elevationDifference: { unitId: "m", value: "5" },
    pressureDifference: { unitId: "kpa", value: "0" },
    pumpPoints: [
      createFlu04PumpPoint("pump-1", "0", "30"),
      createFlu04PumpPoint("pump-2", "10", "27"),
      createFlu04PumpPoint("pump-3", "20", "20"),
      createFlu04PumpPoint("pump-4", "30", "0"),
    ],
    sampleCount: FLU04_DEFAULT_SAMPLES,
    system: {
      ...system,
      catalogEntryId: "pvc-sch40-8",
      comparisonEntryIds: [],
      hydraulic: {
        ...system.hydraulic,
        flow: { unitId: "m3s", value: "0.001" },
        length: { unitId: "m", value: "100" },
      },
    },
  };
}

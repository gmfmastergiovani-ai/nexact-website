import type { Top01FormState, Top01Mode } from "./types";

export const top01Modes: readonly { id: Top01Mode; label: string }[] = [
  { id: "direct", label: "COGO Direta" },
  { id: "inverse", label: "COGO Inversa" },
];

export const defaultTop01State: Top01FormState = {
  angleFormat: "decimal",
  azimuth: "",
  distance: "",
  endEast: "",
  endNorth: "",
  mode: "direct",
  precision: 3,
  startEast: "",
  startNorth: "",
  unit: "m",
};

export function clearTop01Values(state: Top01FormState): Top01FormState {
  return {
    ...state,
    azimuth: "",
    distance: "",
    endEast: "",
    endNorth: "",
    startEast: "",
    startNorth: "",
  };
}

export function stateForTop01Mode(
  mode: string,
  current: Top01FormState,
): Top01FormState {
  return top01Modes.some((candidate) => candidate.id === mode)
    ? clearTop01Values({ ...current, mode })
    : current;
}

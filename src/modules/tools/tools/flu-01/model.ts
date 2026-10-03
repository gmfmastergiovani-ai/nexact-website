import { getFluidProperties } from "../../integrations/fluids/fluid-properties";
import type { Flu01FormState } from "./types";

export const STANDARD_GRAVITY_METRES_PER_SECOND_SQUARED = 9.80665;

export const defaultFlu01State: Flu01FormState = {
  area: { value: "0,0078539816", unitId: "m2" },
  continuityUnknown: "velocity",
  density: { value: "998,2", unitId: "kgm3" },
  diameter: { value: "100", unitId: "mm" },
  fluidPreset: "water",
  flow: { value: "10", unitId: "ls" },
  geometryKind: "circular",
  gravity: { value: "9,80665", unitId: "ms2" },
  head: { value: "10", unitId: "m" },
  massFlow: { value: "9,982", unitId: "kgs" },
  massFlowUnknown: "mass-flow",
  mode: "continuity",
  precision: 4,
  pressure: { value: "100", unitId: "kpa" },
  pressureHeadUnknown: "pressure",
  velocity: { value: "1", unitId: "ms" },
};

export function freshDefaultFlu01State(): Flu01FormState {
  return {
    ...defaultFlu01State,
    area: { ...defaultFlu01State.area },
    density: { ...defaultFlu01State.density },
    diameter: { ...defaultFlu01State.diameter },
    flow: { ...defaultFlu01State.flow },
    gravity: { ...defaultFlu01State.gravity },
    head: { ...defaultFlu01State.head },
    massFlow: { ...defaultFlu01State.massFlow },
    pressure: { ...defaultFlu01State.pressure },
    velocity: { ...defaultFlu01State.velocity },
  };
}

export function withFluidPreset(
  state: Flu01FormState,
  preset: Flu01FormState["fluidPreset"],
) {
  if (preset === "custom") return { ...state, fluidPreset: preset };
  const fluid = getFluidProperties(preset);
  return {
    ...state,
    fluidPreset: preset,
    density: {
      unitId: "kgm3",
      value: String(fluid.densityKilogramsPerCubicMetre.value).replace(
        ".",
        ",",
      ),
    },
  };
}

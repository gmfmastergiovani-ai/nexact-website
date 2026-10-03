import { getFluidProperties } from "../../integrations/fluids/fluid-properties";
import {
  pipeMaterialCatalog,
  type PipeMaterial,
} from "../../integrations/fluids/pipe-materials";
import type { Flu02FormState, Flu02MaterialId } from "./types";

export const FLU02_STANDARD_GRAVITY = 9.80665;

export const defaultFlu02State: Flu02FormState = {
  density: { value: "998,2", unitId: "kgm3" },
  diameter: { value: "100", unitId: "mm" },
  dynamicViscosity: { value: "1,002", unitId: "mpas" },
  flow: { value: "10", unitId: "ls" },
  flowInput: "flow",
  fluidPreset: "water",
  gravity: { value: "9,80665", unitId: "ms2" },
  headOutputUnitId: "m",
  kinematicViscosity: { value: "1,004", unitId: "mm2s" },
  length: { value: "100", unitId: "m" },
  localLossCoefficient: "0",
  material: "pvc",
  precision: 4,
  pressureOutputUnitId: "kpa",
  roughness: { value: "0,001524", unitId: "mm" },
  velocity: { value: "1", unitId: "ms" },
  viscosityKind: "dynamic",
};

export function freshDefaultFlu02State(): Flu02FormState {
  return {
    ...defaultFlu02State,
    density: { ...defaultFlu02State.density },
    diameter: { ...defaultFlu02State.diameter },
    dynamicViscosity: { ...defaultFlu02State.dynamicViscosity },
    flow: { ...defaultFlu02State.flow },
    gravity: { ...defaultFlu02State.gravity },
    kinematicViscosity: { ...defaultFlu02State.kinematicViscosity },
    length: { ...defaultFlu02State.length },
    roughness: { ...defaultFlu02State.roughness },
    velocity: { ...defaultFlu02State.velocity },
  };
}

export function withFlu02FluidPreset(
  state: Flu02FormState,
  preset: Flu02FormState["fluidPreset"],
) {
  if (preset === "custom") return { ...state, fluidPreset: preset };
  const fluid = getFluidProperties(preset);
  const density = fluid.densityKilogramsPerCubicMetre.value;
  const dynamic = fluid.dynamicViscosityPascalSeconds?.value;
  return {
    ...state,
    fluidPreset: preset,
    viscosityKind: "dynamic" as const,
    density: { unitId: "kgm3", value: decimal(density) },
    dynamicViscosity: {
      unitId: "mpas",
      value: dynamic === undefined ? "" : decimal(dynamic * 1_000),
    },
    kinematicViscosity: {
      unitId: "mm2s",
      value:
        dynamic === undefined ? "" : decimal((dynamic / density) * 1_000_000),
    },
  } satisfies Flu02FormState;
}

export function withFlu02Material(
  state: Flu02FormState,
  materialId: Flu02MaterialId,
) {
  if (materialId === "custom") return { ...state, material: materialId };
  const material = pipeMaterialCatalog.find(
    (candidate) => candidate.id === materialId,
  );
  const roughness = materialRoughness(material);
  return {
    ...state,
    material: materialId,
    roughness: {
      unitId: "mm",
      value: roughness === undefined ? "" : decimal(roughness * 1_000),
    },
  } satisfies Flu02FormState;
}

export function materialRoughness(material?: PipeMaterial) {
  if (!material?.roughnessMetres) return undefined;
  return (
    (material.roughnessMetres.minimum + material.roughnessMetres.maximum) / 2
  );
}

function decimal(value: number) {
  return String(value).replace(".", ",");
}

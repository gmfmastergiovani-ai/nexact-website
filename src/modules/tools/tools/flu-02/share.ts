import {
  NXT_SHARE_STATE_VERSION,
  type ShareContract,
} from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { createShareUrl, parseShareUrl } from "../../framework/sharing";
import { fluidPropertiesCatalog } from "../../integrations/fluids/fluid-properties";
import { pipeMaterialCatalog } from "../../integrations/fluids/pipe-materials";
import type { Flu02FormState } from "./types";

const numericFields = new Set(["precision"]);

export const flu02ShareContract = {
  fields: [
    "fm",
    "fluid",
    "viscosityKind",
    "material",
    "precision",
    "flowValue",
    "flowUnit",
    "velocityValue",
    "velocityUnit",
    "diameterValue",
    "diameterUnit",
    "lengthValue",
    "lengthUnit",
    "densityValue",
    "densityUnit",
    "dynamicValue",
    "dynamicUnit",
    "kinematicValue",
    "kinematicUnit",
    "roughnessValue",
    "roughnessUnit",
    "localK",
    "gravityValue",
    "gravityUnit",
    "headUnit",
    "pressureUnit",
  ].map((id) => ({
    id,
    sensitive: false,
    type: numericFields.has(id) ? "number" : "string",
  })) as ShareContract["fields"],
  maximumUrlLength: 1_800,
  version: NXT_SHARE_STATE_VERSION,
} as const satisfies ShareContract;

function invalid() {
  return {
    ok: false as const,
    issues: [
      toolError(
        "INPUT_INVALID",
        "O estado compartilhado da perda de carga é inválido.",
      ),
    ],
  };
}

function validate(state: Flu02FormState) {
  const fluids = [...fluidPropertiesCatalog.map((fluid) => fluid.id), "custom"];
  const materials = [
    ...pipeMaterialCatalog.map((material) => material.id),
    "custom",
  ];
  if (
    !["flow", "velocity"].includes(state.flowInput) ||
    !fluids.includes(state.fluidPreset) ||
    !["dynamic", "kinematic"].includes(state.viscosityKind) ||
    !materials.includes(state.material) ||
    !Number.isInteger(state.precision) ||
    state.precision < 0 ||
    state.precision > 8
  ) {
    return invalid();
  }
  return { ok: true as const, value: state };
}

export function createFlu02ShareUrl(baseUrl: string, state: Flu02FormState) {
  const checked = validate(state);
  if (!checked.ok) return checked;
  return createShareUrl(
    baseUrl,
    {
      fm: state.flowInput,
      fluid: state.fluidPreset,
      viscosityKind: state.viscosityKind,
      material: state.material,
      precision: state.precision,
      flowValue: state.flow.value,
      flowUnit: state.flow.unitId,
      velocityValue: state.velocity.value,
      velocityUnit: state.velocity.unitId,
      diameterValue: state.diameter.value,
      diameterUnit: state.diameter.unitId,
      lengthValue: state.length.value,
      lengthUnit: state.length.unitId,
      densityValue: state.density.value,
      densityUnit: state.density.unitId,
      dynamicValue: state.dynamicViscosity.value,
      dynamicUnit: state.dynamicViscosity.unitId,
      kinematicValue: state.kinematicViscosity.value,
      kinematicUnit: state.kinematicViscosity.unitId,
      roughnessValue: state.roughness.value,
      roughnessUnit: state.roughness.unitId,
      localK: state.localLossCoefficient,
      gravityValue: state.gravity.value,
      gravityUnit: state.gravity.unitId,
      headUnit: state.headOutputUnitId,
      pressureUnit: state.pressureOutputUnitId,
    },
    flu02ShareContract,
  );
}

export function parseFlu02ShareUrl(url: string) {
  const parsed = parseShareUrl(url, flu02ShareContract);
  if (!parsed.ok) return parsed;
  const value = parsed.value;
  return validate({
    flowInput: String(value.fm) as Flu02FormState["flowInput"],
    fluidPreset: String(value.fluid) as Flu02FormState["fluidPreset"],
    viscosityKind: String(
      value.viscosityKind,
    ) as Flu02FormState["viscosityKind"],
    material: String(value.material) as Flu02FormState["material"],
    precision: Number(value.precision),
    flow: { value: String(value.flowValue), unitId: String(value.flowUnit) },
    velocity: {
      value: String(value.velocityValue),
      unitId: String(value.velocityUnit),
    },
    diameter: {
      value: String(value.diameterValue),
      unitId: String(value.diameterUnit),
    },
    length: {
      value: String(value.lengthValue),
      unitId: String(value.lengthUnit),
    },
    density: {
      value: String(value.densityValue),
      unitId: String(value.densityUnit),
    },
    dynamicViscosity: {
      value: String(value.dynamicValue),
      unitId: String(value.dynamicUnit),
    },
    kinematicViscosity: {
      value: String(value.kinematicValue),
      unitId: String(value.kinematicUnit),
    },
    roughness: {
      value: String(value.roughnessValue),
      unitId: String(value.roughnessUnit),
    },
    localLossCoefficient: String(value.localK),
    gravity: {
      value: String(value.gravityValue),
      unitId: String(value.gravityUnit),
    },
    headOutputUnitId: String(value.headUnit),
    pressureOutputUnitId: String(value.pressureUnit),
  });
}

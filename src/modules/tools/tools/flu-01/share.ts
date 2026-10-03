import {
  NXT_SHARE_STATE_VERSION,
  type ShareContract,
} from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { createShareUrl, parseShareUrl } from "../../framework/sharing";
import type { Flu01FormState } from "./types";

export const flu01ShareContract = {
  fields: [
    "mode",
    "cu",
    "mu",
    "phu",
    "gk",
    "fluid",
    "precision",
    "fv",
    "fu",
    "vv",
    "vu",
    "av",
    "au",
    "dv",
    "du",
    "mv",
    "muu",
    "rv",
    "ru",
    "pv",
    "pu",
    "hv",
    "hu",
    "gv",
    "gu",
  ].map((id) => ({
    id,
    sensitive: false,
    type: id === "precision" ? "number" : "string",
  })) as ShareContract["fields"],
  maximumUrlLength: 1600,
  version: NXT_SHARE_STATE_VERSION,
} as const satisfies ShareContract;

function invalid() {
  return {
    ok: false as const,
    issues: [
      toolError(
        "INPUT_INVALID",
        "O estado compartilhado do cálculo hidráulico é inválido.",
      ),
    ],
  };
}

function validate(state: Flu01FormState) {
  if (
    !["continuity", "mass-flow", "pressure-head"].includes(state.mode) ||
    !["area", "diameter", "flow", "velocity"].includes(
      state.continuityUnknown,
    ) ||
    !["density", "mass-flow", "volume-flow"].includes(state.massFlowUnknown) ||
    !["density", "head", "pressure"].includes(state.pressureHeadUnknown) ||
    !["area", "circular"].includes(state.geometryKind) ||
    !["water", "air-dry", "ethylene-glycol", "custom"].includes(
      state.fluidPreset,
    ) ||
    !Number.isInteger(state.precision) ||
    state.precision < 0 ||
    state.precision > 8
  )
    return invalid();
  return { ok: true as const, value: state };
}

export function createFlu01ShareUrl(baseUrl: string, state: Flu01FormState) {
  const checked = validate(state);
  if (!checked.ok) return checked;
  return createShareUrl(
    baseUrl,
    {
      mode: state.mode,
      cu: state.continuityUnknown,
      mu: state.massFlowUnknown,
      phu: state.pressureHeadUnknown,
      gk: state.geometryKind,
      fluid: state.fluidPreset,
      precision: state.precision,
      fv: state.flow.value,
      fu: state.flow.unitId,
      vv: state.velocity.value,
      vu: state.velocity.unitId,
      av: state.area.value,
      au: state.area.unitId,
      dv: state.diameter.value,
      du: state.diameter.unitId,
      mv: state.massFlow.value,
      muu: state.massFlow.unitId,
      rv: state.density.value,
      ru: state.density.unitId,
      pv: state.pressure.value,
      pu: state.pressure.unitId,
      hv: state.head.value,
      hu: state.head.unitId,
      gv: state.gravity.value,
      gu: state.gravity.unitId,
    },
    flu01ShareContract,
  );
}

export function parseFlu01ShareUrl(url: string) {
  const parsed = parseShareUrl(url, flu01ShareContract);
  if (!parsed.ok) return parsed;
  const value = parsed.value;
  return validate({
    mode: String(value.mode) as Flu01FormState["mode"],
    continuityUnknown: String(value.cu) as Flu01FormState["continuityUnknown"],
    massFlowUnknown: String(value.mu) as Flu01FormState["massFlowUnknown"],
    pressureHeadUnknown: String(
      value.phu,
    ) as Flu01FormState["pressureHeadUnknown"],
    geometryKind: String(value.gk) as Flu01FormState["geometryKind"],
    fluidPreset: String(value.fluid) as Flu01FormState["fluidPreset"],
    precision: Number(value.precision),
    flow: { value: String(value.fv), unitId: String(value.fu) },
    velocity: { value: String(value.vv), unitId: String(value.vu) },
    area: { value: String(value.av), unitId: String(value.au) },
    diameter: { value: String(value.dv), unitId: String(value.du) },
    massFlow: { value: String(value.mv), unitId: String(value.muu) },
    density: { value: String(value.rv), unitId: String(value.ru) },
    pressure: { value: String(value.pv), unitId: String(value.pu) },
    head: { value: String(value.hv), unitId: String(value.hu) },
    gravity: { value: String(value.gv), unitId: String(value.gu) },
  });
}

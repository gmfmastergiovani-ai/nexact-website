import {
  NXT_SHARE_STATE_VERSION,
  type ShareContract,
} from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { createShareUrl, parseShareUrl } from "../../framework/sharing";
import type {
  Ele03CurrentSource,
  Ele03FormState,
  Ele03MaterialId,
  Ele03System,
} from "./types";

export const ele03ShareContract = {
  fields: [
    { id: "system", sensitive: false, type: "string" },
    { id: "source", sensitive: false, type: "string" },
    { id: "material", sensitive: false, type: "string" },
    { id: "precision", sensitive: false, type: "number" },
    { id: "vv", sensitive: false, type: "string" },
    { id: "vu", sensitive: false, type: "string" },
    { id: "iv", sensitive: false, type: "string" },
    { id: "iu", sensitive: false, type: "string" },
    { id: "pv", sensitive: false, type: "string" },
    { id: "pu", sensitive: false, type: "string" },
    { id: "lv", sensitive: false, type: "string" },
    { id: "lu", sensitive: false, type: "string" },
    { id: "section", sensitive: false, type: "string" },
    { id: "pf", sensitive: false, type: "string" },
    { id: "temp", sensitive: false, type: "string" },
  ],
  maximumUrlLength: 900,
  version: NXT_SHARE_STATE_VERSION,
} as const satisfies ShareContract;

function invalidState() {
  return {
    issues: [
      toolError(
        "INPUT_INVALID",
        "O estado compartilhado da queda de tensão é inválido.",
      ),
    ],
    ok: false as const,
  };
}

function validateShape(state: Ele03FormState) {
  if (
    !["dc", "single-phase", "three-phase-balanced"].includes(state.system) ||
    !["direct", "active-power"].includes(state.currentSource) ||
    !["copper", "aluminum"].includes(state.material) ||
    !["v", "kv", "mv", "uv"].includes(state.voltage.unitId ?? "") ||
    !["a", "ka", "ma", "ua"].includes(state.current.unitId ?? "") ||
    !["w", "kw", "mw"].includes(state.activePower.unitId ?? "") ||
    !["m", "km"].includes(state.length.unitId ?? "") ||
    !Number.isInteger(state.precision) ||
    state.precision < 0 ||
    state.precision > 8
  ) {
    return invalidState();
  }
  return { ok: true as const, value: state };
}

export function createEle03ShareUrl(baseUrl: string, state: Ele03FormState) {
  const validated = validateShape(state);
  if (!validated.ok) return validated;
  return createShareUrl(
    baseUrl,
    {
      iu: state.current.unitId ?? "",
      iv: state.current.value,
      lu: state.length.unitId ?? "",
      lv: state.length.value,
      material: state.material,
      pf: state.powerFactor,
      precision: state.precision,
      pu: state.activePower.unitId ?? "",
      pv: state.activePower.value,
      section: state.sectionSquareMillimetres,
      source: state.currentSource,
      system: state.system,
      temp: state.temperatureCelsius,
      vu: state.voltage.unitId ?? "",
      vv: state.voltage.value,
    },
    ele03ShareContract,
  );
}

export function parseEle03ShareUrl(url: string) {
  const parsed = parseShareUrl(url, ele03ShareContract);
  if (!parsed.ok) return parsed;
  const candidate: Ele03FormState = {
    activePower: {
      unitId: String(parsed.value.pu ?? ""),
      value: String(parsed.value.pv ?? ""),
    },
    current: {
      unitId: String(parsed.value.iu ?? ""),
      value: String(parsed.value.iv ?? ""),
    },
    currentSource: String(parsed.value.source ?? "") as Ele03CurrentSource,
    length: {
      unitId: String(parsed.value.lu ?? ""),
      value: String(parsed.value.lv ?? ""),
    },
    material: String(parsed.value.material ?? "") as Ele03MaterialId,
    powerFactor: String(parsed.value.pf ?? ""),
    precision: Number(parsed.value.precision),
    sectionSquareMillimetres: String(parsed.value.section ?? ""),
    system: String(parsed.value.system ?? "") as Ele03System,
    temperatureCelsius: String(parsed.value.temp ?? ""),
    voltage: {
      unitId: String(parsed.value.vu ?? ""),
      value: String(parsed.value.vv ?? ""),
    },
  };
  return validateShape(candidate);
}

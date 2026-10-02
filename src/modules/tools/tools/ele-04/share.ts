import {
  NXT_SHARE_STATE_VERSION,
  type ShareContract,
} from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { createShareUrl, parseShareUrl } from "../../framework/sharing";
import type {
  Ele03CurrentSource,
  Ele03MaterialId,
  Ele03System,
} from "../ele-03/types";
import type { Ele04FormState } from "./types";

export const ele04ShareContract = {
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
    { id: "pf", sensitive: false, type: "string" },
    { id: "temp", sensitive: false, type: "string" },
    { id: "limit", sensitive: false, type: "string" },
    { id: "minimum", sensitive: false, type: "string" },
    { id: "manual", sensitive: false, type: "string" },
  ],
  maximumUrlLength: 950,
  version: NXT_SHARE_STATE_VERSION,
} as const satisfies ShareContract;

function invalidState() {
  return {
    issues: [
      toolError(
        "INPUT_INVALID",
        "O estado compartilhado da seleção de seção é inválido.",
      ),
    ],
    ok: false as const,
  };
}

function validateShape(state: Ele04FormState) {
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

export function createEle04ShareUrl(baseUrl: string, state: Ele04FormState) {
  const validated = validateShape(state);
  if (!validated.ok) return validated;
  return createShareUrl(
    baseUrl,
    {
      iu: state.current.unitId ?? "",
      iv: state.current.value,
      limit: state.maximumVoltageDropPercent,
      lu: state.length.unitId ?? "",
      lv: state.length.value,
      manual: state.manualSectionSquareMillimetres,
      material: state.material,
      minimum: state.minimumSectionSquareMillimetres,
      pf: state.powerFactor,
      precision: state.precision,
      pu: state.activePower.unitId ?? "",
      pv: state.activePower.value,
      source: state.currentSource,
      system: state.system,
      temp: state.temperatureCelsius,
      vu: state.voltage.unitId ?? "",
      vv: state.voltage.value,
    },
    ele04ShareContract,
  );
}

export function parseEle04ShareUrl(url: string) {
  const parsed = parseShareUrl(url, ele04ShareContract);
  if (!parsed.ok) return parsed;
  const candidate: Ele04FormState = {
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
    manualSectionSquareMillimetres: String(parsed.value.manual ?? ""),
    material: String(parsed.value.material ?? "") as Ele03MaterialId,
    maximumVoltageDropPercent: String(parsed.value.limit ?? ""),
    minimumSectionSquareMillimetres: String(parsed.value.minimum ?? ""),
    powerFactor: String(parsed.value.pf ?? ""),
    precision: Number(parsed.value.precision),
    system: String(parsed.value.system ?? "") as Ele03System,
    temperatureCelsius: String(parsed.value.temp ?? ""),
    voltage: {
      unitId: String(parsed.value.vu ?? ""),
      value: String(parsed.value.vv ?? ""),
    },
  };
  return validateShape(candidate);
}

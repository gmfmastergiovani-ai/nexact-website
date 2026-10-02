import {
  NXT_SHARE_STATE_VERSION,
  type ShareContract,
} from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { parsePtBrScientificNumber } from "../../framework/parsing";
import { createShareUrl, parseShareUrl } from "../../framework/sharing";
import { getElectricalUnit } from "../ele-01/matrix";
import { getEle02KnownSet, isEle02KnownSet } from "./model";
import type {
  Ele02FormState,
  Ele02LoadNature,
  Ele02PowerScale,
  Ele02System,
} from "./types";

export const ele02ShareContract = {
  fields: [
    { id: "system", sensitive: false, type: "string" },
    { id: "known", sensitive: false, type: "string" },
    { id: "nature", sensitive: false, type: "string" },
    { id: "scale", sensitive: false, type: "string" },
    { id: "precision", sensitive: false, type: "number" },
    { id: "vv", sensitive: false, type: "string" },
    { id: "vu", sensitive: false, type: "string" },
    { id: "iv", sensitive: false, type: "string" },
    { id: "iu", sensitive: false, type: "string" },
    { id: "pv", sensitive: false, type: "string" },
    { id: "pu", sensitive: false, type: "string" },
    { id: "sv", sensitive: false, type: "string" },
    { id: "su", sensitive: false, type: "string" },
    { id: "pf", sensitive: false, type: "string" },
  ],
  maximumUrlLength: 800,
  version: NXT_SHARE_STATE_VERSION,
} as const satisfies ShareContract;

function invalidState() {
  return {
    issues: [
      toolError(
        "INPUT_INVALID",
        "O estado compartilhado do cálculo CA é inválido.",
      ),
    ],
    ok: false as const,
  };
}

function validateShareState(state: Ele02FormState) {
  if (
    (state.system !== "single-phase" &&
      state.system !== "three-phase-balanced") ||
    (state.loadNature !== "inductive" && state.loadNature !== "capacitive") ||
    !["base", "kilo", "mega"].includes(state.powerScale) ||
    !Number.isInteger(state.precision) ||
    state.precision < 0 ||
    state.precision > 8
  ) {
    return invalidState();
  }
  try {
    for (const field of getEle02KnownSet(state.knownSet).fields) {
      const value = state.values[field.id];
      if (!value || !parsePtBrScientificNumber(value.value).ok)
        throw new Error("number");
      if ("quantityId" in field)
        getElectricalUnit(field.quantityId, value.unitId ?? "");
    }
  } catch {
    return invalidState();
  }
  return { ok: true as const, value: state };
}

export function createEle02ShareUrl(baseUrl: string, state: Ele02FormState) {
  const validated = validateShareState(state);
  if (!validated.ok) return validated;
  return createShareUrl(
    baseUrl,
    {
      iu: state.values.current?.unitId ?? "",
      iv: state.values.current?.value ?? "",
      known: state.knownSet,
      nature: state.loadNature,
      pf: state.values.powerFactor?.value ?? "",
      precision: state.precision,
      pu: state.values.activePower?.unitId ?? "",
      pv: state.values.activePower?.value ?? "",
      scale: state.powerScale,
      su: state.values.apparentPower?.unitId ?? "",
      sv: state.values.apparentPower?.value ?? "",
      system: state.system,
      vu: state.values.voltage?.unitId ?? "",
      vv: state.values.voltage?.value ?? "",
    },
    ele02ShareContract,
  );
}

export function parseEle02ShareUrl(url: string) {
  const parsed = parseShareUrl(url, ele02ShareContract);
  if (!parsed.ok) return parsed;
  const knownSet = String(parsed.value.known ?? "");
  if (!isEle02KnownSet(knownSet)) return invalidState();
  const candidate: Ele02FormState = {
    knownSet,
    loadNature: String(parsed.value.nature ?? "") as Ele02LoadNature,
    powerScale: String(parsed.value.scale ?? "") as Ele02PowerScale,
    precision: Number(parsed.value.precision),
    system: String(parsed.value.system ?? "") as Ele02System,
    values: {
      activePower: {
        unitId: String(parsed.value.pu ?? ""),
        value: String(parsed.value.pv ?? ""),
      },
      apparentPower: {
        unitId: String(parsed.value.su ?? ""),
        value: String(parsed.value.sv ?? ""),
      },
      current: {
        unitId: String(parsed.value.iu ?? ""),
        value: String(parsed.value.iv ?? ""),
      },
      powerFactor: { value: String(parsed.value.pf ?? "") },
      voltage: {
        unitId: String(parsed.value.vu ?? ""),
        value: String(parsed.value.vv ?? ""),
      },
    },
  };
  return validateShareState(candidate);
}

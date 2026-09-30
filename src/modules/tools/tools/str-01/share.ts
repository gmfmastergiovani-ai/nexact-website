import {
  NXT_SHARE_STATE_VERSION,
  type ShareContract,
} from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { parsePtBrNumber } from "../../framework/parsing";
import { createShareUrl, parseShareUrl } from "../../framework/sharing";
import { isStr01LoadType, isStr01SupportType } from "./model";
import type { Str01FormState } from "./types";
import {
  getStr01DistributedLoadUnit,
  getStr01ForceUnit,
  getStr01LengthUnit,
} from "./units";

export const str01ShareContract = {
  fields: [
    { id: "support", sensitive: false, type: "string" },
    { id: "load", sensitive: false, type: "string" },
    { id: "L", sensitive: false, type: "string" },
    { id: "P", sensitive: false, type: "string" },
    { id: "x", sensitive: false, type: "string" },
    { id: "w", sensitive: false, type: "string" },
    { id: "a", sensitive: false, type: "string" },
    { id: "b", sensitive: false, type: "string" },
    { id: "lu", sensitive: false, type: "string" },
    { id: "fu", sensitive: false, type: "string" },
    { id: "wu", sensitive: false, type: "string" },
    { id: "precision", sensitive: false, type: "number" },
  ],
  maximumUrlLength: 900,
  version: NXT_SHARE_STATE_VERSION,
} as const satisfies ShareContract;

function requiredNumber(value: string) {
  return parsePtBrNumber(value).ok;
}

function validateShareState(state: Str01FormState) {
  const commonValid =
    isStr01SupportType(state.supportType) &&
    isStr01LoadType(state.loadType) &&
    getStr01LengthUnit(state.lengthUnit) &&
    getStr01ForceUnit(state.forceUnit) &&
    getStr01DistributedLoadUnit(state.distributedLoadUnit) &&
    requiredNumber(state.span) &&
    Number.isInteger(state.precision) &&
    state.precision >= 0 &&
    state.precision <= 8;
  const loadValid =
    state.loadType === "point"
      ? requiredNumber(state.pointMagnitude) &&
        requiredNumber(state.pointPosition)
      : requiredNumber(state.distributedIntensity) &&
        (state.loadType === "uniform-full" ||
          (requiredNumber(state.loadStart) && requiredNumber(state.loadEnd)));
  if (!commonValid || !loadValid) {
    return {
      issues: [
        toolError(
          "INPUT_INVALID",
          "O estado compartilhado da análise estrutural é inválido.",
        ),
      ],
      ok: false as const,
    };
  }
  return { ok: true as const, value: state };
}

export function createStr01ShareUrl(baseUrl: string, state: Str01FormState) {
  const validated = validateShareState(state);
  if (!validated.ok) return validated;
  return createShareUrl(
    baseUrl,
    {
      L: state.span,
      P: state.pointMagnitude,
      a: state.loadStart,
      b: state.loadEnd,
      fu: state.forceUnit,
      load: state.loadType,
      lu: state.lengthUnit,
      precision: state.precision,
      support: state.supportType,
      w: state.distributedIntensity,
      wu: state.distributedLoadUnit,
      x: state.pointPosition,
    },
    str01ShareContract,
  );
}

export function parseStr01ShareUrl(url: string) {
  const parsed = parseShareUrl(url, str01ShareContract);
  if (!parsed.ok) return parsed;
  const candidate: Str01FormState = {
    distributedIntensity: String(parsed.value.w ?? ""),
    distributedLoadUnit: String(parsed.value.wu ?? ""),
    forceUnit: String(parsed.value.fu ?? ""),
    lengthUnit: String(parsed.value.lu ?? ""),
    loadEnd: String(parsed.value.b ?? ""),
    loadStart: String(parsed.value.a ?? ""),
    loadType: String(parsed.value.load ?? ""),
    pointMagnitude: String(parsed.value.P ?? ""),
    pointPosition: String(parsed.value.x ?? ""),
    precision: Number(parsed.value.precision),
    span: String(parsed.value.L ?? ""),
    supportType: String(parsed.value.support ?? ""),
  };
  return validateShareState(candidate);
}

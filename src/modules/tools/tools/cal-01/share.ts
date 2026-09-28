import {
  NXT_SHARE_STATE_VERSION,
  type ShareContract,
} from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { parsePtBrNumber } from "../../framework/parsing";
import { createShareUrl, parseShareUrl } from "../../framework/sharing";
import { getCal01Mode } from "./model";
import type { Cal01FormState } from "./types";
import { getCal01LengthUnit } from "./units";

export const cal01ShareContract = {
  fields: [
    { id: "mode", sensitive: false, type: "string" },
    { id: "a", sensitive: false, type: "string" },
    { id: "b", sensitive: false, type: "string" },
    { id: "unit", sensitive: false, type: "string" },
    { id: "direction", sensitive: false, type: "string" },
    { id: "precision", sensitive: false, type: "number" },
  ],
  maximumUrlLength: 500,
  version: NXT_SHARE_STATE_VERSION,
} as const satisfies ShareContract;

function validateShareState(state: Cal01FormState) {
  const first = parsePtBrNumber(state.firstValue, "firstValue");
  const second = parsePtBrNumber(state.secondValue, "secondValue");
  if (
    !getCal01Mode(state.mode) ||
    !getCal01LengthUnit(state.unit) ||
    !first.ok ||
    !second.ok ||
    !["up", "down"].includes(state.direction) ||
    !Number.isInteger(state.precision) ||
    state.precision < 0 ||
    state.precision > 8
  ) {
    return {
      issues: [
        toolError(
          "INPUT_INVALID",
          "O estado compartilhado da calculadora é inválido.",
        ),
      ],
      ok: false as const,
    };
  }
  return { ok: true as const, value: state };
}

export function createCal01ShareUrl(baseUrl: string, state: Cal01FormState) {
  const validated = validateShareState(state);
  if (!validated.ok) return validated;
  return createShareUrl(
    baseUrl,
    {
      a: state.firstValue,
      b: state.secondValue,
      direction: state.direction,
      mode: state.mode,
      precision: state.precision,
      unit: state.unit,
    },
    cal01ShareContract,
  );
}

export function parseCal01ShareUrl(url: string) {
  const parsed = parseShareUrl(url, cal01ShareContract);
  if (!parsed.ok) return parsed;
  const candidate: Cal01FormState = {
    direction: String(parsed.value.direction ?? ""),
    firstValue: String(parsed.value.a ?? ""),
    mode: String(parsed.value.mode ?? ""),
    precision: Number(parsed.value.precision),
    secondValue: String(parsed.value.b ?? ""),
    unit: String(parsed.value.unit ?? ""),
  };
  return validateShareState(candidate);
}

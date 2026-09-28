import {
  NXT_SHARE_STATE_VERSION,
  type ShareContract,
} from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { parsePtBrNumber } from "../../framework/parsing";
import { createShareUrl, parseShareUrl } from "../../framework/sharing";
import { getEngineeringDimension, getEngineeringUnit } from "./matrix";
import type { Con01FormState } from "./types";

export const con01ShareContract = {
  fields: [
    { id: "dimension", sensitive: false, type: "string" },
    { id: "amount", sensitive: false, type: "string" },
    { id: "from", sensitive: false, type: "string" },
    { id: "to", sensitive: false, type: "string" },
    { id: "precision", sensitive: false, type: "number" },
  ],
  maximumUrlLength: 500,
  version: NXT_SHARE_STATE_VERSION,
} as const satisfies ShareContract;

function validateShareState(state: Con01FormState) {
  const dimension = getEngineeringDimension(state.dimension);
  const amount = parsePtBrNumber(state.value, "value");
  if (
    !dimension ||
    !amount.ok ||
    !getEngineeringUnit(dimension, state.fromUnit) ||
    !getEngineeringUnit(dimension, state.toUnit) ||
    !Number.isInteger(state.precision) ||
    state.precision < 0 ||
    state.precision > 8
  ) {
    return {
      issues: [
        toolError(
          "INPUT_INVALID",
          "O estado compartilhado do conversor é inválido.",
        ),
      ],
      ok: false as const,
    };
  }
  return { ok: true as const, value: state };
}

export function createCon01ShareUrl(baseUrl: string, state: Con01FormState) {
  const validated = validateShareState(state);
  if (!validated.ok) return validated;
  return createShareUrl(
    baseUrl,
    {
      amount: state.value,
      dimension: state.dimension,
      from: state.fromUnit,
      precision: state.precision,
      to: state.toUnit,
    },
    con01ShareContract,
  );
}

export function parseCon01ShareUrl(url: string) {
  const parsed = parseShareUrl(url, con01ShareContract);
  if (!parsed.ok) return parsed;
  const candidate: Con01FormState = {
    dimension: String(parsed.value.dimension ?? ""),
    fromUnit: String(parsed.value.from ?? ""),
    precision: Number(parsed.value.precision),
    toUnit: String(parsed.value.to ?? ""),
    value: String(parsed.value.amount ?? ""),
  };
  return validateShareState(candidate);
}

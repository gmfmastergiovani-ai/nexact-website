import {
  NXT_SHARE_STATE_VERSION,
  type ShareContract,
} from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { createShareUrl, parseShareUrl } from "../../framework/sharing";
import { defaultTop01State, top01Modes } from "./model";
import type { Top01FormState } from "./types";
import { getTop01LengthUnit } from "./units";

export const top01ShareContract = {
  fields: [
    { id: "mode", sensitive: false, type: "string" },
    { id: "angle", sensitive: false, type: "string" },
    { id: "unit", sensitive: false, type: "string" },
    { id: "precision", sensitive: false, type: "number" },
  ],
  maximumUrlLength: 300,
  version: NXT_SHARE_STATE_VERSION,
} as const satisfies ShareContract;

function validateConfiguration(state: Top01FormState) {
  if (
    !top01Modes.some((mode) => mode.id === state.mode) ||
    !["decimal", "dms"].includes(state.angleFormat) ||
    !getTop01LengthUnit(state.unit) ||
    !Number.isInteger(state.precision) ||
    state.precision < 0 ||
    state.precision > 8
  ) {
    return {
      issues: [
        toolError(
          "INPUT_INVALID",
          "A configuração compartilhada do COGO é inválida.",
        ),
      ],
      ok: false as const,
    };
  }
  return { ok: true as const, value: state };
}

export function createTop01ShareUrl(baseUrl: string, state: Top01FormState) {
  const validated = validateConfiguration(state);
  if (!validated.ok) return validated;
  return createShareUrl(
    baseUrl,
    {
      angle: state.angleFormat,
      mode: state.mode,
      precision: state.precision,
      unit: state.unit,
    },
    top01ShareContract,
  );
}

export function parseTop01ShareUrl(url: string) {
  const parsed = parseShareUrl(url, top01ShareContract);
  if (!parsed.ok) return parsed;
  const candidate: Top01FormState = {
    ...defaultTop01State,
    angleFormat: String(parsed.value.angle ?? ""),
    mode: String(parsed.value.mode ?? ""),
    precision: Number(parsed.value.precision),
    unit: String(parsed.value.unit ?? ""),
  };
  return validateConfiguration(candidate);
}

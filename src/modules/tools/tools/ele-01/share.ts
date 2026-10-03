import {
  NXT_SHARE_STATE_VERSION,
  type ShareContract,
} from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { parsePtBrScientificNumber } from "../../framework/parsing";
import { createShareUrl, parseShareUrl } from "../../framework/sharing";
import { getElectricalUnit } from "./matrix";
import {
  getElectricalCalculationModel,
  isElectricalCalculationModelId,
  isElectricalQuantityId,
} from "./model";
import type { Ele01FormState, Ele01Mode } from "./types";

export const ele01ShareContract = {
  fields: [
    { id: "mode", sensitive: false, type: "string" },
    { id: "quantity", sensitive: false, type: "string" },
    { id: "amount", sensitive: false, type: "string" },
    { id: "from", sensitive: false, type: "string" },
    { id: "to", sensitive: false, type: "string" },
    { id: "model", sensitive: false, type: "string" },
    { id: "vv", sensitive: false, type: "string" },
    { id: "vu", sensitive: false, type: "string" },
    { id: "iv", sensitive: false, type: "string" },
    { id: "iu", sensitive: false, type: "string" },
    { id: "rv", sensitive: false, type: "string" },
    { id: "ru", sensitive: false, type: "string" },
    { id: "out", sensitive: false, type: "string" },
    { id: "precision", sensitive: false, type: "number" },
  ],
  maximumUrlLength: 800,
  version: NXT_SHARE_STATE_VERSION,
} as const satisfies ShareContract;

function validNumber(value: string) {
  return parsePtBrScientificNumber(value).ok;
}

function validateShareState(state: Ele01FormState) {
  const modeValid = state.mode === "converter" || state.mode === "calculator";
  if (
    !modeValid ||
    !Number.isInteger(state.precision) ||
    state.precision < 0 ||
    state.precision > 8
  ) {
    return {
      issues: [
        toolError(
          "INPUT_INVALID",
          "O estado compartilhado da ferramenta elétrica é inválido.",
        ),
      ],
      ok: false as const,
    };
  }
  try {
    if (state.mode === "converter") {
      getElectricalUnit(state.quantityId, state.fromUnitId);
      getElectricalUnit(state.quantityId, state.toUnitId);
      if (!validNumber(state.conversionValue)) throw new Error("number");
    } else {
      const model = getElectricalCalculationModel(state.modelId);
      getElectricalUnit(model.resultQuantityId, state.resultUnitId);
      for (const field of model.fields) {
        const candidate = state.calculationValues[field.id];
        getElectricalUnit(field.quantityId, candidate.unitId);
        if (!validNumber(candidate.value)) throw new Error("number");
      }
    }
  } catch {
    return {
      issues: [
        toolError(
          "INPUT_INVALID",
          "O estado compartilhado da ferramenta elétrica é inválido.",
        ),
      ],
      ok: false as const,
    };
  }
  return { ok: true as const, value: state };
}

export function createEle01ShareUrl(baseUrl: string, state: Ele01FormState) {
  const validated = validateShareState(state);
  if (!validated.ok) return validated;
  return createShareUrl(
    baseUrl,
    {
      amount: state.conversionValue,
      from: state.fromUnitId,
      iu: state.calculationValues.current.unitId,
      iv: state.calculationValues.current.value,
      mode: state.mode,
      model: state.modelId,
      out: state.resultUnitId,
      precision: state.precision,
      quantity: state.quantityId,
      ru: state.calculationValues.resistance.unitId,
      rv: state.calculationValues.resistance.value,
      to: state.toUnitId,
      vu: state.calculationValues.voltage.unitId,
      vv: state.calculationValues.voltage.value,
    },
    ele01ShareContract,
  );
}

export function parseEle01ShareUrl(url: string) {
  const parsed = parseShareUrl(url, ele01ShareContract);
  if (!parsed.ok) return parsed;
  const quantity = String(parsed.value.quantity ?? "");
  const model = String(parsed.value.model ?? "");
  if (
    !isElectricalQuantityId(quantity) ||
    !isElectricalCalculationModelId(model)
  ) {
    return {
      issues: [
        toolError(
          "INPUT_INVALID",
          "O estado compartilhado da ferramenta elétrica é inválido.",
        ),
      ],
      ok: false as const,
    };
  }
  const candidate: Ele01FormState = {
    calculationValues: {
      current: {
        unitId: String(parsed.value.iu ?? ""),
        value: String(parsed.value.iv ?? ""),
      },
      resistance: {
        unitId: String(parsed.value.ru ?? ""),
        value: String(parsed.value.rv ?? ""),
      },
      voltage: {
        unitId: String(parsed.value.vu ?? ""),
        value: String(parsed.value.vv ?? ""),
      },
    },
    conversionValue: String(parsed.value.amount ?? ""),
    fromUnitId: String(parsed.value.from ?? ""),
    mode: String(parsed.value.mode ?? "") as Ele01Mode,
    modelId: model,
    precision: Number(parsed.value.precision),
    quantityId: quantity,
    resultUnitId: String(parsed.value.out ?? ""),
    toUnitId: String(parsed.value.to ?? ""),
  };
  return validateShareState(candidate);
}

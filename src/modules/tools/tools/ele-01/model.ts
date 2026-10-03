import { getElectricalQuantity } from "./matrix";
import type {
  ElectricalCalculationModel,
  ElectricalCalculationModelId,
  ElectricalCalculationVariableId,
  ElectricalQuantityId,
  Ele01FormState,
} from "./types";

const OHM_ASSUMPTION =
  "Relação ideal entre grandezas escalares, sem modelar temperatura, tolerância ou comportamento não ôhmico.";
const POWER_ASSUMPTION =
  "Potência ativa em corrente contínua ou carga puramente resistiva. Não representa potência aparente ou reativa em corrente alternada.";

export const ELECTRICAL_CALCULATION_MODELS = [
  {
    id: "ohm-voltage",
    label: "Calcular tensão",
    formula: "V = R × I",
    resultQuantityId: "voltage",
    fields: [
      { id: "resistance", label: "Resistência (R)", quantityId: "resistance" },
      { id: "current", label: "Corrente (I)", quantityId: "current" },
    ],
    assumption: OHM_ASSUMPTION,
  },
  {
    id: "ohm-current",
    label: "Calcular corrente",
    formula: "I = V ÷ R",
    resultQuantityId: "current",
    fields: [
      { id: "voltage", label: "Tensão (V)", quantityId: "voltage" },
      { id: "resistance", label: "Resistência (R)", quantityId: "resistance" },
    ],
    assumption: OHM_ASSUMPTION,
  },
  {
    id: "ohm-resistance",
    label: "Calcular resistência",
    formula: "R = V ÷ I",
    resultQuantityId: "resistance",
    fields: [
      { id: "voltage", label: "Tensão (V)", quantityId: "voltage" },
      { id: "current", label: "Corrente (I)", quantityId: "current" },
    ],
    assumption: OHM_ASSUMPTION,
  },
  {
    id: "power-voltage-current",
    label: "Potência por tensão e corrente",
    formula: "P = V × I",
    resultQuantityId: "active-power",
    fields: [
      { id: "voltage", label: "Tensão (V)", quantityId: "voltage" },
      { id: "current", label: "Corrente (I)", quantityId: "current" },
    ],
    assumption: POWER_ASSUMPTION,
  },
  {
    id: "power-current-resistance",
    label: "Potência por corrente e resistência",
    formula: "P = I² × R",
    resultQuantityId: "active-power",
    fields: [
      { id: "current", label: "Corrente (I)", quantityId: "current" },
      { id: "resistance", label: "Resistência (R)", quantityId: "resistance" },
    ],
    assumption: POWER_ASSUMPTION,
  },
  {
    id: "power-voltage-resistance",
    label: "Potência por tensão e resistência",
    formula: "P = V² ÷ R",
    resultQuantityId: "active-power",
    fields: [
      { id: "voltage", label: "Tensão (V)", quantityId: "voltage" },
      { id: "resistance", label: "Resistência (R)", quantityId: "resistance" },
    ],
    assumption: POWER_ASSUMPTION,
  },
] as const satisfies readonly ElectricalCalculationModel[];

export function getElectricalCalculationModel(
  modelId: ElectricalCalculationModelId,
): ElectricalCalculationModel {
  const model = ELECTRICAL_CALCULATION_MODELS.find(
    (candidate) => candidate.id === modelId,
  );
  if (!model) throw new Error("Relação elétrica não reconhecida.");
  return model;
}

export function getDefaultUnitId(
  variableId: ElectricalCalculationVariableId,
): string {
  return getElectricalQuantity(variableId).canonicalUnitId;
}

export const defaultEle01State: Ele01FormState = {
  calculationValues: {
    current: { unitId: "a", value: "10" },
    resistance: { unitId: "ohm", value: "22" },
    voltage: { unitId: "v", value: "220" },
  },
  conversionValue: "1000",
  fromUnitId: "w",
  mode: "converter",
  modelId: "power-voltage-current",
  precision: 2,
  quantityId: "active-power",
  resultUnitId: "kw",
  toUnitId: "kw",
};

export function stateForElectricalQuantity(
  quantityId: ElectricalQuantityId,
  current: Ele01FormState,
): Ele01FormState {
  const quantity = getElectricalQuantity(quantityId);
  return {
    ...current,
    fromUnitId: quantity.units[0].id,
    quantityId,
    toUnitId: quantity.units[Math.min(1, quantity.units.length - 1)].id,
  };
}

export function stateForCalculationModel(
  modelId: ElectricalCalculationModelId,
  current: Ele01FormState,
): Ele01FormState {
  const model = getElectricalCalculationModel(modelId);
  return {
    ...current,
    modelId,
    resultUnitId: getElectricalQuantity(model.resultQuantityId).canonicalUnitId,
  };
}

export function isElectricalQuantityId(
  value: string,
): value is ElectricalQuantityId {
  try {
    getElectricalQuantity(value as ElectricalQuantityId);
    return true;
  } catch {
    return false;
  }
}

export function isElectricalCalculationModelId(
  value: string,
): value is ElectricalCalculationModelId {
  return ELECTRICAL_CALCULATION_MODELS.some((model) => model.id === value);
}

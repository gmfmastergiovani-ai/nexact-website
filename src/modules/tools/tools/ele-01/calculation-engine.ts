import { NXT_FRAMEWORK_VERSION } from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { parsePtBrScientificNumber } from "../../framework/parsing";
import { createToolEngine } from "../../framework/pipeline";
import {
  clampPrecision,
  formatEngineeringNumber,
} from "../../framework/precision";
import { fromCanonicalUnit, toCanonicalUnit } from "../../framework/units";
import { getElectricalQuantity, getElectricalUnit } from "./matrix";
import { getElectricalCalculationModel } from "./model";
import type {
  ElectricalCalculationCanonicalResult,
  ElectricalCalculationFormattedResult,
  ElectricalCalculationRawInput,
  ElectricalCalculationVariableId,
} from "./types";

type ParsedInput = Omit<ElectricalCalculationRawInput, "values"> & {
  values: Partial<
    Record<ElectricalCalculationVariableId, { value: number; unitId: string }>
  >;
};

function frameworkUnit(
  quantityId: ElectricalCalculationVariableId | "active-power",
  unitId: string,
) {
  const quantity = getElectricalQuantity(quantityId);
  const unit = getElectricalUnit(quantityId, unitId);
  return {
    dimension: quantity.dimension,
    factorToCanonical: unit.factorToCanonical,
    label: unit.name,
    symbol: unit.symbol,
  };
}

function calculate(
  modelId: ElectricalCalculationRawInput["modelId"],
  values: Record<string, number>,
) {
  switch (modelId) {
    case "ohm-voltage":
      return values.resistance * values.current;
    case "ohm-current":
      return values.voltage / values.resistance;
    case "ohm-resistance":
      return values.voltage / values.current;
    case "power-voltage-current":
      return values.voltage * values.current;
    case "power-current-resistance":
      return values.current ** 2 * values.resistance;
    case "power-voltage-resistance":
      return values.voltage ** 2 / values.resistance;
  }
}

export const ele01CalculationEngine = createToolEngine<
  ElectricalCalculationRawInput,
  ParsedInput,
  ParsedInput,
  ElectricalCalculationCanonicalResult,
  ElectricalCalculationFormattedResult
>({
  engineVersion: "ele-01-calculation.1.0.0",
  frameworkVersion: NXT_FRAMEWORK_VERSION,
  parse: (raw) => {
    const model = getElectricalCalculationModel(raw.modelId);
    const values: ParsedInput["values"] = {};
    for (const field of model.fields) {
      const candidate = raw.values[field.id];
      if (!candidate) {
        return {
          issues: [
            toolError(
              "INPUT_INVALID",
              `Informe ${field.label.toLowerCase()}.`,
              field.id,
            ),
          ],
          ok: false,
        };
      }
      const parsed = parsePtBrScientificNumber(candidate.value, field.id);
      if (!parsed.ok) return { issues: parsed.issues, ok: false };
      values[field.id] = {
        unitId: candidate.unitId,
        value: parsed.value.value,
      };
    }
    return { ok: true, value: { ...raw, values } };
  },
  normalize: (parsed) => ({ ok: true, value: parsed }),
  validate: (input) => {
    const model = getElectricalCalculationModel(input.modelId);
    if (
      !Number.isInteger(input.precision) ||
      input.precision < 0 ||
      input.precision > 8
    ) {
      return {
        issues: [
          toolError(
            "INPUT_INVALID",
            "A precisão deve ficar entre 0 e 8 casas.",
            "precision",
          ),
        ],
        ok: false,
      };
    }
    try {
      getElectricalUnit(model.resultQuantityId, input.resultUnitId);
      for (const field of model.fields) {
        const candidate = input.values[field.id];
        if (!candidate) throw new Error("missing");
        getElectricalUnit(field.quantityId, candidate.unitId);
        if (candidate.value < 0) {
          return {
            issues: [
              toolError(
                "INPUT_INVALID",
                "Use magnitudes iguais ou maiores que zero.",
                field.id,
              ),
            ],
            ok: false,
          };
        }
      }
    } catch {
      return {
        issues: [
          toolError(
            "UNSUPPORTED",
            "Unidade incompatível com a relação selecionada.",
          ),
        ],
        ok: false,
      };
    }
    const divisor =
      input.modelId === "ohm-current" ||
      input.modelId === "power-voltage-resistance"
        ? input.values.resistance
        : input.modelId === "ohm-resistance"
          ? input.values.current
          : undefined;
    if (divisor?.value === 0) {
      return {
        issues: [
          toolError(
            "INPUT_INVALID",
            "O divisor deve ser maior que zero.",
            input.modelId === "ohm-resistance" ? "current" : "resistance",
          ),
        ],
        ok: false,
      };
    }
    return { ok: true, value: input };
  },
  process: (input) => {
    const model = getElectricalCalculationModel(input.modelId);
    const canonicalValues: Record<string, number> = {};
    for (const field of model.fields) {
      const candidate = input.values[field.id]!;
      canonicalValues[field.id] = toCanonicalUnit(
        candidate.value,
        frameworkUnit(field.quantityId, candidate.unitId),
      );
    }
    const canonicalValue = calculate(input.modelId, canonicalValues);
    const value = fromCanonicalUnit(
      canonicalValue,
      frameworkUnit(model.resultQuantityId, input.resultUnitId),
    );
    if (!Number.isFinite(canonicalValue) || !Number.isFinite(value)) {
      return {
        issues: [
          toolError(
            "INPUT_INVALID",
            "Resultado fora da faixa numérica suportada.",
          ),
        ],
        ok: false,
      };
    }
    if (
      Object.values(canonicalValues).every((item) => item !== 0) &&
      (canonicalValue === 0 || value === 0)
    ) {
      return {
        issues: [
          toolError(
            "INPUT_INVALID",
            "Resultado pequeno demais para ser representado.",
          ),
        ],
        ok: false,
      };
    }
    return {
      ok: true,
      value: {
        canonicalValue,
        modelId: input.modelId,
        precision: clampPrecision(input.precision),
        resultUnitId: input.resultUnitId,
        value,
      },
    };
  },
  format: (canonical) => {
    const model = getElectricalCalculationModel(canonical.modelId);
    const unit = getElectricalUnit(
      model.resultQuantityId,
      canonical.resultUnitId,
    );
    const formattedValue = formatEngineeringNumber(
      canonical.value,
      canonical.precision,
    );
    return {
      ok: true,
      value: {
        assumption: model.assumption,
        formattedValue,
        formula: model.formula,
        resultSymbol: unit.symbol,
        resultText: `${formattedValue} ${unit.symbol}`,
      },
    };
  },
});

export type Ele01CalculationEngine = typeof ele01CalculationEngine;

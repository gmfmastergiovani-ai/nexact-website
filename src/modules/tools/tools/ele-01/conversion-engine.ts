import {
  NXT_FRAMEWORK_VERSION,
  type UnitDefinition,
} from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { parsePtBrScientificNumber } from "../../framework/parsing";
import { createToolEngine } from "../../framework/pipeline";
import {
  clampPrecision,
  formatEngineeringNumber,
} from "../../framework/precision";
import { convertUnit, toCanonicalUnit } from "../../framework/units";
import { getElectricalQuantity, getElectricalUnit } from "./matrix";
import type {
  ElectricalConversionCanonicalResult,
  ElectricalConversionFormattedResult,
  ElectricalConversionRawInput,
  ElectricalUnitDefinition,
} from "./types";

type ParsedInput = Omit<ElectricalConversionRawInput, "value"> & {
  value: number;
};

function asFrameworkUnit(
  dimension: string,
  unit: ElectricalUnitDefinition,
): UnitDefinition {
  return {
    dimension,
    factorToCanonical: unit.factorToCanonical,
    label: unit.name,
    symbol: unit.symbol,
  };
}

export const ele01ConversionEngine = createToolEngine<
  ElectricalConversionRawInput,
  ParsedInput,
  ParsedInput,
  ElectricalConversionCanonicalResult,
  ElectricalConversionFormattedResult
>({
  engineVersion: "ele-01-conversion.1.0.0",
  frameworkVersion: NXT_FRAMEWORK_VERSION,
  parse: (raw) => {
    const parsed = parsePtBrScientificNumber(raw.value, "conversion-value");
    return parsed.ok
      ? { ok: true, value: { ...raw, value: parsed.value.value } }
      : { issues: parsed.issues, ok: false };
  },
  normalize: (parsed) => ({
    ok: true,
    value: {
      ...parsed,
      fromUnitId: parsed.fromUnitId.trim(),
      toUnitId: parsed.toUnitId.trim(),
    },
  }),
  validate: (input) => {
    try {
      getElectricalUnit(input.quantityId, input.fromUnitId);
      getElectricalUnit(input.quantityId, input.toUnitId);
    } catch {
      return {
        issues: [
          toolError(
            "UNSUPPORTED",
            "Selecione unidades compatíveis com a mesma grandeza.",
          ),
        ],
        ok: false,
      };
    }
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
    return { ok: true, value: input };
  },
  process: (input) => {
    const quantity = getElectricalQuantity(input.quantityId);
    const fromUnit = getElectricalUnit(input.quantityId, input.fromUnitId);
    const toUnit = getElectricalUnit(input.quantityId, input.toUnitId);
    const source = asFrameworkUnit(quantity.dimension, fromUnit);
    const destination = asFrameworkUnit(quantity.dimension, toUnit);
    const converted = convertUnit(input.value, source, destination);
    if (!converted.ok) return converted;
    const canonicalValue = toCanonicalUnit(input.value, source);
    if (!Number.isFinite(canonicalValue) || !Number.isFinite(converted.value)) {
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
    if (input.value !== 0 && (canonicalValue === 0 || converted.value === 0)) {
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
        convertedValue: converted.value,
        fromUnitId: fromUnit.id,
        precision: clampPrecision(input.precision),
        quantityId: quantity.id,
        toUnitId: toUnit.id,
      },
    };
  },
  format: (canonical) => {
    const unit = getElectricalUnit(canonical.quantityId, canonical.toUnitId);
    const formattedValue = formatEngineeringNumber(
      canonical.convertedValue,
      canonical.precision,
    );
    return {
      ok: true,
      value: {
        formattedValue,
        resultText: `${formattedValue} ${unit.symbol}`,
        unitName: unit.name,
        unitSymbol: unit.symbol,
      },
    };
  },
});

export type Ele01ConversionEngine = typeof ele01ConversionEngine;

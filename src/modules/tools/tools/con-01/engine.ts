import { NXT_FRAMEWORK_VERSION } from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { parsePtBrNumber } from "../../framework/parsing";
import { createToolEngine } from "../../framework/pipeline";
import {
  clampPrecision,
  formatEngineeringNumber,
} from "../../framework/precision";
import { convertUnit, toCanonicalUnit } from "../../framework/units";
import { getEngineeringDimension, getEngineeringUnit } from "./matrix";
import type {
  Con01CanonicalResult,
  Con01FormattedResult,
  Con01RawInput,
} from "./types";

type NormalizedInput = Omit<Con01RawInput, "dimension" | "value"> & {
  dimension: string;
  value: number;
};

export const con01Engine = createToolEngine<
  Con01RawInput,
  NormalizedInput,
  NormalizedInput,
  Con01CanonicalResult,
  Con01FormattedResult
>({
  engineVersion: "con-01.1.0.0",
  format: (canonical) => {
    const dimension = getEngineeringDimension(canonical.dimension);
    const toUnit = dimension
      ? getEngineeringUnit(dimension, canonical.toUnit)
      : undefined;
    if (!toUnit) {
      return {
        issues: [toolError("UNSUPPORTED", "Unidade de destino não suportada.")],
        ok: false,
      };
    }
    const formattedValue = formatEngineeringNumber(
      canonical.convertedValue,
      canonical.precision,
    );
    return {
      ok: true,
      value: {
        formattedValue,
        resultText: `${formattedValue} ${toUnit.symbol}`,
        unitName: toUnit.name,
        unitSymbol: toUnit.symbol,
      },
    };
  },
  frameworkVersion: NXT_FRAMEWORK_VERSION,
  normalize: (parsed) => ({
    ok: true,
    value: {
      ...parsed,
      fromUnit: parsed.fromUnit.trim(),
      toUnit: parsed.toUnit.trim(),
    },
  }),
  parse: (raw) => {
    const parsed = parsePtBrNumber(raw.value, "value");
    return parsed.ok
      ? { ok: true, value: { ...raw, value: parsed.value.value } }
      : { issues: parsed.issues, ok: false };
  },
  process: (input) => {
    const dimension = getEngineeringDimension(input.dimension);
    const fromUnit = dimension
      ? getEngineeringUnit(dimension, input.fromUnit)
      : undefined;
    const toUnit = dimension
      ? getEngineeringUnit(dimension, input.toUnit)
      : undefined;
    if (!dimension || !fromUnit || !toUnit) {
      return {
        issues: [
          toolError("UNSUPPORTED", "Grandeza ou unidade não suportada."),
        ],
        ok: false,
      };
    }
    const converted = convertUnit(input.value, fromUnit, toUnit);
    if (!converted.ok) return converted;
    return {
      ok: true,
      value: {
        canonicalValue: toCanonicalUnit(input.value, fromUnit),
        convertedValue: converted.value,
        dimension: dimension.id,
        fromUnit: fromUnit.id,
        precision: clampPrecision(input.precision),
        toUnit: toUnit.id,
      },
    };
  },
  validate: (input) => {
    const dimension = getEngineeringDimension(input.dimension);
    const fromUnit = dimension
      ? getEngineeringUnit(dimension, input.fromUnit)
      : undefined;
    const toUnit = dimension
      ? getEngineeringUnit(dimension, input.toUnit)
      : undefined;
    if (!dimension || !fromUnit || !toUnit) {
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
});

export type Con01Engine = typeof con01Engine;

import { NXT_FRAMEWORK_VERSION } from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { parsePtBrScientificNumber } from "../../framework/parsing";
import { createToolEngine } from "../../framework/pipeline";
import {
  clampPrecision,
  formatEngineeringNumber,
} from "../../framework/precision";
import { fromCanonicalUnit, toCanonicalUnit } from "../../framework/units";
import { calculateCurrentFromActivePower } from "../../integrations/electrical/current";
import { getElectricalQuantity, getElectricalUnit } from "../ele-01/matrix";
import { getEle02KnownSet } from "./model";
import type {
  Ele02CanonicalResult,
  Ele02FieldId,
  Ele02FormattedResult,
  Ele02PowerScale,
  Ele02QuantityId,
  Ele02RawInput,
} from "./types";

type ParsedInput = Omit<Ele02RawInput, "values"> & {
  values: Partial<Record<Ele02FieldId, { unitId?: string; value: number }>>;
};

type NormalizedInput = Omit<ParsedInput, "values"> & {
  values: Partial<Record<Ele02FieldId, number>>;
};

const powerUnits: Readonly<
  Record<
    Ele02PowerScale,
    { active: string; apparent: string; reactive: string }
  >
> = {
  base: { active: "w", apparent: "va", reactive: "var" },
  kilo: { active: "kw", apparent: "kva", reactive: "kvar" },
  mega: { active: "mw", apparent: "mva", reactive: "mvar" },
};

function frameworkUnit(quantityId: Ele02QuantityId, unitId: string) {
  const quantity = getElectricalQuantity(quantityId);
  const unit = getElectricalUnit(quantityId, unitId);
  return {
    dimension: quantity.dimension,
    factorToCanonical: unit.factorToCanonical,
    label: unit.name,
    symbol: unit.symbol,
  };
}

function requiredValue(input: NormalizedInput, field: Ele02FieldId) {
  const value = input.values[field];
  if (value === undefined) throw new Error(`Missing ${field}`);
  return value;
}

function powerValue(
  canonicalValue: number,
  quantityId: Extract<
    Ele02QuantityId | "reactive-power",
    "active-power" | "apparent-power" | "reactive-power"
  >,
  unitId: string,
  precision: number,
) {
  const unit = getElectricalUnit(quantityId, unitId);
  const value = fromCanonicalUnit(
    canonicalValue,
    frameworkUnit(quantityId, unitId),
  );
  return {
    label: getElectricalQuantity(quantityId).name,
    symbol: unit.symbol,
    text: `${formatEngineeringNumber(value, precision)} ${unit.symbol}`,
  };
}

export const ele02Engine = createToolEngine<
  Ele02RawInput,
  ParsedInput,
  NormalizedInput,
  Ele02CanonicalResult,
  Ele02FormattedResult
>({
  engineVersion: "ele-02.1.0.0",
  frameworkVersion: NXT_FRAMEWORK_VERSION,
  parse: (raw) => {
    let model;
    try {
      model = getEle02KnownSet(raw.knownSet);
    } catch {
      return {
        issues: [toolError("UNSUPPORTED", "Conjunto de dados não suportado.")],
        ok: false,
      };
    }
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
  normalize: (parsed) => {
    const model = getEle02KnownSet(parsed.knownSet);
    const values: NormalizedInput["values"] = {};
    try {
      for (const field of model.fields) {
        const candidate = parsed.values[field.id]!;
        values[field.id] =
          "quantityId" in field
            ? toCanonicalUnit(
                candidate.value,
                frameworkUnit(field.quantityId, candidate.unitId ?? ""),
              )
            : candidate.value;
      }
    } catch {
      return {
        issues: [
          toolError(
            "UNSUPPORTED",
            "Unidade incompatível com a grandeza elétrica informada.",
          ),
        ],
        ok: false,
      };
    }
    return { ok: true, value: { ...parsed, values } };
  },
  validate: (input) => {
    if (
      (input.system !== "single-phase" &&
        input.system !== "three-phase-balanced") ||
      (input.loadNature !== "inductive" && input.loadNature !== "capacitive") ||
      !powerUnits[input.powerScale]
    ) {
      return {
        issues: [toolError("INPUT_INVALID", "Modelo elétrico inválido.")],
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
    for (const field of getEle02KnownSet(input.knownSet).fields) {
      const value = input.values[field.id];
      if (value === undefined || !Number.isFinite(value) || value <= 0) {
        return {
          issues: [
            toolError(
              "INPUT_INVALID",
              field.id === "powerFactor"
                ? "O fator de potência deve ser maior que zero e menor ou igual a 1."
                : "Informe uma magnitude finita maior que zero.",
              field.id,
            ),
          ],
          ok: false,
        };
      }
    }
    const suppliedPowerFactor = input.values.powerFactor;
    if (suppliedPowerFactor !== undefined && suppliedPowerFactor > 1) {
      return {
        issues: [
          toolError(
            "INPUT_INVALID",
            "O fator de potência deve ser maior que zero e menor ou igual a 1.",
            "powerFactor",
          ),
        ],
        ok: false,
      };
    }
    if (
      input.knownSet === "active-apparent" &&
      requiredValue(input, "activePower") >
        requiredValue(input, "apparentPower")
    ) {
      return {
        issues: [
          toolError(
            "INPUT_INVALID",
            "A potência ativa não pode exceder a potência aparente.",
            "activePower",
          ),
        ],
        ok: false,
      };
    }
    return { ok: true, value: input };
  },
  process: (input) => {
    const phaseFactor =
      input.system === "three-phase-balanced" ? Math.sqrt(3) : 1;
    let voltageVolts: number | undefined;
    let currentAmperes: number | undefined;
    let activePowerWatts: number;
    let apparentPowerVoltAmperes: number;
    let powerFactor: number;
    let formula: string;

    switch (input.knownSet) {
      case "voltage-current-pf":
        voltageVolts = requiredValue(input, "voltage");
        currentAmperes = requiredValue(input, "current");
        powerFactor = requiredValue(input, "powerFactor");
        apparentPowerVoltAmperes = phaseFactor * voltageVolts * currentAmperes;
        activePowerWatts = apparentPowerVoltAmperes * powerFactor;
        formula =
          input.system === "three-phase-balanced"
            ? "S = √3 × Vₗ × Iₗ; P = S × FP"
            : "S = V × I; P = S × FP";
        break;
      case "active-voltage-pf":
        activePowerWatts = requiredValue(input, "activePower");
        voltageVolts = requiredValue(input, "voltage");
        powerFactor = requiredValue(input, "powerFactor");
        apparentPowerVoltAmperes = activePowerWatts / powerFactor;
        currentAmperes = calculateCurrentFromActivePower({
          activePowerWatts,
          powerFactor,
          system: input.system,
          voltageVolts,
        });
        formula =
          input.system === "three-phase-balanced"
            ? "S = P ÷ FP; Iₗ = S ÷ (√3 × Vₗ)"
            : "S = P ÷ FP; I = S ÷ V";
        break;
      case "apparent-pf":
        apparentPowerVoltAmperes = requiredValue(input, "apparentPower");
        powerFactor = requiredValue(input, "powerFactor");
        activePowerWatts = apparentPowerVoltAmperes * powerFactor;
        formula = "P = S × FP";
        break;
      case "active-apparent":
        activePowerWatts = requiredValue(input, "activePower");
        apparentPowerVoltAmperes = requiredValue(input, "apparentPower");
        powerFactor = activePowerWatts / apparentPowerVoltAmperes;
        formula = "FP = P ÷ S";
        break;
    }

    const reactiveMagnitude =
      apparentPowerVoltAmperes * Math.sqrt(Math.max(0, 1 - powerFactor ** 2));
    const reactivePowerVars =
      reactiveMagnitude === 0
        ? 0
        : input.loadNature === "capacitive"
          ? -reactiveMagnitude
          : reactiveMagnitude;
    const unsignedAngle = (Math.acos(powerFactor) * 180) / Math.PI;
    const phaseAngleDegrees =
      unsignedAngle === 0
        ? 0
        : input.loadNature === "capacitive"
          ? -unsignedAngle
          : unsignedAngle;
    const outputs = [
      activePowerWatts,
      apparentPowerVoltAmperes,
      reactivePowerVars,
      powerFactor,
      phaseAngleDegrees,
      voltageVolts,
      currentAmperes,
    ].filter((value): value is number => value !== undefined);
    if (outputs.some((value) => !Number.isFinite(value))) {
      return {
        issues: [
          toolError(
            "INPUT_INVALID",
            "O conjunto informado produz resultado fora da faixa numérica suportada.",
          ),
        ],
        ok: false,
      };
    }
    return {
      ok: true,
      value: {
        activePowerWatts,
        apparentPowerVoltAmperes,
        currentAmperes,
        formula: `${formula}; Q = sinal × √(S² − P²)`,
        knownSet: input.knownSet,
        loadNature: input.loadNature,
        phaseAngleDegrees,
        phaseFactor,
        powerFactor,
        powerScale: input.powerScale,
        precision: clampPrecision(input.precision),
        reactivePowerVars,
        system: input.system,
        voltageVolts,
      },
    };
  },
  format: (canonical) => {
    const units = powerUnits[canonical.powerScale];
    const precision = canonical.precision;
    const scalar = (label: string, value: number, symbol: string) => ({
      label,
      symbol,
      text: `${formatEngineeringNumber(value, precision)} ${symbol}`,
    });
    return {
      ok: true,
      value: {
        formula: canonical.formula,
        model:
          canonical.system === "three-phase-balanced"
            ? "Trifásico equilibrado — tensão e corrente de linha"
            : "Monofásico — valores eficazes nos terminais",
        nature:
          canonical.loadNature === "inductive"
            ? "Indutiva: Q positivo e corrente atrasada"
            : "Capacitiva: Q negativo e corrente adiantada",
        values: {
          activePower: powerValue(
            canonical.activePowerWatts,
            "active-power",
            units.active,
            precision,
          ),
          apparentPower: powerValue(
            canonical.apparentPowerVoltAmperes,
            "apparent-power",
            units.apparent,
            precision,
          ),
          current:
            canonical.currentAmperes === undefined
              ? undefined
              : scalar("Corrente", canonical.currentAmperes, "A"),
          phaseAngle: scalar(
            "Ângulo de fase (φ)",
            canonical.phaseAngleDegrees,
            "°",
          ),
          powerFactor: {
            label: "Fator de potência (FP)",
            symbol: "",
            text: formatEngineeringNumber(canonical.powerFactor, precision),
          },
          reactivePower: powerValue(
            canonical.reactivePowerVars,
            "reactive-power",
            units.reactive,
            precision,
          ),
          voltage:
            canonical.voltageVolts === undefined
              ? undefined
              : scalar("Tensão", canonical.voltageVolts, "V"),
        },
      },
    };
  },
});

export type Ele02Engine = typeof ele02Engine;

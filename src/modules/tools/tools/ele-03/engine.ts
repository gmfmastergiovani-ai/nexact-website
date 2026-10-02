import { NXT_FRAMEWORK_VERSION } from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { parsePtBrScientificNumber } from "../../framework/parsing";
import { createToolEngine } from "../../framework/pipeline";
import {
  clampPrecision,
  formatEngineeringNumber,
} from "../../framework/precision";
import { toCanonicalUnit } from "../../framework/units";
import { calculateCurrentFromActivePower } from "../../integrations/electrical/current";
import { getElectricalQuantity, getElectricalUnit } from "../ele-01/matrix";
import { ELE03_TEMPERATURE_RANGE, getEle03Material } from "./materials";
import { calculateResistiveVoltageDrop } from "./physics";
import type {
  Ele03CanonicalResult,
  Ele03FormattedResult,
  Ele03RawInput,
} from "./types";

type ParsedInput = Omit<
  Ele03RawInput,
  | "activePower"
  | "current"
  | "length"
  | "powerFactor"
  | "sectionSquareMillimetres"
  | "temperatureCelsius"
  | "voltage"
> & {
  activePower: { unitId?: string; value: number };
  current: { unitId?: string; value: number };
  length: { unitId?: string; value: number };
  powerFactor: number;
  sectionSquareMillimetres: number;
  temperatureCelsius: number;
  voltage: { unitId?: string; value: number };
};

type NormalizedInput = Omit<
  ParsedInput,
  "activePower" | "current" | "length" | "voltage"
> & {
  activePowerWatts: number;
  currentAmperes: number;
  lengthMetres: number;
  nominalVoltageVolts: number;
};

function parseValue(value: string, field: string) {
  return parsePtBrScientificNumber(value, field);
}

function electricalFrameworkUnit(
  quantityId: "active-power" | "current" | "voltage",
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

function formatted(
  label: string,
  value: number,
  unit: string,
  precision: number,
) {
  return {
    label,
    text: `${formatEngineeringNumber(value, precision)} ${unit}`,
  };
}

export const ele03Engine = createToolEngine<
  Ele03RawInput,
  ParsedInput,
  NormalizedInput,
  Ele03CanonicalResult,
  Ele03FormattedResult
>({
  engineVersion: "ele-03.1.0.0",
  frameworkVersion: NXT_FRAMEWORK_VERSION,
  parse: (raw) => {
    const fields = {
      activePower: parseValue(raw.activePower.value, "activePower"),
      current: parseValue(raw.current.value, "current"),
      length: parseValue(raw.length.value, "length"),
      powerFactor: parseValue(raw.powerFactor, "powerFactor"),
      section: parseValue(raw.sectionSquareMillimetres, "section"),
      temperature: parseValue(raw.temperatureCelsius, "temperature"),
      voltage: parseValue(raw.voltage.value, "voltage"),
    };
    const required = [
      fields.length,
      fields.section,
      fields.temperature,
      fields.voltage,
      raw.currentSource === "direct" ? fields.current : fields.activePower,
      raw.system === "dc" ? undefined : fields.powerFactor,
    ].filter(Boolean);
    const failed = required.find((candidate) => candidate && !candidate.ok);
    if (failed && !failed.ok) return { issues: failed.issues, ok: false };

    return {
      ok: true,
      value: {
        ...raw,
        activePower: {
          unitId: raw.activePower.unitId,
          value: fields.activePower.ok ? fields.activePower.value.value : 0,
        },
        current: {
          unitId: raw.current.unitId,
          value: fields.current.ok ? fields.current.value.value : 0,
        },
        length: {
          unitId: raw.length.unitId,
          value: fields.length.ok ? fields.length.value.value : 0,
        },
        powerFactor:
          raw.system === "dc"
            ? 1
            : fields.powerFactor.ok
              ? fields.powerFactor.value.value
              : 0,
        sectionSquareMillimetres: fields.section.ok
          ? fields.section.value.value
          : 0,
        temperatureCelsius: fields.temperature.ok
          ? fields.temperature.value.value
          : 0,
        voltage: {
          unitId: raw.voltage.unitId,
          value: fields.voltage.ok ? fields.voltage.value.value : 0,
        },
      },
    };
  },
  normalize: (input) => {
    try {
      const lengthFactor = input.length.unitId === "km" ? 1000 : 1;
      if (input.length.unitId !== "m" && input.length.unitId !== "km") {
        throw new Error("length");
      }
      return {
        ok: true,
        value: {
          ...input,
          activePowerWatts: toCanonicalUnit(
            input.activePower.value,
            electricalFrameworkUnit(
              "active-power",
              input.activePower.unitId ?? "",
            ),
          ),
          currentAmperes: toCanonicalUnit(
            input.current.value,
            electricalFrameworkUnit("current", input.current.unitId ?? ""),
          ),
          lengthMetres: input.length.value * lengthFactor,
          nominalVoltageVolts: toCanonicalUnit(
            input.voltage.value,
            electricalFrameworkUnit("voltage", input.voltage.unitId ?? ""),
          ),
        },
      };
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
  },
  validate: (input) => {
    if (
      !["dc", "single-phase", "three-phase-balanced"].includes(input.system) ||
      !["direct", "active-power"].includes(input.currentSource)
    ) {
      return {
        issues: [toolError("INPUT_INVALID", "Modelo elétrico inválido.")],
        ok: false,
      };
    }
    try {
      getEle03Material(input.material);
    } catch {
      return {
        issues: [toolError("INPUT_INVALID", "Material não suportado.")],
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
    const positiveValues = [
      ["voltage", input.nominalVoltageVolts],
      ["length", input.lengthMetres],
      ["section", input.sectionSquareMillimetres],
      [
        input.currentSource === "direct" ? "current" : "activePower",
        input.currentSource === "direct"
          ? input.currentAmperes
          : input.activePowerWatts,
      ],
    ] as const;
    const invalid = positiveValues.find(
      ([, value]) => !Number.isFinite(value) || value <= 0,
    );
    if (invalid) {
      return {
        issues: [
          toolError(
            "INPUT_INVALID",
            "Informe uma magnitude finita maior que zero.",
            invalid[0],
          ),
        ],
        ok: false,
      };
    }
    if (
      input.system !== "dc" &&
      (!Number.isFinite(input.powerFactor) ||
        input.powerFactor <= 0 ||
        input.powerFactor > 1)
    ) {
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
      !Number.isFinite(input.temperatureCelsius) ||
      input.temperatureCelsius < ELE03_TEMPERATURE_RANGE.minimum ||
      input.temperatureCelsius > ELE03_TEMPERATURE_RANGE.maximum
    ) {
      return {
        issues: [
          toolError(
            "INPUT_INVALID",
            `A temperatura deve ficar entre ${ELE03_TEMPERATURE_RANGE.minimum} °C e ${ELE03_TEMPERATURE_RANGE.maximum} °C.`,
            "temperature",
          ),
        ],
        ok: false,
      };
    }
    return { ok: true, value: input };
  },
  process: (input) => {
    const currentAmperes =
      input.currentSource === "direct"
        ? input.currentAmperes
        : calculateCurrentFromActivePower({
            activePowerWatts: input.activePowerWatts,
            powerFactor: input.powerFactor,
            system: input.system,
            voltageVolts: input.nominalVoltageVolts,
          });
    const circuit = {
      currentAmperes,
      lengthMetres: input.lengthMetres,
      material: input.material,
      nominalVoltageVolts: input.nominalVoltageVolts,
      powerFactor: input.system === "dc" ? 1 : input.powerFactor,
      sectionSquareMillimetres: input.sectionSquareMillimetres,
      system: input.system,
      temperatureCelsius: input.temperatureCelsius,
    } as const;
    const result = calculateResistiveVoltageDrop(circuit);
    if (
      Object.values(result).some((value) => !Number.isFinite(value)) ||
      result.loadVoltageVolts <= 0
    ) {
      return {
        issues: [
          toolError(
            "INPUT_INVALID",
            "A queda calculada iguala ou excede a tensão nominal. Revise corrente, comprimento e seção.",
          ),
        ],
        ok: false,
      };
    }
    const formula =
      input.system === "three-phase-balanced"
        ? "ΔV = √3 × Iₗ × (ρₜ × L ÷ S) × FP"
        : input.system === "single-phase"
          ? "ΔV = 2 × I × (ρₜ × L ÷ S) × FP"
          : "ΔV = 2 × I × (ρₜ × L ÷ S)";
    return {
      ok: true,
      value: {
        ...circuit,
        ...result,
        currentCalculated: input.currentSource === "active-power",
        formula,
        precision: clampPrecision(input.precision),
      },
    };
  },
  format: (result) => {
    const material = getEle03Material(result.material);
    const precision = result.precision;
    const model =
      result.system === "three-phase-balanced"
        ? "CA trifásica equilibrada — tensão e corrente de linha"
        : result.system === "single-phase"
          ? "CA monofásica — trecho físico em um sentido"
          : "Corrente contínua — trecho físico em um sentido";
    return {
      ok: true,
      value: {
        assumptions: [
          `Condutor: ${material.label}; ρ₂₀ = ${formatEngineeringNumber(material.resistivityAt20OhmSquareMillimetresPerMetre, 6)} Ω·mm²/m.`,
          `Correção linear: ρₜ = ρ₂₀ × [1 + α₂₀ × (T − 20 °C)], com α₂₀ = ${formatEngineeringNumber(material.alphaPerDegreeCelsius, 5)} °C⁻¹.`,
          "Comprimento informado em um sentido; a engine aplica 2 em CC/monofásico e √3 no trifásico.",
          "Modelo resistivo: a reatância do cabo e da instalação não é estimada.",
        ],
        currentNotice: result.currentCalculated
          ? `Corrente calculada: ${formatEngineeringNumber(result.currentAmperes, precision)} A`
          : undefined,
        formula: result.formula,
        model,
        values: [
          formatted("Corrente", result.currentAmperes, "A", precision),
          formatted(
            "Resistência do condutor — um sentido",
            result.conductorResistanceOhms,
            "Ω",
            precision,
          ),
          formatted(
            "Queda de tensão (ΔV)",
            result.voltageDropVolts,
            "V",
            precision,
          ),
          formatted(
            "Queda percentual",
            result.voltageDropPercent,
            "%",
            precision,
          ),
          formatted(
            "Tensão estimada na carga",
            result.loadVoltageVolts,
            "V",
            precision,
          ),
        ],
      },
    };
  },
});

export type Ele03Engine = typeof ele03Engine;

import { NXT_FRAMEWORK_VERSION } from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { parsePtBrScientificNumber } from "../../framework/parsing";
import { createToolEngine } from "../../framework/pipeline";
import {
  clampPrecision,
  formatEngineeringNumber,
} from "../../framework/precision";
import { toCanonicalUnit } from "../../framework/units";
import {
  isRegisteredCommercialSection,
  NXT_COMMERCIAL_CONDUCTOR_SECTIONS_MM2,
} from "../../integrations/electrical/conductor-sections";
import { calculateCurrentFromActivePower } from "../../integrations/electrical/current";
import { getElectricalQuantity, getElectricalUnit } from "../ele-01/matrix";
import { ELE03_TEMPERATURE_RANGE, getEle03Material } from "../ele-03/materials";
import { calculateResistiveVoltageDrop } from "../ele-03/physics";
import type {
  Ele04Candidate,
  Ele04CanonicalResult,
  Ele04FormattedCandidate,
  Ele04FormattedResult,
  Ele04RawInput,
  Ele04Verification,
} from "./types";

type ParsedInput = Omit<
  Ele04RawInput,
  | "activePower"
  | "current"
  | "length"
  | "manualSectionSquareMillimetres"
  | "maximumVoltageDropPercent"
  | "minimumSectionSquareMillimetres"
  | "powerFactor"
  | "temperatureCelsius"
  | "voltage"
> & {
  activePower: { unitId?: string; value: number };
  current: { unitId?: string; value: number };
  length: { unitId?: string; value: number };
  manualSectionSquareMillimetres?: number;
  maximumVoltageDropPercent: number;
  minimumSectionSquareMillimetres?: number;
  powerFactor: number;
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

function parseOptional(value: string, field: string) {
  if (value.trim() === "") return { ok: true as const, value: undefined };
  const parsed = parseValue(value, field);
  if (!parsed.ok) return parsed;
  return { ok: true as const, value: parsed.value.value };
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

function candidateFor(
  input: NormalizedInput,
  currentAmperes: number,
  sectionSquareMillimetres: number,
  source: Ele04Candidate["source"],
): Ele04Candidate {
  const drop = calculateResistiveVoltageDrop({
    currentAmperes,
    lengthMetres: input.lengthMetres,
    material: input.material,
    nominalVoltageVolts: input.nominalVoltageVolts,
    powerFactor: input.system === "dc" ? 1 : input.powerFactor,
    sectionSquareMillimetres,
    system: input.system,
    temperatureCelsius: input.temperatureCelsius,
  });
  const voltageDropState =
    drop.voltageDropPercent <= input.maximumVoltageDropPercent + 1e-12
      ? "PASS"
      : "FAIL";
  const minimumSectionState =
    input.minimumSectionSquareMillimetres === undefined
      ? "NOT_APPLICABLE"
      : sectionSquareMillimetres + 1e-12 >=
          input.minimumSectionSquareMillimetres
        ? "PASS"
        : "FAIL";
  return {
    ...drop,
    meetsSupportedCriteria:
      voltageDropState === "PASS" && minimumSectionState !== "FAIL",
    minimumSectionState,
    registeredCommercial: isRegisteredCommercialSection(
      sectionSquareMillimetres,
    ),
    sectionSquareMillimetres,
    source,
    voltageDropMarginPercentagePoints:
      input.maximumVoltageDropPercent - drop.voltageDropPercent,
    voltageDropState,
  };
}

function verificationMatrix(
  input: NormalizedInput,
  selection: Ele04Candidate | undefined,
): readonly Ele04Verification[] {
  const minimumState =
    input.minimumSectionSquareMillimetres === undefined
      ? "NOT_APPLICABLE"
      : selection
        ? selection.minimumSectionState
        : input.minimumSectionSquareMillimetres <=
            NXT_COMMERCIAL_CONDUCTOR_SECTIONS_MM2.at(-1)!
          ? "PASS"
          : "FAIL";
  return [
    {
      detail: selection
        ? `${selection.voltageDropPercent.toFixed(6)}% ≤ ${input.maximumVoltageDropPercent}% informado.`
        : `Nenhuma seção cadastrada atende ao limite de ${input.maximumVoltageDropPercent}% informado.`,
      id: "voltage-drop",
      label: "Queda de tensão",
      state: selection ? "PASS" : "FAIL",
    },
    {
      detail:
        input.minimumSectionSquareMillimetres === undefined
          ? "Nenhuma seção mínima foi informada."
          : `Mínimo informado: ${input.minimumSectionSquareMillimetres} mm².`,
      id: "minimum-section",
      label: "Seção mínima informada",
      state: minimumState,
    },
    {
      detail: "Capacidade de condução de corrente não verificada.",
      id: "ampacity",
      label: "Capacidade de condução de corrente",
      state: "NOT_CHECKED",
    },
    {
      detail:
        "Método de instalação, isolação, condutores carregados, agrupamento e ambiente não foram avaliados.",
      id: "installation-method",
      label: "Método de instalação e agrupamento",
      state: "NOT_CHECKED",
    },
    {
      detail: "Suportabilidade térmica ao curto-circuito não verificada.",
      id: "short-circuit",
      label: "Curto-circuito",
      state: "NOT_CHECKED",
    },
    {
      detail: "Coordenação com disjuntor ou fusível não verificada.",
      id: "protection",
      label: "Proteção",
      state: "NOT_CHECKED",
    },
  ];
}

function formattedCandidate(
  candidate: Ele04Candidate,
  precision: number,
): Ele04FormattedCandidate {
  const format = (value: number) => formatEngineeringNumber(value, precision);
  return {
    loadVoltage: `${format(candidate.loadVoltageVolts)} V`,
    margin: `${format(candidate.voltageDropMarginPercentagePoints)} p.p.`,
    resistance: `${format(candidate.conductorResistanceOhms)} Ω`,
    section: `${formatEngineeringNumber(candidate.sectionSquareMillimetres, 3)} mm²`,
    state:
      candidate.meetsSupportedCriteria && candidate.source === "registered"
        ? "Atende aos critérios suportados"
        : candidate.meetsSupportedCriteria
          ? "Atende na análise manual"
          : "Não atende aos critérios suportados",
    voltageDrop: `${format(candidate.voltageDropVolts)} V`,
    voltageDropPercent: `${format(candidate.voltageDropPercent)}%`,
  };
}

export const ele04Engine = createToolEngine<
  Ele04RawInput,
  ParsedInput,
  NormalizedInput,
  Ele04CanonicalResult,
  Ele04FormattedResult
>({
  engineVersion: "ele-04.1.0.0",
  frameworkVersion: NXT_FRAMEWORK_VERSION,
  parse: (raw) => {
    const fields = {
      activePower: parseValue(raw.activePower.value, "activePower"),
      current: parseValue(raw.current.value, "current"),
      length: parseValue(raw.length.value, "length"),
      manualSection: parseOptional(
        raw.manualSectionSquareMillimetres,
        "manualSection",
      ),
      maximumDrop: parseValue(
        raw.maximumVoltageDropPercent,
        "maximumVoltageDrop",
      ),
      minimumSection: parseOptional(
        raw.minimumSectionSquareMillimetres,
        "minimumSection",
      ),
      powerFactor: parseValue(raw.powerFactor, "powerFactor"),
      temperature: parseValue(raw.temperatureCelsius, "temperature"),
      voltage: parseValue(raw.voltage.value, "voltage"),
    };
    const required = [
      fields.length,
      fields.maximumDrop,
      fields.temperature,
      fields.voltage,
      fields.manualSection,
      fields.minimumSection,
      raw.currentSource === "direct" ? fields.current : fields.activePower,
      raw.system === "dc" ? undefined : fields.powerFactor,
    ].filter(Boolean);
    const failed = required.find((candidate) => candidate && !candidate.ok);
    if (failed && !failed.ok) return { issues: failed.issues, ok: false };
    if (
      !fields.length.ok ||
      !fields.maximumDrop.ok ||
      !fields.temperature.ok ||
      !fields.voltage.ok ||
      !fields.manualSection.ok ||
      !fields.minimumSection.ok
    ) {
      return {
        issues: [toolError("INPUT_INVALID", "Revise os campos informados.")],
        ok: false,
      };
    }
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
          value: fields.length.value.value,
        },
        manualSectionSquareMillimetres: fields.manualSection.value,
        maximumVoltageDropPercent: fields.maximumDrop.value.value,
        minimumSectionSquareMillimetres: fields.minimumSection.value,
        powerFactor:
          raw.system === "dc"
            ? 1
            : fields.powerFactor.ok
              ? fields.powerFactor.value.value
              : 0,
        temperatureCelsius: fields.temperature.value.value,
        voltage: {
          unitId: raw.voltage.unitId,
          value: fields.voltage.value.value,
        },
      },
    };
  },
  normalize: (input) => {
    try {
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
          lengthMetres:
            input.length.value * (input.length.unitId === "km" ? 1000 : 1),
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
      ["maximumVoltageDrop", input.maximumVoltageDropPercent],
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
    if (input.maximumVoltageDropPercent > 100) {
      return {
        issues: [
          toolError(
            "INPUT_INVALID",
            "O limite de queda deve ser menor ou igual a 100%.",
            "maximumVoltageDrop",
          ),
        ],
        ok: false,
      };
    }
    for (const [field, value] of [
      ["minimumSection", input.minimumSectionSquareMillimetres],
      ["manualSection", input.manualSectionSquareMillimetres],
    ] as const) {
      if (
        value !== undefined &&
        (!Number.isFinite(value) || value <= 0 || value > 10_000)
      ) {
        return {
          issues: [
            toolError(
              "INPUT_INVALID",
              "A seção deve ser finita, maior que zero e até 10.000 mm².",
              field,
            ),
          ],
          ok: false,
        };
      }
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
    const candidates = NXT_COMMERCIAL_CONDUCTOR_SECTIONS_MM2.map((section) =>
      candidateFor(input, currentAmperes, section, "registered"),
    );
    const selectionIndex = candidates.findIndex(
      (candidate) => candidate.meetsSupportedCriteria,
    );
    const selection =
      selectionIndex >= 0 ? candidates[selectionIndex] : undefined;
    const comparisonIndexes = selection
      ? [selectionIndex - 1, selectionIndex, selectionIndex + 1]
      : [candidates.length - 3, candidates.length - 2, candidates.length - 1];
    const comparison = comparisonIndexes
      .filter((index) => index >= 0 && index < candidates.length)
      .map((index) => candidates[index]);
    const manualAnalysis =
      input.manualSectionSquareMillimetres === undefined
        ? undefined
        : candidateFor(
            input,
            currentAmperes,
            input.manualSectionSquareMillimetres,
            "manual",
          );
    const matrix = verificationMatrix(input, selection);
    if (
      !Number.isFinite(currentAmperes) ||
      candidates.some((candidate) =>
        Object.values(candidate).some(
          (value) => typeof value === "number" && !Number.isFinite(value),
        ),
      )
    ) {
      return {
        issues: [
          toolError("PROCESSING_FAILED", "Resultado elétrico inválido."),
        ],
        ok: false,
      };
    }
    return {
      ok: true,
      value: {
        allCriteriaVerified: false,
        candidates,
        comparison,
        currentAmperes,
        currentCalculated: input.currentSource === "active-power",
        fullConformity: false,
        lengthMetres: input.lengthMetres,
        manualAnalysis,
        material: input.material,
        maximumVoltageDropPercent: input.maximumVoltageDropPercent,
        minimumSectionSquareMillimetres: input.minimumSectionSquareMillimetres,
        missingChecks: [
          "Capacidade de condução de corrente",
          "Método de instalação, isolação, agrupamento e ambiente",
          "Suportabilidade térmica ao curto-circuito",
          "Coordenação com dispositivo de proteção",
        ],
        nominalVoltageVolts: input.nominalVoltageVolts,
        overallAssessment: selection
          ? "ASSISTED_SELECTION_ONLY"
          : "NO_REGISTERED_SECTION",
        powerFactor: input.system === "dc" ? 1 : input.powerFactor,
        precision: clampPrecision(input.precision),
        selection,
        system: input.system,
        temperatureCelsius: input.temperatureCelsius,
        verificationMatrix: matrix,
      },
    };
  },
  format: (result) => {
    const precision = result.precision;
    const material = getEle03Material(result.material);
    return {
      ok: true,
      value: {
        comparison: result.comparison.map((candidate) =>
          formattedCandidate(candidate, precision),
        ),
        current: `${formatEngineeringNumber(result.currentAmperes, precision)} A`,
        length: `${formatEngineeringNumber(result.lengthMetres, precision)} m`,
        manualAnalysis: result.manualAnalysis
          ? formattedCandidate(result.manualAnalysis, precision)
          : undefined,
        material: material.label,
        primaryMessage: result.selection
          ? "Atende ao critério de queda informado"
          : "Não atende ao critério de queda informado",
        selection: result.selection
          ? formattedCandidate(result.selection, precision)
          : undefined,
      },
    };
  },
});

export type Ele04Engine = typeof ele04Engine;

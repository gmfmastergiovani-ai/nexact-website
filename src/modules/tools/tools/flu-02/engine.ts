import { NXT_FRAMEWORK_VERSION } from "../../framework/contracts";
import { toolError, toolWarning } from "../../framework/issues";
import { parsePtBrScientificNumber } from "../../framework/parsing";
import { createToolEngine } from "../../framework/pipeline";
import {
  clampPrecision,
  formatEngineeringNumber,
} from "../../framework/precision";
import { getFluidProperties } from "../../integrations/fluids/fluid-properties";
import {
  fromFlu01Canonical,
  getFlu01Unit,
  toFlu01Canonical,
} from "../flu-01/units";
import type {
  Flu02CanonicalResult,
  Flu02FormattedResult,
  Flu02FormState,
  Flu02Regime,
} from "./types";
import { toFlu02ViscosityCanonical } from "./units";

export const FLU02_LAMINAR_LIMIT = 2_000;
export const FLU02_TURBULENT_LIMIT = 4_000;
export const COLEBROOK_TOLERANCE = 1e-12;
export const COLEBROOK_MAX_ITERATIONS = 100;

type Parsed = Omit<
  Flu02FormState,
  | "density"
  | "diameter"
  | "dynamicViscosity"
  | "flow"
  | "gravity"
  | "kinematicViscosity"
  | "length"
  | "localLossCoefficient"
  | "roughness"
  | "velocity"
> & {
  density: number;
  diameter: number;
  dynamicViscosity: number;
  flow: number;
  gravity: number;
  kinematicViscosity: number;
  length: number;
  localLossCoefficient: number;
  roughness: number;
  units: Readonly<
    Record<
      | "density"
      | "diameter"
      | "dynamicViscosity"
      | "flow"
      | "gravity"
      | "kinematicViscosity"
      | "length"
      | "roughness"
      | "velocity",
      string
    >
  >;
  velocity: number;
};

type Normalized = Parsed & {
  densityKilogramsPerCubicMetre: number;
  diameterMetres: number;
  dynamicViscosityPascalSeconds: number;
  flowCubicMetresPerSecond: number;
  gravityMetresPerSecondSquared: number;
  kinematicViscositySquareMetresPerSecond: number;
  lengthMetres: number;
  roughnessMetres: number;
  velocityMetresPerSecond: number;
};

export type ColebrookResult =
  | { readonly factor: number; readonly iterations: number; readonly ok: true }
  | { readonly ok: false; readonly reason: string };

export function solveColebrookDarcy(
  reynoldsNumber: number,
  relativeRoughness: number,
  options: {
    readonly maximumIterations?: number;
    readonly tolerance?: number;
  } = {},
): ColebrookResult {
  const tolerance = options.tolerance ?? COLEBROOK_TOLERANCE;
  const maximumIterations =
    options.maximumIterations ?? COLEBROOK_MAX_ITERATIONS;
  if (
    !Number.isFinite(reynoldsNumber) ||
    reynoldsNumber <= FLU02_TURBULENT_LIMIT ||
    !Number.isFinite(relativeRoughness) ||
    relativeRoughness < 0 ||
    relativeRoughness >= 1 ||
    !Number.isFinite(tolerance) ||
    tolerance <= 0 ||
    !Number.isInteger(maximumIterations) ||
    maximumIterations < 1
  ) {
    return { ok: false, reason: "Parâmetros inválidos para Colebrook-White." };
  }

  const residual = (inverseRootFactor: number) =>
    inverseRootFactor +
    2 *
      Math.log10(
        relativeRoughness / 3.7 + (2.51 * inverseRootFactor) / reynoldsNumber,
      );
  let lower = 1;
  let upper = 100;
  let lowerResidual = residual(lower);
  let upperResidual = residual(upper);
  if (
    !Number.isFinite(lowerResidual) ||
    !Number.isFinite(upperResidual) ||
    lowerResidual * upperResidual > 0
  ) {
    return {
      ok: false,
      reason: "Não foi possível limitar a raiz de Colebrook.",
    };
  }

  for (let iteration = 1; iteration <= maximumIterations; iteration += 1) {
    const midpoint = (lower + upper) / 2;
    const midpointResidual = residual(midpoint);
    if (!Number.isFinite(midpointResidual)) {
      return { ok: false, reason: "A iteração de Colebrook divergiu." };
    }
    if (
      Math.abs(midpointResidual) <= tolerance ||
      Math.abs(upper - lower) <= tolerance
    ) {
      return {
        factor: 1 / midpoint ** 2,
        iterations: iteration,
        ok: true,
      };
    }
    if (lowerResidual * midpointResidual <= 0) {
      upper = midpoint;
      upperResidual = midpointResidual;
    } else {
      lower = midpoint;
      lowerResidual = midpointResidual;
    }
  }

  return {
    ok: false,
    reason: `Colebrook-White não convergiu em ${maximumIterations} iterações.`,
  };
}

function numeric(value: string) {
  const parsed = parsePtBrScientificNumber(value);
  return parsed.ok ? parsed.value.value : Number.NaN;
}

function positive(value: number) {
  return Number.isFinite(value) && value > 0;
}

function regimeFor(reynoldsNumber: number): Flu02Regime {
  if (reynoldsNumber < FLU02_LAMINAR_LIMIT) return "laminar";
  if (reynoldsNumber <= FLU02_TURBULENT_LIMIT) return "transition";
  return "turbulent";
}

function formattedValue(
  label: string,
  value: number | null,
  symbol: string,
  precision: number,
) {
  return {
    label,
    text:
      value === null
        ? "Não determinado no regime transitório"
        : `${formatEngineeringNumber(value, precision)}${symbol ? ` ${symbol}` : ""}`,
  };
}

export const flu02Engine = createToolEngine<
  Flu02FormState,
  Parsed,
  Normalized,
  Flu02CanonicalResult,
  Flu02FormattedResult
>({
  engineVersion: "flu-02.1.0.0",
  frameworkVersion: NXT_FRAMEWORK_VERSION,
  parse: (raw) => ({
    ok: true,
    value: {
      ...raw,
      density: numeric(raw.density.value),
      diameter: numeric(raw.diameter.value),
      dynamicViscosity: numeric(raw.dynamicViscosity.value),
      flow: numeric(raw.flow.value),
      gravity: numeric(raw.gravity.value),
      kinematicViscosity: numeric(raw.kinematicViscosity.value),
      length: numeric(raw.length.value),
      localLossCoefficient: numeric(raw.localLossCoefficient),
      roughness: numeric(raw.roughness.value),
      velocity: numeric(raw.velocity.value),
      units: {
        density: raw.density.unitId,
        diameter: raw.diameter.unitId,
        dynamicViscosity: raw.dynamicViscosity.unitId,
        flow: raw.flow.unitId,
        gravity: raw.gravity.unitId,
        kinematicViscosity: raw.kinematicViscosity.unitId,
        length: raw.length.unitId,
        roughness: raw.roughness.unitId,
        velocity: raw.velocity.unitId,
      },
    },
  }),
  normalize: (input) => {
    try {
      const density =
        input.fluidPreset === "custom"
          ? toFlu01Canonical("density", input.density, input.units.density)
          : getFluidProperties(input.fluidPreset).densityKilogramsPerCubicMetre
              .value;
      const dynamicViscosity =
        input.fluidPreset !== "custom"
          ? (getFluidProperties(input.fluidPreset).dynamicViscosityPascalSeconds
              ?.value ?? Number.NaN)
          : input.viscosityKind === "dynamic"
            ? toFlu02ViscosityCanonical(
                "dynamic-viscosity",
                input.dynamicViscosity,
                input.units.dynamicViscosity,
              )
            : density *
              toFlu02ViscosityCanonical(
                "kinematic-viscosity",
                input.kinematicViscosity,
                input.units.kinematicViscosity,
              );
      const kinematicViscosity = dynamicViscosity / density;
      const diameter = toFlu01Canonical(
        "length",
        input.diameter,
        input.units.diameter,
      );
      const flow = toFlu01Canonical("flow", input.flow, input.units.flow);
      const area = (Math.PI * diameter ** 2) / 4;
      const velocity =
        input.flowInput === "flow"
          ? flow / area
          : toFlu01Canonical("velocity", input.velocity, input.units.velocity);
      return {
        ok: true,
        value: {
          ...input,
          densityKilogramsPerCubicMetre: density,
          diameterMetres: diameter,
          dynamicViscosityPascalSeconds: dynamicViscosity,
          flowCubicMetresPerSecond:
            input.flowInput === "flow" ? flow : area * velocity,
          gravityMetresPerSecondSquared: toFlu01Canonical(
            "gravity",
            input.gravity,
            input.units.gravity,
          ),
          kinematicViscositySquareMetresPerSecond: kinematicViscosity,
          lengthMetres: toFlu01Canonical(
            "length",
            input.length,
            input.units.length,
          ),
          roughnessMetres: toFlu01Canonical(
            "length",
            input.roughness,
            input.units.roughness,
          ),
          velocityMetresPerSecond: velocity,
        },
      };
    } catch {
      return {
        ok: false,
        issues: [
          toolError(
            "UNSUPPORTED",
            "Unidade incompatível com a grandeza informada.",
          ),
        ],
      };
    }
  },
  validate: (input) => {
    if (
      !Number.isInteger(input.precision) ||
      input.precision < 0 ||
      input.precision > 8
    ) {
      return {
        ok: false,
        issues: [
          toolError(
            "INPUT_INVALID",
            "A precisão deve ficar entre 0 e 8 casas.",
            "precision",
          ),
        ],
      };
    }
    const required: readonly [string, number][] = [
      ["density", input.densityKilogramsPerCubicMetre],
      ["viscosity", input.dynamicViscosityPascalSeconds],
      ["diameter", input.diameterMetres],
      ["length", input.lengthMetres],
      ["gravity", input.gravityMetresPerSecondSquared],
      [input.flowInput, input.velocityMetresPerSecond],
    ];
    const invalid = required.find(([, value]) => !positive(value));
    if (invalid) {
      return {
        ok: false,
        issues: [
          toolError(
            "INPUT_INVALID",
            "Informe um valor finito maior que zero.",
            invalid[0],
          ),
        ],
      };
    }
    if (
      !Number.isFinite(input.roughnessMetres) ||
      input.roughnessMetres < 0 ||
      input.roughnessMetres >= input.diameterMetres
    ) {
      return {
        ok: false,
        issues: [
          toolError(
            "INPUT_INVALID",
            "A rugosidade deve ser finita, não negativa e menor que o diâmetro interno.",
            "roughness",
          ),
        ],
      };
    }
    if (
      !Number.isFinite(input.localLossCoefficient) ||
      input.localLossCoefficient < 0
    ) {
      return {
        ok: false,
        issues: [
          toolError(
            "INPUT_INVALID",
            "A soma dos coeficientes K deve ser finita e não negativa.",
            "localLossCoefficient",
          ),
        ],
      };
    }
    try {
      getFlu01Unit("length", input.headOutputUnitId);
      getFlu01Unit("pressure", input.pressureOutputUnitId);
    } catch {
      return {
        ok: false,
        issues: [toolError("UNSUPPORTED", "Unidade de saída incompatível.")],
      };
    }
    return { ok: true, value: input };
  },
  process: (input) => {
    const reynoldsNumber =
      (input.densityKilogramsPerCubicMetre *
        input.velocityMetresPerSecond *
        input.diameterMetres) /
      input.dynamicViscosityPascalSeconds;
    const regime = regimeFor(reynoldsNumber);
    const relativeRoughness = input.roughnessMetres / input.diameterMetres;
    let frictionFactorDarcy: number | null = null;
    let colebrookIterations: number | null = null;
    let frictionMethod: Flu02CanonicalResult["frictionMethod"] =
      "indeterminado no regime transitório";
    if (regime === "laminar") {
      frictionFactorDarcy = 64 / reynoldsNumber;
      frictionMethod = "64/Re";
    }
    if (regime === "turbulent") {
      const colebrook = solveColebrookDarcy(reynoldsNumber, relativeRoughness);
      if (!colebrook.ok) {
        return {
          ok: false,
          issues: [toolError("PROCESSING_FAILED", colebrook.reason)],
        };
      }
      frictionFactorDarcy = colebrook.factor;
      colebrookIterations = colebrook.iterations;
      frictionMethod = "Colebrook-White iterativo";
    }
    const velocityHead =
      input.velocityMetresPerSecond ** 2 /
      (2 * input.gravityMetresPerSecondSquared);
    const localHeadLossMetres = input.localLossCoefficient * velocityHead;
    const distributedHeadLossMetres =
      frictionFactorDarcy === null
        ? null
        : frictionFactorDarcy *
          (input.lengthMetres / input.diameterMetres) *
          velocityHead;
    const totalHeadLossMetres =
      distributedHeadLossMetres === null
        ? null
        : distributedHeadLossMetres + localHeadLossMetres;
    const pressureDropPascals =
      totalHeadLossMetres === null
        ? null
        : input.densityKilogramsPerCubicMetre *
          input.gravityMetresPerSecondSquared *
          totalHeadLossMetres;
    return {
      issues:
        regime === "transition"
          ? [
              toolWarning(
                "Regime transitório (2.000 ≤ Re ≤ 4.000): o fator de atrito e a perda distribuída não são determinados por uma correlação única nesta versão.",
              ),
            ]
          : undefined,
      ok: true,
      value: {
        areaSquareMetres: (Math.PI * input.diameterMetres ** 2) / 4,
        colebrookIterations,
        densityKilogramsPerCubicMetre: input.densityKilogramsPerCubicMetre,
        diameterMetres: input.diameterMetres,
        distributedHeadLossMetres,
        dynamicViscosityPascalSeconds: input.dynamicViscosityPascalSeconds,
        flowCubicMetresPerSecond: input.flowCubicMetresPerSecond,
        frictionFactorDarcy,
        frictionMethod,
        gravityMetresPerSecondSquared: input.gravityMetresPerSecondSquared,
        headLossGradient:
          distributedHeadLossMetres === null
            ? null
            : distributedHeadLossMetres / input.lengthMetres,
        headOutputUnitId: input.headOutputUnitId,
        kinematicViscositySquareMetresPerSecond:
          input.kinematicViscositySquareMetresPerSecond,
        lengthMetres: input.lengthMetres,
        localHeadLossMetres,
        localLossCoefficient: input.localLossCoefficient,
        precision: input.precision,
        pressureDropPascals,
        pressureOutputUnitId: input.pressureOutputUnitId,
        regime,
        relativeRoughness,
        reynoldsNumber,
        roughnessMetres: input.roughnessMetres,
        totalHeadLossMetres,
        velocityMetresPerSecond: input.velocityMetresPerSecond,
      },
    };
  },
  format: (result) => {
    const precision = clampPrecision(result.precision);
    const headUnit = getFlu01Unit("length", result.headOutputUnitId);
    const pressureUnit = getFlu01Unit("pressure", result.pressureOutputUnitId);
    const head = (value: number | null) =>
      value === null
        ? null
        : fromFlu01Canonical("length", value, result.headOutputUnitId);
    const pressure =
      result.pressureDropPascals === null
        ? null
        : fromFlu01Canonical(
            "pressure",
            result.pressureDropPascals,
            result.pressureOutputUnitId,
          );
    const regimeLabel = {
      laminar: "Laminar",
      transition: "Transição",
      turbulent: "Turbulento",
    }[result.regime];
    return {
      ok: true,
      value: {
        assumptions: [
          "Escoamento permanente, incompressível e plenamente desenvolvido em tubo circular cheio.",
          "D é o diâmetro interno/hidráulico; DN e NPS não são convertidos automaticamente.",
          "Perdas localizadas usam somente a soma K informada pelo usuário.",
        ],
        formula:
          "Re = ρvD/μ; h_f = f(L/D)(v²/2g); h_m = ΣK(v²/2g); Δp = ρgh_total",
        method: `${result.frictionMethod}${result.colebrookIterations ? ` — ${result.colebrookIterations} iterações` : ""}`,
        primary:
          result.totalHeadLossMetres === null
            ? {
                label: "Regime",
                text: `${regimeLabel} — perda distribuída não determinada`,
              }
            : formattedValue(
                "Perda de carga total",
                head(result.totalHeadLossMetres),
                headUnit.symbol,
                precision,
              ),
        values: [
          formattedValue(
            "Vazão (Q)",
            result.flowCubicMetresPerSecond,
            "m³/s",
            precision,
          ),
          formattedValue(
            "Velocidade média (v)",
            result.velocityMetresPerSecond,
            "m/s",
            precision,
          ),
          formattedValue(
            "Diâmetro interno (D)",
            result.diameterMetres,
            "m",
            precision,
          ),
          formattedValue(
            "Massa específica (ρ)",
            result.densityKilogramsPerCubicMetre,
            "kg/m³",
            precision,
          ),
          formattedValue(
            "Viscosidade dinâmica (μ)",
            result.dynamicViscosityPascalSeconds,
            "Pa·s",
            precision,
          ),
          formattedValue(
            "Viscosidade cinemática (ν)",
            result.kinematicViscositySquareMetresPerSecond,
            "m²/s",
            precision,
          ),
          formattedValue(
            "Número de Reynolds",
            result.reynoldsNumber,
            "",
            precision,
          ),
          { label: "Regime", text: regimeLabel },
          formattedValue(
            "Rugosidade absoluta (ε)",
            result.roughnessMetres,
            "m",
            precision,
          ),
          formattedValue(
            "Rugosidade relativa (ε/D)",
            result.relativeRoughness,
            "",
            precision,
          ),
          formattedValue(
            "Fator de atrito de Darcy (f)",
            result.frictionFactorDarcy,
            "",
            precision,
          ),
          formattedValue(
            "Perda distribuída (h_f)",
            head(result.distributedHeadLossMetres),
            headUnit.symbol,
            precision,
          ),
          formattedValue(
            "Perda localizada (h_m)",
            head(result.localHeadLossMetres),
            headUnit.symbol,
            precision,
          ),
          formattedValue(
            "Perda total",
            head(result.totalHeadLossMetres),
            headUnit.symbol,
            precision,
          ),
          formattedValue(
            "Queda de pressão equivalente",
            pressure,
            pressureUnit.symbol,
            precision,
          ),
          formattedValue(
            "Perda distribuída por comprimento",
            result.headLossGradient,
            "m/m",
            precision,
          ),
        ],
      },
    };
  },
});

export type Flu02Engine = typeof flu02Engine;

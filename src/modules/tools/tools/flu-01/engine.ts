import { NXT_FRAMEWORK_VERSION } from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { parsePtBrScientificNumber } from "../../framework/parsing";
import { createToolEngine } from "../../framework/pipeline";
import {
  clampPrecision,
  formatEngineeringNumber,
} from "../../framework/precision";
import { getFluidProperties } from "../../integrations/fluids/fluid-properties";
import type {
  Flu01CanonicalResult,
  Flu01FormattedResult,
  Flu01FormState,
} from "./types";
import {
  fromFlu01Canonical,
  getFlu01Unit,
  toFlu01Canonical,
  type Flu01Quantity,
} from "./units";

type Parsed = Omit<
  Flu01FormState,
  | "area"
  | "density"
  | "diameter"
  | "flow"
  | "gravity"
  | "head"
  | "massFlow"
  | "pressure"
  | "velocity"
> & {
  area: number;
  density: number;
  diameter: number;
  flow: number;
  gravity: number;
  head: number;
  massFlow: number;
  pressure: number;
  units: Readonly<
    Record<
      | "area"
      | "density"
      | "diameter"
      | "flow"
      | "gravity"
      | "head"
      | "massFlow"
      | "pressure"
      | "velocity",
      string
    >
  >;
  velocity: number;
};

type Normalized = Parsed & {
  areaSquareMetres: number;
  densityKilogramsPerCubicMetre: number;
  diameterMetres: number;
  flowCubicMetresPerSecond: number;
  gravityMetresPerSecondSquared: number;
  headMetres: number;
  massFlowKilogramsPerSecond: number;
  pressurePascals: number;
  velocityMetresPerSecond: number;
};

function numeric(value: string) {
  const parsed = parsePtBrScientificNumber(value);
  return parsed.ok ? parsed.value.value : Number.NaN;
}

function positive(value: number) {
  return Number.isFinite(value) && value > 0;
}

function outputDefinition(input: Normalized) {
  if (input.mode === "continuity") {
    const quantity: Flu01Quantity =
      input.continuityUnknown === "diameter"
        ? "length"
        : input.continuityUnknown;
    return {
      id: input.continuityUnknown,
      quantity,
      unitId:
        input.continuityUnknown === "diameter"
          ? input.units.diameter
          : input.units[input.continuityUnknown],
    };
  }
  if (input.mode === "mass-flow") {
    const quantity: Flu01Quantity =
      input.massFlowUnknown === "mass-flow"
        ? "mass-flow"
        : input.massFlowUnknown === "volume-flow"
          ? "flow"
          : "density";
    const unitId =
      input.massFlowUnknown === "mass-flow"
        ? input.units.massFlow
        : input.massFlowUnknown === "volume-flow"
          ? input.units.flow
          : input.units.density;
    return { id: input.massFlowUnknown, quantity, unitId };
  }
  const quantity: Flu01Quantity =
    input.pressureHeadUnknown === "head" ? "length" : input.pressureHeadUnknown;
  const unitId =
    input.pressureHeadUnknown === "head"
      ? input.units.head
      : input.units[input.pressureHeadUnknown];
  return { id: input.pressureHeadUnknown, quantity, unitId };
}

function requiredCanonicalValues(input: Normalized) {
  if (input.mode === "continuity") {
    const values: [string, number][] = [];
    if (input.continuityUnknown !== "flow")
      values.push(["flow", input.flowCubicMetresPerSecond]);
    if (input.continuityUnknown !== "velocity")
      values.push(["velocity", input.velocityMetresPerSecond]);
    if (
      input.continuityUnknown === "flow" ||
      input.continuityUnknown === "velocity"
    ) {
      values.push(
        input.geometryKind === "circular"
          ? ["diameter", input.diameterMetres]
          : ["area", input.areaSquareMetres],
      );
    }
    return values;
  }
  if (input.mode === "mass-flow") {
    return [
      ...(input.massFlowUnknown === "mass-flow"
        ? []
        : [["massFlow", input.massFlowKilogramsPerSecond] as [string, number]]),
      ...(input.massFlowUnknown === "volume-flow"
        ? []
        : [["flow", input.flowCubicMetresPerSecond] as [string, number]]),
      ...(input.massFlowUnknown === "density"
        ? []
        : [
            ["density", input.densityKilogramsPerCubicMetre] as [
              string,
              number,
            ],
          ]),
    ];
  }
  return [
    ...(input.pressureHeadUnknown === "pressure"
      ? []
      : [["pressure", input.pressurePascals] as [string, number]]),
    ...(input.pressureHeadUnknown === "head"
      ? []
      : [["head", input.headMetres] as [string, number]]),
    ...(input.pressureHeadUnknown === "density"
      ? []
      : [["density", input.densityKilogramsPerCubicMetre] as [string, number]]),
    ["gravity", input.gravityMetresPerSecondSquared] as [string, number],
  ];
}

function standardValue(
  label: string,
  value: number,
  symbol: string,
  precision: number,
) {
  return {
    label,
    text: `${formatEngineeringNumber(value, precision)} ${symbol}`,
  };
}

export const flu01Engine = createToolEngine<
  Flu01FormState,
  Parsed,
  Normalized,
  Flu01CanonicalResult,
  Flu01FormattedResult
>({
  engineVersion: "flu-01.1.0.0",
  frameworkVersion: NXT_FRAMEWORK_VERSION,
  parse: (raw) => ({
    ok: true,
    value: {
      ...raw,
      area: numeric(raw.area.value),
      density: numeric(raw.density.value),
      diameter: numeric(raw.diameter.value),
      flow: numeric(raw.flow.value),
      gravity: numeric(raw.gravity.value),
      head: numeric(raw.head.value),
      massFlow: numeric(raw.massFlow.value),
      pressure: numeric(raw.pressure.value),
      velocity: numeric(raw.velocity.value),
      units: {
        area: raw.area.unitId,
        density: raw.density.unitId,
        diameter: raw.diameter.unitId,
        flow: raw.flow.unitId,
        gravity: raw.gravity.unitId,
        head: raw.head.unitId,
        massFlow: raw.massFlow.unitId,
        pressure: raw.pressure.unitId,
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
      return {
        ok: true,
        value: {
          ...input,
          areaSquareMetres: toFlu01Canonical(
            "area",
            input.area,
            input.units.area,
          ),
          densityKilogramsPerCubicMetre: density,
          diameterMetres: toFlu01Canonical(
            "length",
            input.diameter,
            input.units.diameter,
          ),
          flowCubicMetresPerSecond: toFlu01Canonical(
            "flow",
            input.flow,
            input.units.flow,
          ),
          gravityMetresPerSecondSquared: toFlu01Canonical(
            "gravity",
            input.gravity,
            input.units.gravity,
          ),
          headMetres: toFlu01Canonical("length", input.head, input.units.head),
          massFlowKilogramsPerSecond: toFlu01Canonical(
            "mass-flow",
            input.massFlow,
            input.units.massFlow,
          ),
          pressurePascals: toFlu01Canonical(
            "pressure",
            input.pressure,
            input.units.pressure,
          ),
          velocityMetresPerSecond: toFlu01Canonical(
            "velocity",
            input.velocity,
            input.units.velocity,
          ),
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
    const invalid = requiredCanonicalValues(input).find(
      ([, value]) => !positive(value),
    );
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
    return { ok: true, value: input };
  },
  process: (input) => {
    const output = outputDefinition(input);
    if (input.mode === "continuity") {
      const knownArea =
        input.geometryKind === "circular"
          ? (Math.PI * input.diameterMetres ** 2) / 4
          : input.areaSquareMetres;
      let flow = input.flowCubicMetresPerSecond;
      let velocity = input.velocityMetresPerSecond;
      let area = knownArea;
      let diameter =
        input.geometryKind === "circular" ? input.diameterMetres : undefined;
      if (input.continuityUnknown === "flow") flow = area * velocity;
      if (input.continuityUnknown === "velocity") velocity = flow / area;
      if (input.continuityUnknown === "area") area = flow / velocity;
      if (input.continuityUnknown === "diameter") {
        area = flow / velocity;
        diameter = Math.sqrt((4 * area) / Math.PI);
      }
      const solvedCanonical =
        input.continuityUnknown === "flow"
          ? flow
          : input.continuityUnknown === "velocity"
            ? velocity
            : input.continuityUnknown === "area"
              ? area
              : (diameter ?? 0);
      return {
        ok: true,
        value: {
          flowState: {
            areaSquareMetres: area,
            diameterMetres: diameter,
            flowCubicMetresPerSecond: flow,
            velocityMetresPerSecond: velocity,
          },
          formula:
            input.continuityUnknown === "diameter"
              ? "D = √(4Q / πv)"
              : "Q = A × v; A = πD² / 4",
          mode: input.mode,
          outputUnitId: output.unitId,
          precision: input.precision,
          solved: { id: output.id, value: solvedCanonical },
          volumeFlowCubicMetresPerSecond: flow,
        },
      };
    }
    if (input.mode === "mass-flow") {
      let density = input.densityKilogramsPerCubicMetre;
      let flow = input.flowCubicMetresPerSecond;
      let massFlow = input.massFlowKilogramsPerSecond;
      if (input.massFlowUnknown === "mass-flow") massFlow = density * flow;
      if (input.massFlowUnknown === "volume-flow") flow = massFlow / density;
      if (input.massFlowUnknown === "density") density = massFlow / flow;
      const solved =
        input.massFlowUnknown === "mass-flow"
          ? massFlow
          : input.massFlowUnknown === "volume-flow"
            ? flow
            : density;
      return {
        ok: true,
        value: {
          densityKilogramsPerCubicMetre: density,
          formula: "ṁ = ρ × Q",
          massFlowKilogramsPerSecond: massFlow,
          mode: input.mode,
          outputUnitId: output.unitId,
          precision: input.precision,
          solved: { id: output.id, value: solved },
          volumeFlowCubicMetresPerSecond: flow,
        },
      };
    }
    let density = input.densityKilogramsPerCubicMetre;
    let head = input.headMetres;
    let pressure = input.pressurePascals;
    const gravity = input.gravityMetresPerSecondSquared;
    if (input.pressureHeadUnknown === "pressure")
      pressure = density * gravity * head;
    if (input.pressureHeadUnknown === "head")
      head = pressure / (density * gravity);
    if (input.pressureHeadUnknown === "density")
      density = pressure / (gravity * head);
    const solved =
      input.pressureHeadUnknown === "pressure"
        ? pressure
        : input.pressureHeadUnknown === "head"
          ? head
          : density;
    return {
      ok: true,
      value: {
        densityKilogramsPerCubicMetre: density,
        formula: "p = ρ × g × h",
        gravityMetresPerSecondSquared: gravity,
        headMetres: head,
        mode: input.mode,
        outputUnitId: output.unitId,
        precision: input.precision,
        pressurePascals: pressure,
        solved: { id: output.id, value: solved },
      },
    };
  },
  format: (result) => {
    const precision = clampPrecision(result.precision);
    const quantity: Flu01Quantity =
      result.solved.id === "diameter" || result.solved.id === "head"
        ? "length"
        : result.solved.id === "volume-flow"
          ? "flow"
          : (result.solved.id as Flu01Quantity);
    const outputUnit = getFlu01Unit(quantity, result.outputUnitId);
    const outputValue = fromFlu01Canonical(
      quantity,
      result.solved.value,
      result.outputUnitId,
    );
    const labels: Record<string, string> = {
      area: "Área interna",
      density: "Massa específica",
      diameter: "Diâmetro interno",
      flow: "Vazão volumétrica",
      head: "Carga de fluido",
      "mass-flow": "Vazão mássica",
      pressure: "Pressão",
      velocity: "Velocidade média",
      "volume-flow": "Vazão volumétrica",
    };
    const values = result.flowState
      ? [
          standardValue(
            "Vazão volumétrica",
            result.flowState.flowCubicMetresPerSecond,
            "m³/s",
            precision,
          ),
          standardValue(
            "Velocidade média",
            result.flowState.velocityMetresPerSecond,
            "m/s",
            precision,
          ),
          standardValue(
            "Área interna",
            result.flowState.areaSquareMetres,
            "m²",
            precision,
          ),
          ...(result.flowState.diameterMetres === undefined
            ? []
            : [
                standardValue(
                  "Diâmetro interno",
                  result.flowState.diameterMetres,
                  "m",
                  precision,
                ),
              ]),
        ]
      : result.mode === "mass-flow"
        ? [
            standardValue(
              "Vazão mássica",
              result.massFlowKilogramsPerSecond ?? 0,
              "kg/s",
              precision,
            ),
            standardValue(
              "Vazão volumétrica",
              result.volumeFlowCubicMetresPerSecond ?? 0,
              "m³/s",
              precision,
            ),
            standardValue(
              "Massa específica",
              result.densityKilogramsPerCubicMetre ?? 0,
              "kg/m³",
              precision,
            ),
          ]
        : [
            standardValue(
              "Pressão",
              result.pressurePascals ?? 0,
              "Pa",
              precision,
            ),
            standardValue(
              "Carga de fluido",
              result.headMetres ?? 0,
              "m",
              precision,
            ),
            standardValue(
              "Massa específica",
              result.densityKilogramsPerCubicMetre ?? 0,
              "kg/m³",
              precision,
            ),
            standardValue(
              "Gravidade",
              result.gravityMetresPerSecondSquared ?? 0,
              "m/s²",
              precision,
            ),
          ];
    return {
      ok: true,
      value: {
        assumptions:
          result.mode === "continuity"
            ? [
                "Velocidade média na seção; escoamento incompressível em regime permanente.",
                "Diâmetro é interno/hidráulico, nunca diâmetro nominal.",
              ]
            : result.mode === "mass-flow"
              ? [
                  "Massa específica constante no estado de referência informado.",
                ]
              : [
                  "Relação hidrostática entre dois níveis; não representa perda de pressão ou perda de carga.",
                ],
        formula: result.formula,
        model:
          result.mode === "continuity"
            ? "Continuidade"
            : result.mode === "mass-flow"
              ? "Vazão mássica"
              : "Pressão e carga",
        primary: {
          label: labels[result.solved.id] ?? result.solved.id,
          text: `${formatEngineeringNumber(outputValue, precision)} ${outputUnit.symbol}`,
        },
        values,
      },
    };
  },
});

export type Flu01Engine = typeof flu01Engine;

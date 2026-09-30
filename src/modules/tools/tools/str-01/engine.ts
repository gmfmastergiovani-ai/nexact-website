import {
  NXT_FRAMEWORK_VERSION,
  type ToolIssue,
} from "../../framework/contracts";
import { toolError } from "../../framework/issues";
import { parsePtBrNumber } from "../../framework/parsing";
import { createToolEngine } from "../../framework/pipeline";
import {
  clampPrecision,
  formatEngineeringNumber,
} from "../../framework/precision";
import { fromCanonicalUnit, toCanonicalUnit } from "../../framework/units";
import { analyzeBeam } from "./analysis";
import { isStr01LoadType, isStr01SupportType } from "./model";
import type {
  Str01BeamModel,
  Str01CanonicalResult,
  Str01FormattedResult,
  Str01RawInput,
} from "./types";
import {
  getStr01DistributedLoadUnit,
  getStr01ForceUnit,
  getStr01LengthUnit,
} from "./units";

const MAX_SPAN_METRES = 1e6;
const MAX_FORCE_NEWTONS = 1e12;
const MAX_INTENSITY_NEWTONS_PER_METRE = 1e12;

type ParsedInput = Omit<
  Str01RawInput,
  | "distributedIntensity"
  | "loadEnd"
  | "loadStart"
  | "pointMagnitude"
  | "pointPosition"
  | "span"
> & {
  distributedIntensity?: number;
  loadEnd?: number;
  loadStart?: number;
  pointMagnitude?: number;
  pointPosition?: number;
  span: number;
};

type NormalizedInput = ParsedInput & {
  distributedIntensity?: number;
  loadEnd?: number;
  loadStart?: number;
  pointMagnitude?: number;
  pointPosition?: number;
  span: number;
};

function parseField(raw: string, field: string) {
  const parsed = parsePtBrNumber(raw, field);
  return parsed.ok ? { ok: true as const, value: parsed.value.value } : parsed;
}

function formatValue(value: number, precision: number, unit: string) {
  return `${formatEngineeringNumber(value, precision)} ${unit}`;
}

export const str01Engine = createToolEngine<
  Str01RawInput,
  ParsedInput,
  NormalizedInput,
  Str01CanonicalResult,
  Str01FormattedResult
>({
  engineVersion: "str-01.1.0.0",
  format: (canonical) => {
    const lengthUnit = getStr01LengthUnit(canonical.lengthUnit);
    const forceUnit = getStr01ForceUnit(canonical.forceUnit);
    if (!lengthUnit || !forceUnit) {
      return {
        issues: [toolError("UNSUPPORTED", "Unidade de apresentação inválida.")],
        ok: false,
      };
    }
    const precision = clampPrecision(canonical.precision);
    const force = (value: number) =>
      formatValue(
        fromCanonicalUnit(value, forceUnit),
        precision,
        forceUnit.symbol,
      );
    const momentUnit = canonical.forceUnit === "kN" ? "kN·m" : "N·m";
    const momentFactor = canonical.forceUnit === "kN" ? 1_000 : 1;
    const moment = (value: number) =>
      formatValue(value / momentFactor, precision, momentUnit);
    const position = (value: number) =>
      formatValue(
        fromCanonicalUnit(value, lengthUnit),
        precision,
        lengthUnit.symbol,
      );
    const at = (
      extreme: { value: number; xMetres: number },
      formatter: (value: number) => string,
    ) => `${formatter(extreme.value)} em x = ${position(extreme.xMetres)}`;
    const reactions = [
      {
        label:
          canonical.model.supportType === "cantilever"
            ? "Reação vertical no engaste Rᴀ (para cima +)"
            : "Reação vertical no apoio A (para cima +)",
        value: force(canonical.reactions.leftVerticalNewtons),
      },
      ...(canonical.reactions.rightVerticalNewtons === null
        ? []
        : [
            {
              label: "Reação vertical no apoio B (para cima +)",
              value: force(canonical.reactions.rightVerticalNewtons),
            },
          ]),
      ...(canonical.reactions.fixedMomentNewtonMetres === null
        ? []
        : [
            {
              label: "Momento de reação no engaste Mᴀ (anti-horário +)",
              value: moment(canonical.reactions.fixedMomentNewtonMetres),
            },
          ]),
    ];
    const extrema = {
      maximumMoment: at(canonical.extrema.maximumMoment, moment),
      maximumShear: at(canonical.extrema.maximumShear, force),
      minimumMoment: at(canonical.extrema.minimumMoment, moment),
      minimumShear: at(canonical.extrema.minimumShear, force),
    };
    const forceResidual = formatValue(
      canonical.equilibrium.forceResidualNewtons,
      Math.max(precision, 3),
      "N",
    );
    const momentResidual = formatValue(
      canonical.equilibrium.momentResidualNewtonMetres,
      Math.max(precision, 3),
      "N·m",
    );
    const equilibrium = {
      forceResidual,
      momentResidual,
      status: canonical.equilibrium.passed
        ? "Equilíbrio estático verificado"
        : "Falha na verificação interna de equilíbrio",
    };
    return {
      ok: true,
      value: {
        equilibrium,
        extrema,
        momentUnit,
        reactions,
        resultText: [
          ...reactions.map(
            (reaction) => `${reaction.label}: ${reaction.value}`,
          ),
          `V máximo: ${extrema.maximumShear}`,
          `V mínimo: ${extrema.minimumShear}`,
          `M máximo: ${extrema.maximumMoment}`,
          `M mínimo: ${extrema.minimumMoment}`,
          `${equilibrium.status}; ΣFy residual = ${forceResidual}; ΣM₀ residual = ${momentResidual}.`,
        ].join("\n"),
        shearUnit: canonical.forceUnit,
      },
    };
  },
  frameworkVersion: NXT_FRAMEWORK_VERSION,
  normalize: (input) => {
    const lengthUnit = getStr01LengthUnit(input.lengthUnit);
    const forceUnit = getStr01ForceUnit(input.forceUnit);
    const distributedUnit = getStr01DistributedLoadUnit(
      input.distributedLoadUnit,
    );
    if (
      !lengthUnit ||
      !forceUnit ||
      !distributedUnit ||
      !isStr01SupportType(input.supportType) ||
      !isStr01LoadType(input.loadType)
    ) {
      return {
        issues: [
          toolError("UNSUPPORTED", "Modelo, carga ou unidade não suportada."),
        ],
        ok: false,
      };
    }
    return {
      ok: true,
      value: {
        ...input,
        distributedIntensity:
          input.distributedIntensity === undefined
            ? undefined
            : toCanonicalUnit(input.distributedIntensity, distributedUnit),
        loadEnd:
          input.loadEnd === undefined
            ? undefined
            : toCanonicalUnit(input.loadEnd, lengthUnit),
        loadStart:
          input.loadStart === undefined
            ? undefined
            : toCanonicalUnit(input.loadStart, lengthUnit),
        pointMagnitude:
          input.pointMagnitude === undefined
            ? undefined
            : toCanonicalUnit(input.pointMagnitude, forceUnit),
        pointPosition:
          input.pointPosition === undefined
            ? undefined
            : toCanonicalUnit(input.pointPosition, lengthUnit),
        span: toCanonicalUnit(input.span, lengthUnit),
      },
    };
  },
  parse: (raw) => {
    const parsed: Array<readonly [string, ReturnType<typeof parseField>]> = [
      ["span", parseField(raw.span, "span")],
    ];
    if (raw.loadType === "point") {
      parsed.push(
        ["pointMagnitude", parseField(raw.pointMagnitude, "pointMagnitude")],
        ["pointPosition", parseField(raw.pointPosition, "pointPosition")],
      );
    } else {
      parsed.push([
        "distributedIntensity",
        parseField(raw.distributedIntensity, "distributedIntensity"),
      ]);
      if (raw.loadType === "uniform-partial") {
        parsed.push(
          ["loadStart", parseField(raw.loadStart, "loadStart")],
          ["loadEnd", parseField(raw.loadEnd, "loadEnd")],
        );
      }
    }
    const issues = parsed.flatMap(([, result]) =>
      result.ok ? [] : result.issues,
    );
    if (issues.length > 0) return { issues, ok: false };
    const values = Object.fromEntries(
      parsed.map(([field, result]) => [field, result.ok ? result.value : 0]),
    );
    return {
      ok: true,
      value: {
        distributedIntensity: values.distributedIntensity,
        distributedLoadUnit: raw.distributedLoadUnit,
        forceUnit: raw.forceUnit,
        lengthUnit: raw.lengthUnit,
        loadEnd: values.loadEnd,
        loadStart: values.loadStart,
        loadType: raw.loadType,
        pointMagnitude: values.pointMagnitude,
        pointPosition: values.pointPosition,
        precision: raw.precision,
        span: values.span,
        supportType: raw.supportType,
      } as ParsedInput,
    };
  },
  process: (input) => {
    const model: Str01BeamModel = {
      loads:
        input.loadType === "point"
          ? [
              {
                magnitudeNewtons: input.pointMagnitude!,
                positionMetres: input.pointPosition!,
                type: "point" as const,
              },
            ]
          : [
              {
                endMetres:
                  input.loadType === "uniform-full"
                    ? input.span
                    : input.loadEnd!,
                intensityNewtonsPerMetre: input.distributedIntensity!,
                startMetres:
                  input.loadType === "uniform-full" ? 0 : input.loadStart!,
                type: "uniform" as const,
              },
            ],
      spanMetres: input.span,
      supportType: input.supportType as Str01BeamModel["supportType"],
    };
    const analysis = analyzeBeam(model);
    if (!analysis.equilibrium.passed) {
      return {
        issues: [
          toolError(
            "PROCESSING_FAILED",
            "A verificação interna de equilíbrio não convergiu dentro da tolerância.",
          ),
        ],
        ok: false,
      };
    }
    return {
      ok: true,
      value: {
        ...analysis,
        forceUnit: input.forceUnit as Str01CanonicalResult["forceUnit"],
        lengthUnit: input.lengthUnit as Str01CanonicalResult["lengthUnit"],
        model,
        precision: clampPrecision(input.precision),
      },
    };
  },
  validate: (input) => {
    const issues: ToolIssue[] = [];
    if (input.span <= 0 || input.span > MAX_SPAN_METRES) {
      issues.push(
        toolError(
          "INPUT_INVALID",
          `O comprimento deve ser maior que zero e não pode exceder ${MAX_SPAN_METRES.toLocaleString("pt-BR")} m.`,
          "span",
        ),
      );
    }
    if (
      !Number.isInteger(input.precision) ||
      input.precision < 0 ||
      input.precision > 8
    ) {
      issues.push(
        toolError(
          "INPUT_INVALID",
          "A precisão deve ficar entre 0 e 8 casas.",
          "precision",
        ),
      );
    }
    if (input.loadType === "point") {
      if (
        input.pointMagnitude === undefined ||
        input.pointMagnitude <= 0 ||
        input.pointMagnitude > MAX_FORCE_NEWTONS
      ) {
        issues.push(
          toolError(
            "INPUT_INVALID",
            "A carga concentrada deve ser positiva, vertical para baixo e respeitar o limite seguro.",
            "pointMagnitude",
          ),
        );
      }
      if (
        input.pointPosition === undefined ||
        input.pointPosition < 0 ||
        input.pointPosition > input.span
      ) {
        issues.push(
          toolError(
            "INPUT_INVALID",
            "A posição da carga deve estar entre 0 e o comprimento da viga.",
            "pointPosition",
          ),
        );
      }
    } else {
      if (
        input.distributedIntensity === undefined ||
        input.distributedIntensity <= 0 ||
        input.distributedIntensity > MAX_INTENSITY_NEWTONS_PER_METRE
      ) {
        issues.push(
          toolError(
            "INPUT_INVALID",
            "A carga distribuída deve ser positiva, vertical para baixo e respeitar o limite seguro.",
            "distributedIntensity",
          ),
        );
      }
      if (input.loadType === "uniform-partial") {
        if (
          input.loadStart === undefined ||
          input.loadStart < 0 ||
          input.loadStart >= input.span
        ) {
          issues.push(
            toolError(
              "INPUT_INVALID",
              "O início do trecho deve estar dentro da viga.",
              "loadStart",
            ),
          );
        }
        if (
          input.loadEnd === undefined ||
          input.loadEnd <= 0 ||
          input.loadEnd > input.span
        ) {
          issues.push(
            toolError(
              "INPUT_INVALID",
              "O fim do trecho deve estar dentro da viga.",
              "loadEnd",
            ),
          );
        }
        if (
          input.loadStart !== undefined &&
          input.loadEnd !== undefined &&
          input.loadStart >= input.loadEnd
        ) {
          issues.push(
            toolError(
              "INPUT_INVALID",
              "O fim do trecho deve ser maior que o início.",
              "loadEnd",
            ),
          );
        }
      }
    }
    return issues.length > 0
      ? { issues, ok: false }
      : { ok: true, value: input };
  },
});

export type Str01Engine = typeof str01Engine;

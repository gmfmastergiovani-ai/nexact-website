import {
  NXT_FRAMEWORK_VERSION,
  type ToolIssue,
} from "../../framework/contracts";
import { toolError, toolWarning } from "../../framework/issues";
import { parsePtBrNumber } from "../../framework/parsing";
import { createToolEngine } from "../../framework/pipeline";
import {
  clampPrecision,
  formatEngineeringNumber,
} from "../../framework/precision";
import { fromCanonicalUnit, toCanonicalUnit } from "../../framework/units";
import {
  formatAzimuthDms,
  formatQuadrantBearing,
  normalizeAzimuth,
  parseDmsAzimuth,
} from "./angles";
import type {
  Top01CanonicalResult,
  Top01FormattedResult,
  Top01RawInput,
} from "./types";
import { getTop01LengthUnit } from "./units";

const MAX_CANONICAL_VALUE = 1e12;

type ParsedInput = Omit<
  Top01RawInput,
  "azimuth" | "distance" | "endEast" | "endNorth" | "startEast" | "startNorth"
> & {
  azimuth: number;
  distance: number;
  endEast: number;
  endNorth: number;
  startEast: number;
  startNorth: number;
};

type NormalizedInput = ParsedInput;

function cleanCardinalResidual(value: number, distance: number) {
  return Math.abs(value) <= Math.max(1, distance) * 1e-14 ? 0 : value;
}

function withinSafeMagnitude(values: readonly number[]) {
  return values.every(
    (value) => Number.isFinite(value) && Math.abs(value) <= MAX_CANONICAL_VALUE,
  );
}

export const top01Engine = createToolEngine<
  Top01RawInput,
  ParsedInput,
  NormalizedInput,
  Top01CanonicalResult,
  Top01FormattedResult
>({
  engineVersion: "top-01.1.0.0",
  format: (canonical) => {
    const unit = getTop01LengthUnit(canonical.unit);
    if (!unit) {
      return {
        issues: [toolError("UNSUPPORTED", "Unidade linear inválida.")],
        ok: false,
      };
    }
    const precision = clampPrecision(canonical.precision);
    const length = (value: number) =>
      `${formatEngineeringNumber(fromCanonicalUnit(value, unit), precision)} ${unit.symbol}`;
    const coordinate = (value: number) =>
      formatEngineeringNumber(fromCanonicalUnit(value, unit), precision);
    const startEast = coordinate(canonical.startEastMetres);
    const startNorth = coordinate(canonical.startNorthMetres);
    const endEast = coordinate(canonical.endEastMetres);
    const endNorth = coordinate(canonical.endNorthMetres);
    const deltaEast = length(canonical.deltaEastMetres);
    const deltaNorth = length(canonical.deltaNorthMetres);
    const distance = length(canonical.distanceMetres);
    const azimuthDecimal = `${formatEngineeringNumber(canonical.azimuthDegrees, precision)}°`;
    const azimuthDms = formatAzimuthDms(canonical.azimuthDegrees, precision);
    const quadrant = formatQuadrantBearing(canonical.azimuthDegrees, precision);
    const summary =
      canonical.mode === "direct"
        ? `Do ponto (${startEast}; ${startNorth}), o azimute ${azimuthDecimal} e a distância ${distance} chegam ao ponto (${endEast}; ${endNorth}).`
        : `Do ponto (${startEast}; ${startNorth}) ao ponto (${endEast}; ${endNorth}), a distância é ${distance} e o azimute é ${azimuthDecimal}.`;
    return {
      ok: true,
      value: {
        azimuthDecimal,
        azimuthDms,
        deltaEast,
        deltaNorth,
        distance,
        endEast: `${endEast} ${unit.symbol}`,
        endNorth: `${endNorth} ${unit.symbol}`,
        quadrant,
        resultText: [
          `E/X inicial: ${startEast} ${unit.symbol}`,
          `N/Y inicial: ${startNorth} ${unit.symbol}`,
          `E/X final: ${endEast} ${unit.symbol}`,
          `N/Y final: ${endNorth} ${unit.symbol}`,
          `ΔE: ${deltaEast}`,
          `ΔN: ${deltaNorth}`,
          `Distância horizontal: ${distance}`,
          `Azimute decimal: ${azimuthDecimal}`,
          `Azimute DMS: ${azimuthDms}`,
          `Rumo/quadrante: ${quadrant}`,
        ].join("\n"),
        startEast: `${startEast} ${unit.symbol}`,
        startNorth: `${startNorth} ${unit.symbol}`,
        summary,
      },
    };
  },
  frameworkVersion: NXT_FRAMEWORK_VERSION,
  normalize: (input) => {
    const unit = getTop01LengthUnit(input.unit);
    if (!unit) {
      return {
        issues: [toolError("UNSUPPORTED", "Unidade linear não suportada.")],
        ok: false,
      };
    }
    return {
      ok: true,
      value: {
        ...input,
        azimuth: normalizeAzimuth(input.azimuth),
        distance: toCanonicalUnit(input.distance, unit),
        endEast: toCanonicalUnit(input.endEast, unit),
        endNorth: toCanonicalUnit(input.endNorth, unit),
        startEast: toCanonicalUnit(input.startEast, unit),
        startNorth: toCanonicalUnit(input.startNorth, unit),
      },
    };
  },
  parse: (raw) => {
    if (raw.mode !== "direct" && raw.mode !== "inverse") {
      return {
        issues: [toolError("UNSUPPORTED", "Modo COGO não suportado.")],
        ok: false,
      };
    }
    const fields =
      raw.mode === "direct"
        ? (["startEast", "startNorth", "distance"] as const)
        : (["startEast", "startNorth", "endEast", "endNorth"] as const);
    const parsed = Object.fromEntries(
      fields.map((field) => [field, parsePtBrNumber(raw[field], field)]),
    ) as Record<(typeof fields)[number], ReturnType<typeof parsePtBrNumber>>;
    const issues = fields.flatMap((field) =>
      parsed[field].ok ? [] : parsed[field].issues,
    );
    let azimuth = 0;
    if (raw.mode === "direct") {
      const parsedAzimuth =
        raw.angleFormat === "decimal"
          ? parsePtBrNumber(raw.azimuth, "azimuth")
          : raw.angleFormat === "dms"
            ? parseDmsAzimuth(raw.azimuth)
            : {
                issues: [
                  toolError(
                    "UNSUPPORTED",
                    "Formato angular não suportado.",
                    "angleFormat",
                  ),
                ],
                ok: false as const,
              };
      if (!parsedAzimuth.ok) issues.push(...parsedAzimuth.issues);
      else
        azimuth =
          typeof parsedAzimuth.value === "number"
            ? parsedAzimuth.value
            : parsedAzimuth.value.value;
    }
    if (issues.length > 0) return { issues, ok: false };
    const numberValue = (field: (typeof fields)[number]) => {
      const value = parsed[field];
      return value.ok ? value.value.value : 0;
    };
    return {
      ok: true,
      value: {
        ...raw,
        azimuth,
        distance:
          raw.mode === "direct"
            ? numberValue("distance" as (typeof fields)[number])
            : 0,
        endEast:
          raw.mode === "inverse"
            ? numberValue("endEast" as (typeof fields)[number])
            : 0,
        endNorth:
          raw.mode === "inverse"
            ? numberValue("endNorth" as (typeof fields)[number])
            : 0,
        startEast: numberValue("startEast"),
        startNorth: numberValue("startNorth"),
      },
    };
  },
  process: (input) => {
    const startEast = input.startEast;
    const startNorth = input.startNorth;
    let endEast = input.endEast;
    let endNorth = input.endNorth;
    let deltaEast = 0;
    let deltaNorth = 0;
    let distance = input.distance;
    let azimuth = input.azimuth;

    if (input.mode === "direct") {
      const radians = (azimuth * Math.PI) / 180;
      deltaEast = cleanCardinalResidual(distance * Math.sin(radians), distance);
      deltaNorth = cleanCardinalResidual(
        distance * Math.cos(radians),
        distance,
      );
      endEast = startEast + deltaEast;
      endNorth = startNorth + deltaNorth;
    } else {
      deltaEast = endEast - startEast;
      deltaNorth = endNorth - startNorth;
      distance = Math.hypot(deltaEast, deltaNorth);
      azimuth = normalizeAzimuth(
        (Math.atan2(deltaEast, deltaNorth) * 180) / Math.PI,
      );
    }
    if (
      ![
        startEast,
        startNorth,
        endEast,
        endNorth,
        deltaEast,
        deltaNorth,
        distance,
        azimuth,
      ].every(Number.isFinite)
    ) {
      return {
        issues: [
          toolError(
            "LIMIT_EXCEEDED",
            "O resultado excede o limite numérico seguro.",
          ),
        ],
        ok: false,
      };
    }
    return {
      issues:
        input.mode === "direct" && distance === 0
          ? [
              toolWarning(
                "Distância zero: o ponto final coincide com o inicial; o azimute informado não altera as coordenadas.",
              ),
            ]
          : undefined,
      ok: true,
      value: {
        azimuthDegrees: azimuth,
        deltaEastMetres: deltaEast,
        deltaNorthMetres: deltaNorth,
        distanceMetres: distance,
        endEastMetres: endEast,
        endNorthMetres: endNorth,
        mode: input.mode as Top01CanonicalResult["mode"],
        precision: clampPrecision(input.precision),
        startEastMetres: startEast,
        startNorthMetres: startNorth,
        unit: input.unit as Top01CanonicalResult["unit"],
      },
    };
  },
  validate: (input) => {
    const issues: ToolIssue[] = [];
    if (!getTop01LengthUnit(input.unit)) {
      return {
        issues: [toolError("UNSUPPORTED", "Unidade linear não suportada.")],
        ok: false,
      };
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
    const values =
      input.mode === "direct"
        ? [input.startEast, input.startNorth, input.distance]
        : [input.startEast, input.startNorth, input.endEast, input.endNorth];
    if (!withinSafeMagnitude(values)) {
      issues.push(
        toolError(
          "LIMIT_EXCEEDED",
          "Coordenadas ou distância excedem o limite de 10¹² m.",
        ),
      );
    }
    if (input.mode === "direct" && input.distance < 0) {
      issues.push(
        toolError(
          "INPUT_INVALID",
          "A distância horizontal não pode ser negativa.",
          "distance",
        ),
      );
    }
    if (
      input.mode === "inverse" &&
      input.startEast === input.endEast &&
      input.startNorth === input.endNorth
    ) {
      issues.push(
        toolError(
          "INPUT_INVALID",
          "Os pontos coincidem; distância é zero e o azimute fica indeterminado.",
        ),
      );
    }
    return issues.length > 0
      ? { issues, ok: false }
      : { ok: true, value: input };
  },
});

export type Top01Engine = typeof top01Engine;

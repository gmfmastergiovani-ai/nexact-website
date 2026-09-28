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
import { getCal01Mode } from "./model";
import type {
  Cal01CanonicalResult,
  Cal01FormattedResult,
  Cal01RawInput,
} from "./types";
import { getCal01LengthUnit } from "./units";

const MAX_CANONICAL_LENGTH = 1e15;

type ParsedInput = Omit<Cal01RawInput, "firstValue" | "secondValue"> & {
  firstValue: number;
  secondValue: number;
};

type NormalizedInput = ParsedInput;

function resultDirection(vertical: number): Cal01CanonicalResult["direction"] {
  if (vertical === 0) return "level";
  return vertical > 0 ? "up" : "down";
}

function finiteGeometry(values: readonly number[]) {
  return values.every(
    (value) =>
      Number.isFinite(value) && Math.abs(value) <= MAX_CANONICAL_LENGTH,
  );
}

export const cal01Engine = createToolEngine<
  Cal01RawInput,
  ParsedInput,
  NormalizedInput,
  Cal01CanonicalResult,
  Cal01FormattedResult
>({
  engineVersion: "cal-01.1.0.0",
  format: (canonical) => {
    const unit = getCal01LengthUnit(canonical.unit);
    if (!unit) {
      return {
        issues: [toolError("UNSUPPORTED", "Unidade de comprimento inválida.")],
        ok: false,
      };
    }
    const precision = clampPrecision(canonical.precision);
    const length = (value: number) =>
      `${formatEngineeringNumber(fromCanonicalUnit(value, unit), precision)} ${unit.symbol}`;
    const horizontal = length(canonical.horizontalMetres);
    const vertical = length(canonical.verticalMetres);
    const inclined = length(canonical.inclinedMetres);
    const slope = `${formatEngineeringNumber(canonical.slopePercent, precision)} %`;
    const angle = `${formatEngineeringNumber(canonical.angleDegrees, precision)}°`;
    const direction =
      canonical.direction === "level"
        ? "nível"
        : canonical.direction === "up"
          ? "subida"
          : "descida";
    const ratio =
      canonical.ratioN === null
        ? "1:∞ (nível)"
        : `1:${formatEngineeringNumber(canonical.ratioN, precision)} (${direction})`;
    return {
      ok: true,
      value: {
        angle,
        direction,
        horizontal,
        inclined,
        ratio,
        resultText: [
          `Horizontal H: ${horizontal}`,
          `Desnível V: ${vertical}`,
          `Comprimento inclinado L: ${inclined}`,
          `Inclinação: ${slope}`,
          `Ângulo θ: ${angle}`,
          `Razão: ${ratio}`,
        ].join("\n"),
        slope,
        vertical,
      },
    };
  },
  frameworkVersion: NXT_FRAMEWORK_VERSION,
  normalize: (input) => {
    const mode = getCal01Mode(input.mode);
    const unit = getCal01LengthUnit(input.unit);
    if (!mode || !unit) {
      return {
        issues: [toolError("UNSUPPORTED", "Modo ou unidade não suportado.")],
        ok: false,
      };
    }
    return {
      ok: true,
      value: {
        ...input,
        firstValue:
          mode.first === "horizontal" || mode.first === "inclined"
            ? toCanonicalUnit(input.firstValue, unit)
            : input.firstValue,
        secondValue:
          mode.second === "vertical"
            ? toCanonicalUnit(input.secondValue, unit)
            : input.secondValue,
      },
    };
  },
  parse: (raw) => {
    const first = parsePtBrNumber(raw.firstValue, "firstValue");
    const second = parsePtBrNumber(raw.secondValue, "secondValue");
    const issues = [
      ...(first.ok ? [] : first.issues),
      ...(second.ok ? [] : second.issues),
    ];
    return first.ok && second.ok
      ? {
          ok: true,
          value: {
            ...raw,
            firstValue: first.value.value,
            secondValue: second.value.value,
          },
        }
      : { issues, ok: false };
  },
  process: (input) => {
    let horizontal = 0;
    let vertical = 0;
    let inclined = 0;
    switch (input.mode) {
      case "horizontal-vertical":
        horizontal = input.firstValue;
        vertical = input.secondValue;
        inclined = Math.hypot(horizontal, vertical);
        break;
      case "horizontal-percent":
        horizontal = input.firstValue;
        vertical = (horizontal * input.secondValue) / 100;
        inclined = Math.hypot(horizontal, vertical);
        break;
      case "horizontal-angle": {
        horizontal = input.firstValue;
        vertical = horizontal * Math.tan((input.secondValue * Math.PI) / 180);
        inclined = Math.hypot(horizontal, vertical);
        break;
      }
      case "horizontal-ratio":
        horizontal = input.firstValue;
        vertical =
          (input.direction === "down" ? -1 : 1) *
          (horizontal / input.secondValue);
        inclined = Math.hypot(horizontal, vertical);
        break;
      case "inclined-angle": {
        inclined = input.firstValue;
        const radians = (input.secondValue * Math.PI) / 180;
        horizontal = inclined * Math.cos(radians);
        vertical = inclined * Math.sin(radians);
        break;
      }
      case "inclined-vertical":
        inclined = input.firstValue;
        vertical = input.secondValue;
        horizontal = Math.sqrt(
          (inclined - Math.abs(vertical)) * (inclined + Math.abs(vertical)),
        );
        break;
      default:
        return {
          issues: [toolError("UNSUPPORTED", "Modo de cálculo não suportado.")],
          ok: false,
        };
    }
    if (!finiteGeometry([horizontal, vertical, inclined]) || horizontal <= 0) {
      return {
        issues: [
          toolError(
            "LIMIT_EXCEEDED",
            "A geometria excede o limite numérico seguro ou se aproxima demais da vertical.",
          ),
        ],
        ok: false,
      };
    }
    const slopePercent = (100 * vertical) / horizontal;
    const angleDegrees = (Math.atan2(vertical, horizontal) * 180) / Math.PI;
    const ratioN = vertical === 0 ? null : horizontal / Math.abs(vertical);
    if (!finiteGeometry([slopePercent, angleDegrees, ratioN ?? 0])) {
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
      ok: true,
      value: {
        angleDegrees,
        direction: resultDirection(vertical),
        horizontalMetres: horizontal,
        inclinedMetres: inclined,
        precision: clampPrecision(input.precision),
        ratioN,
        slopePercent,
        unit: input.unit as Cal01CanonicalResult["unit"],
        verticalMetres: vertical,
      },
    };
  },
  validate: (input) => {
    const mode = getCal01Mode(input.mode);
    const issues: ToolIssue[] = [];
    if (!mode || !getCal01LengthUnit(input.unit)) {
      return {
        issues: [toolError("UNSUPPORTED", "Modo ou unidade não suportado.")],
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
    if (input.firstValue <= 0) {
      issues.push(
        toolError(
          "INPUT_INVALID",
          `${mode.first === "horizontal" ? "A projeção horizontal H" : "O comprimento inclinado L"} deve ser maior que zero.`,
          "firstValue",
        ),
      );
    }
    if (
      Math.abs(input.firstValue) > MAX_CANONICAL_LENGTH ||
      Math.abs(input.secondValue) > MAX_CANONICAL_LENGTH
    ) {
      issues.push(
        toolError(
          "LIMIT_EXCEEDED",
          "Um dos valores excede o limite numérico seguro.",
        ),
      );
    }
    if (mode.second === "angle" && Math.abs(input.secondValue) >= 90) {
      issues.push(
        toolError(
          "INPUT_INVALID",
          "O ângulo deve ser maior que -90° e menor que 90°.",
          "secondValue",
        ),
      );
    }
    if (mode.second === "ratio" && input.secondValue <= 0) {
      issues.push(
        toolError(
          "INPUT_INVALID",
          "O valor n da razão 1:n deve ser maior que zero.",
          "secondValue",
        ),
      );
    }
    if (
      input.mode === "horizontal-ratio" &&
      input.direction !== "up" &&
      input.direction !== "down"
    ) {
      issues.push(
        toolError("INPUT_INVALID", "Selecione subida ou descida.", "direction"),
      );
    }
    if (input.mode === "inclined-vertical") {
      if (Math.abs(input.secondValue) > input.firstValue) {
        issues.push(
          toolError(
            "INPUT_INVALID",
            "O módulo do desnível V não pode superar o comprimento inclinado L.",
            "secondValue",
          ),
        );
      } else if (Math.abs(input.secondValue) === input.firstValue) {
        issues.push(
          toolError(
            "INPUT_INVALID",
            "L e |V| iguais formam uma vertical: percentual e razão ficam indefinidos.",
            "secondValue",
          ),
        );
      }
    }
    return issues.length > 0
      ? { issues, ok: false }
      : { ok: true, value: input };
  },
});

export type Cal01Engine = typeof cal01Engine;

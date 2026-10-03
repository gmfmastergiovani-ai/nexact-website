import type { ToolStageResult } from "./contracts";
import { toolError } from "./issues";

const PLAIN_NUMBER = /^[+-]?\d+(?:[.,]\d+)?$/;
const PT_BR_GROUPED_NUMBER = /^[+-]?\d{1,3}(?:\.\d{3})*,\d+$/;
const AMBIGUOUS_DOT_GROUP = /^[+-]?\d{1,3}\.\d{3}$/;

export type ParsedNumber = {
  normalized: string;
  value: number;
};

export function parsePtBrNumber(
  raw: string,
  field?: string,
): ToolStageResult<ParsedNumber> {
  const input = raw.trim();
  if (!input || /\s/.test(input)) {
    return {
      issues: [
        toolError(
          "INPUT_INVALID",
          "Informe um número sem espaços internos.",
          field,
        ),
      ],
      ok: false,
    };
  }

  const hasComma = input.includes(",");
  const hasDot = input.includes(".");
  let normalized = input;

  if (hasComma && hasDot) {
    if (!PT_BR_GROUPED_NUMBER.test(input)) {
      return {
        issues: [
          toolError(
            "INPUT_INVALID",
            "Separadores ambíguos. Use vírgula decimal no formato pt-BR.",
            field,
          ),
        ],
        ok: false,
      };
    }
    normalized = input.replaceAll(".", "").replace(",", ".");
  } else if (hasComma) {
    if ((input.match(/,/g) ?? []).length !== 1 || !PLAIN_NUMBER.test(input)) {
      return {
        issues: [toolError("INPUT_INVALID", "Número decimal inválido.", field)],
        ok: false,
      };
    }
    normalized = input.replace(",", ".");
  } else if (hasDot) {
    if (!PLAIN_NUMBER.test(input) || AMBIGUOUS_DOT_GROUP.test(input)) {
      return {
        issues: [
          toolError(
            "INPUT_INVALID",
            "Valor ambíguo. Use vírgula para decimais ou remova o separador de milhar.",
            field,
          ),
        ],
        ok: false,
      };
    }
  } else if (!/^[+-]?\d+$/.test(input)) {
    return {
      issues: [toolError("INPUT_INVALID", "Número inválido.", field)],
      ok: false,
    };
  }

  const value = Number(normalized);
  if (!Number.isFinite(value)) {
    return {
      issues: [
        toolError("INPUT_INVALID", "Número fora da faixa suportada.", field),
      ],
      ok: false,
    };
  }

  return { ok: true, value: { normalized, value } };
}

export function parsePtBrScientificNumber(
  raw: string,
  field?: string,
): ToolStageResult<ParsedNumber> {
  const input = raw.trim();
  const match = input.match(/^(.+?)(?:[eE]([+-]?\d+))?$/);
  if (!match) {
    return {
      issues: [toolError("INPUT_INVALID", "Número inválido.", field)],
      ok: false,
    };
  }

  const mantissa = parsePtBrNumber(match[1], field);
  if (!mantissa.ok) return mantissa;
  const exponent = match[2] === undefined ? 0 : Number(match[2]);
  if (!Number.isSafeInteger(exponent)) {
    return {
      issues: [
        toolError("INPUT_INVALID", "Expoente fora da faixa suportada.", field),
      ],
      ok: false,
    };
  }

  const value = mantissa.value.value * 10 ** exponent;
  if (!Number.isFinite(value)) {
    return {
      issues: [
        toolError("INPUT_INVALID", "Número fora da faixa suportada.", field),
      ],
      ok: false,
    };
  }
  if (mantissa.value.value !== 0 && value === 0) {
    return {
      issues: [
        toolError(
          "INPUT_INVALID",
          "Número pequeno demais para ser representado.",
          field,
        ),
      ],
      ok: false,
    };
  }

  return {
    ok: true,
    value: { normalized: String(value), value },
  };
}

export function parseControlledText(
  raw: string,
  options: { field?: string; maximumLength?: number; pattern?: RegExp } = {},
): ToolStageResult<string> {
  const value = raw.trim();
  if (options.maximumLength && value.length > options.maximumLength) {
    return {
      issues: [
        toolError(
          "LIMIT_EXCEEDED",
          "Texto acima do limite permitido.",
          options.field,
        ),
      ],
      ok: false,
    };
  }
  if (options.pattern && !options.pattern.test(value)) {
    return {
      issues: [
        toolError("INPUT_INVALID", "Texto em formato inválido.", options.field),
      ],
      ok: false,
    };
  }
  return { ok: true, value };
}

export function parseDelimitedRows(
  raw: string,
  options: { delimiter?: "," | ";" | "\t"; maximumRows: number },
): ToolStageResult<readonly (readonly string[])[]> {
  const lines = raw
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .filter((line) => line.trim().length > 0);
  if (lines.length > options.maximumRows) {
    return {
      issues: [
        toolError(
          "LIMIT_EXCEEDED",
          `Limite de ${options.maximumRows} linhas excedido.`,
        ),
      ],
      ok: false,
    };
  }
  const delimiter = options.delimiter ?? (raw.includes("\t") ? "\t" : ";");
  return {
    ok: true,
    value: lines.map((line) =>
      line.split(delimiter).map((cell) => cell.trim()),
    ),
  };
}

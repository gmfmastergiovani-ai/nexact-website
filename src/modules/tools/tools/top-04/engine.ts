import { TOP04_LIMITS, pointFormatFields } from "./constants";
import type {
  CanonicalPoint,
  DecimalSeparator,
  DetectionResult,
  OutputConfiguration,
  ParserConfiguration,
  PointDelimiter,
  PointExportArtifact,
  PointField,
  PointFormat,
  PointIssue,
  NormalizationResult,
} from "./types";

const delimiters: readonly PointDelimiter[] = [";", "\t", ",", " "];
const numericFields = new Set<PointField>(["east", "north", "elevation"]);
const formulaPrefix = /^[\t\r ]*[=+\-@]/;
const safeNumericIdentifier = /^[+\-]?\d+(?:[.,]\d+)?$/;

function byteLength(text: string) {
  return new TextEncoder().encode(text).byteLength;
}

function stripBom(text: string) {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

function splitLines(text: string) {
  return stripBom(text).split(/\r\n|\n|\r/);
}

function splitDelimitedLine(line: string, delimiter: PointDelimiter) {
  if (delimiter === " " && !line.includes('"')) {
    return line.trim() ? line.trim().split(/ +/) : [];
  }

  const values: string[] = [];
  let current = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"') {
      if (quoted && line[index + 1] === '"') {
        current += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
      continue;
    }
    const isDelimiter =
      delimiter === " " ? character === " " : character === delimiter;
    if (isDelimiter && !quoted) {
      values.push(current.trim());
      current = "";
      if (delimiter === " ") {
        while (line[index + 1] === " ") index += 1;
      }
      continue;
    }
    current += character;
  }
  values.push(current.trim());
  return values;
}

function normalizeHeader(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function headerField(value: string): PointField | undefined {
  const normalized = normalizeHeader(value);
  if (["p", "pt", "point", "ponto", "id", "numero", "nr"].includes(normalized))
    return "id";
  if (["n", "north", "norte", "northing", "y"].includes(normalized))
    return "north";
  if (["e", "east", "leste", "easting", "x"].includes(normalized))
    return "east";
  if (["z", "elevation", "elevacao", "cota", "altitude"].includes(normalized))
    return "elevation";
  if (
    ["d", "desc", "description", "descricao", "codigo", "code"].includes(
      normalized,
    )
  )
    return "description";
  return undefined;
}

function formatCandidates(columnCount: number): readonly PointFormat[] {
  if (columnCount === 5) return ["PNEZD", "PENZD"];
  if (columnCount === 3) return ["NEZ", "ENZ"];
  return [];
}

function delimiterScore(lines: readonly string[], delimiter: PointDelimiter) {
  const counts = lines
    .slice(0, 30)
    .map((line) => splitDelimitedLine(line, delimiter).length);
  const frequencies = new Map<number, number>();
  for (const count of counts)
    frequencies.set(count, (frequencies.get(count) ?? 0) + 1);
  let bestCount = 1;
  let consistency = 0;
  for (const [count, frequency] of frequencies) {
    if (count > 1 && frequency > consistency) {
      bestCount = count;
      consistency = frequency;
    }
  }
  const header = splitDelimitedLine(lines[0] ?? "", delimiter).map(headerField);
  const headerHits = header.filter(Boolean).length;
  const supportedColumns = bestCount === 3 || bestCount === 5 ? 2 : 0;
  return {
    bestCount,
    score: consistency * 10 + headerHits * 20 + supportedColumns,
  };
}

function detectDecimal(
  rows: readonly (readonly string[])[],
  delimiter: PointDelimiter,
): DecimalSeparator {
  let comma = 0;
  let dot = 0;
  for (const row of rows.slice(0, 30)) {
    for (const value of row) {
      if (/^[+\-]?(?:\d+,\d+|,\d+)(?:[eE][+\-]?\d+)?$/.test(value)) comma += 1;
      if (/^[+\-]?(?:\d+\.\d+|\.\d+)(?:[eE][+\-]?\d+)?$/.test(value)) dot += 1;
    }
  }
  if (delimiter === ",") return ".";
  return comma > dot ? "," : ".";
}

function headerMapping(row: readonly string[]) {
  return row.map((value) => headerField(value) ?? "ignore");
}

function hasRequiredCoordinates(mapping: readonly PointField[]) {
  return ["east", "north", "elevation"].every(
    (field) => mapping.filter((item) => item === field).length === 1,
  );
}

export function detectPointDocument(text: string): DetectionResult {
  const issues: PointIssue[] = [];
  if (!text.trim()) {
    return {
      columnCount: 0,
      confidence: "ambiguous",
      decimal: ".",
      delimiter: ";",
      formatCandidates: [],
      hasHeader: false,
      issues: [
        {
          code: "empty-input",
          message: "Informe ou selecione um arquivo de pontos.",
          severity: "error",
        },
      ],
      mapping: [],
      preview: [],
    };
  }
  if (byteLength(text) > TOP04_LIMITS.maxBytes) {
    issues.push({
      code: "too-large",
      message: "O conteúdo excede o limite de 1 MiB.",
      severity: "error",
    });
  }
  const allLines = splitLines(text);
  if (allLines.length > TOP04_LIMITS.maxLines) {
    issues.push({
      code: "too-many-lines",
      message: `O conteúdo excede ${TOP04_LIMITS.maxLines} linhas.`,
      severity: "error",
    });
  }
  const lines = allLines
    .filter((line) => line.trim())
    .slice(0, TOP04_LIMITS.maxLines);
  const ranked = delimiters
    .map((delimiter) => ({ delimiter, ...delimiterScore(lines, delimiter) }))
    .sort((left, right) => right.score - left.score);
  const selected = ranked[0];
  const rows = lines
    .slice(0, TOP04_LIMITS.previewRows + 1)
    .map((line) => splitDelimitedLine(line, selected.delimiter));
  const detectedHeader = headerMapping(rows[0] ?? []);
  const hasHeader = hasRequiredCoordinates(detectedHeader);
  const mapping = hasHeader
    ? detectedHeader
    : Array.from({ length: selected.bestCount }, () => "ignore" as const);
  const candidates = formatCandidates(selected.bestCount);
  const competingDelimiter = ranked[1]?.score === selected.score;
  const confidence = hasHeader && !competingDelimiter ? "high" : "ambiguous";
  if (!hasHeader) {
    issues.push({
      code: "ambiguous-format",
      message: candidates.length
        ? `A ordem ${candidates.join(" ou ")} não pode ser inferida com segurança sem cabeçalho. Confirme o mapeamento.`
        : "A estrutura não corresponde a um formato suportado. Confirme delimitador e mapeamento.",
      severity: "warning",
    });
  }
  if (hasHeader) {
    detectedHeader.forEach((field, index) => {
      if (field === "ignore") {
        issues.push({
          code: "unknown-column",
          message: `A coluna ${index + 1} do cabeçalho é desconhecida e está marcada para ser ignorada; confirme o mapeamento.`,
          severity: "warning",
        });
      }
    });
  }
  const expectedColumns = selected.bestCount;
  if (rows.some((row) => row.length !== expectedColumns)) {
    issues.push({
      code: "invalid-column-count",
      message:
        "A amostra contém quantidades diferentes de colunas; as linhas afetadas serão rejeitadas.",
      severity: "warning",
    });
  }
  if (competingDelimiter) {
    issues.push({
      code: "ambiguous-format",
      message:
        "Mais de um delimitador é plausível. Confirme antes de normalizar.",
      severity: "warning",
    });
  }
  return {
    columnCount: selected.bestCount,
    confidence,
    decimal: detectDecimal(
      hasHeader ? rows.slice(1) : rows,
      selected.delimiter,
    ),
    delimiter: selected.delimiter,
    formatCandidates: candidates,
    hasHeader,
    issues,
    mapping,
    preview: rows.slice(
      hasHeader ? 1 : 0,
      (hasHeader ? 1 : 0) + TOP04_LIMITS.previewRows,
    ),
  };
}

function parseNumber(value: string, decimal: DecimalSeparator) {
  const trimmed = value.trim();
  const pattern =
    decimal === ","
      ? /^[+\-]?(?:\d+(?:,\d*)?|,\d+)(?:[eE][+\-]?\d+)?$/
      : /^[+\-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+\-]?\d+)?$/;
  if (!pattern.test(trimmed)) return undefined;
  const parsed = Number(decimal === "," ? trimmed.replace(",", ".") : trimmed);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function validateMapping(mapping: readonly PointField[]) {
  const problems: string[] = [];
  for (const field of ["east", "north", "elevation"] as const) {
    const count = mapping.filter((item) => item === field).length;
    if (count !== 1) problems.push(`${field} deve aparecer exatamente uma vez`);
  }
  for (const field of ["id", "description"] as const) {
    if (mapping.filter((item) => item === field).length > 1)
      problems.push(`${field} não pode aparecer mais de uma vez`);
  }
  return problems;
}

export function normalizePointDocument(
  text: string,
  configuration: ParserConfiguration,
  now: () => number = () => performance.now(),
): NormalizationResult {
  const issues: PointIssue[] = [];
  const points: CanonicalPoint[] = [];
  const rejected: NormalizationResult["rejected"] extends readonly (infer T)[]
    ? T[]
    : never = [];
  const mappingProblems = validateMapping(configuration.mapping);
  if (mappingProblems.length) {
    return {
      issues: [
        {
          code: "ambiguous-format",
          message: `Mapeamento incompleto: ${mappingProblems.join("; ")}.`,
          severity: "error",
        },
      ],
      points: [],
      rejected: [],
      stats: { empty: 0, invalid: 0, total: 0, valid: 0 },
    };
  }
  if (byteLength(text) > TOP04_LIMITS.maxBytes) {
    return {
      issues: [
        {
          code: "too-large",
          message: "O conteúdo excede o limite de 1 MiB.",
          severity: "error",
        },
      ],
      points: [],
      rejected: [],
      stats: { empty: 0, invalid: 0, total: 0, valid: 0 },
    };
  }
  const lines = splitLines(text);
  if (lines.length > TOP04_LIMITS.maxLines) {
    return {
      issues: [
        {
          code: "too-many-lines",
          message: `O conteúdo excede ${TOP04_LIMITS.maxLines} linhas.`,
          severity: "error",
        },
      ],
      points: [],
      rejected: [],
      stats: { empty: 0, invalid: 0, total: lines.length, valid: 0 },
    };
  }
  const start = now();
  const ids = new Set<string>();
  let empty = 0;
  for (
    let index = configuration.hasHeader ? 1 : 0;
    index < lines.length;
    index += 1
  ) {
    const lineNumber = index + 1;
    const raw = lines[index];
    if (!raw.trim()) {
      empty += 1;
      issues.push({
        code: "ignored-line",
        line: lineNumber,
        message: `Linha ${lineNumber} vazia foi ignorada.`,
        severity: "warning",
      });
      continue;
    }
    const reasons: string[] = [];
    if (raw.length > TOP04_LIMITS.maxLineLength)
      reasons.push(`linha excede ${TOP04_LIMITS.maxLineLength} caracteres`);
    const values = splitDelimitedLine(raw, configuration.delimiter);
    if (values.length !== configuration.mapping.length)
      reasons.push(
        `esperadas ${configuration.mapping.length} colunas; recebidas ${values.length}`,
      );
    if (values.some((value) => value.length > TOP04_LIMITS.maxFieldLength))
      reasons.push(`campo excede ${TOP04_LIMITS.maxFieldLength} caracteres`);
    const record: Partial<CanonicalPoint> = { sourceLine: lineNumber };
    if (!reasons.length) {
      configuration.mapping.forEach((field, column) => {
        if (field === "ignore") return;
        const value = values[column]?.trim() ?? "";
        if (numericFields.has(field)) {
          if (!value) reasons.push(`${field} ausente`);
          else {
            const parsed = parseNumber(value, configuration.decimal);
            if (parsed === undefined)
              reasons.push(`${field} não é um número válido`);
            else if (field === "east") record.east = parsed;
            else if (field === "north") record.north = parsed;
            else record.elevation = parsed;
          }
        } else if (field === "id" && value) record.id = value;
        else if (field === "description" && value) record.description = value;
      });
    }
    if (record.id) {
      if (
        formulaPrefix.test(record.id) &&
        !safeNumericIdentifier.test(record.id)
      )
        reasons.push(
          "identificador com prefixo de fórmula não é exportável com segurança",
        );
      if (ids.has(record.id)) reasons.push("identificador duplicado");
    }
    if (
      reasons.length ||
      record.east === undefined ||
      record.north === undefined ||
      record.elevation === undefined
    ) {
      rejected.push({
        line: lineNumber,
        raw,
        reasons: reasons.length ? reasons : ["coordenada obrigatória ausente"],
      });
      for (const reason of reasons) {
        const code = reason.includes("duplicado")
          ? "duplicate-id"
          : reason.includes("fórmula")
            ? "formula-id"
            : reason.includes("colunas")
              ? "invalid-column-count"
              : reason.includes("ausente")
                ? "missing-coordinate"
                : reason.includes("caracteres")
                  ? reason.startsWith("linha")
                    ? "line-too-long"
                    : "field-too-long"
                  : "invalid-number";
        issues.push({
          code,
          line: lineNumber,
          message: `Linha ${lineNumber}: ${reason}.`,
          severity: "error",
        });
      }
      continue;
    }
    if (record.id) ids.add(record.id);
    if (record.description && formulaPrefix.test(record.description)) {
      issues.push({
        code: "unknown-column",
        line: lineNumber,
        message: `Linha ${lineNumber}: descrição será neutralizada contra fórmula na exportação.`,
        severity: "warning",
      });
    }
    points.push(record as CanonicalPoint);
    if (now() - start > TOP04_LIMITS.maxProcessingMs) {
      issues.push({
        code: "processing-limit",
        message: `Processamento interrompido após ${TOP04_LIMITS.maxProcessingMs} ms. Reduza o arquivo.`,
        severity: "error",
      });
      break;
    }
  }
  return {
    issues,
    points,
    rejected,
    stats: {
      empty,
      invalid: rejected.length,
      total: Math.max(0, lines.length - (configuration.hasHeader ? 1 : 0)),
      valid: points.length,
    },
  };
}

function formatNumber(
  value: number,
  precision: number,
  decimal: DecimalSeparator,
) {
  const result = value.toFixed(precision);
  return decimal === "," ? result.replace(".", ",") : result;
}

function escapeCell(value: string, delimiter: PointDelimiter) {
  if (
    value.includes(delimiter) ||
    /["\r\n]/.test(value) ||
    /^\s|\s$/.test(value)
  )
    return `"${value.replaceAll('"', '""')}"`;
  return value;
}

function safeDescription(value: string | undefined) {
  if (!value) return { mitigated: false, value: "" };
  return formulaPrefix.test(value)
    ? { mitigated: true, value: `'${value}` }
    : { mitigated: false, value };
}

export function exportPointDocument(
  normalized: NormalizationResult,
  configuration: OutputConfiguration,
): PointExportArtifact {
  if (configuration.delimiter === "," && configuration.decimal === ",") {
    throw new Error(
      "Vírgula não pode ser delimitador e separador decimal simultaneamente.",
    );
  }
  if (
    !Number.isInteger(configuration.precision) ||
    configuration.precision < 0 ||
    configuration.precision > 8
  ) {
    throw new Error("Precisão de exportação deve estar entre 0 e 8.");
  }
  const fields = pointFormatFields[configuration.format];
  const headers: Record<PointField, string> = {
    id: "P",
    north: "N",
    east: "E",
    elevation: "Z",
    description: "D",
    ignore: "",
  };
  let formulaCellsMitigated = 0;
  const rows = normalized.points.map((point) =>
    fields
      .map((field) => {
        if (field === "east" || field === "north" || field === "elevation")
          return formatNumber(
            point[field],
            configuration.precision,
            configuration.decimal,
          );
        if (field === "description") {
          const safe = safeDescription(point.description);
          if (safe.mitigated) formulaCellsMitigated += 1;
          return escapeCell(safe.value, configuration.delimiter);
        }
        return escapeCell(point.id ?? "", configuration.delimiter);
      })
      .join(configuration.delimiter),
  );
  const content = [
    ...(configuration.includeHeader
      ? [fields.map((field) => headers[field]).join(configuration.delimiter)]
      : []),
    ...rows,
  ].join("\r\n");
  return {
    content,
    encoding: "utf-8",
    exported: normalized.points.length,
    extension: configuration.extension,
    filename: `pontos-normalizados-${configuration.format.toLowerCase()}.${configuration.extension}`,
    formulaCellsMitigated,
    mimeType:
      configuration.extension === "csv"
        ? "text/csv;charset=utf-8"
        : "text/plain;charset=utf-8",
    rejected: normalized.rejected.length,
  };
}

export const top04Engine = {
  detect: detectPointDocument,
  export: exportPointDocument,
  normalize: normalizePointDocument,
};

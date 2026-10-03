import type {
  CanonicalPrimitive,
  ExportArtifact,
  ExportContract,
} from "./contracts";

export type ExportColumn = {
  id: string;
  label: string;
  unit?: string;
};

export type ExportDataset = {
  columns: readonly ExportColumn[];
  rows: readonly Readonly<Record<string, CanonicalPrimitive>>[];
};

function safeFilename(value: string) {
  const normalized = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return normalized || "resultado-nxt";
}

function labelFor(column: ExportColumn, includeUnits: boolean) {
  return includeUnits && column.unit
    ? `${column.label} (${column.unit})`
    : column.label;
}

function stringify(value: CanonicalPrimitive) {
  return value === null ? "" : String(value);
}

function escapeDelimited(value: string, delimiter: string) {
  if (
    value.includes(delimiter) ||
    value.includes('"') ||
    value.includes("\n")
  ) {
    return `"${value.replaceAll('"', '""')}"`;
  }
  return value;
}

export function createExportArtifact(
  basename: string,
  dataset: ExportDataset,
  contract: ExportContract,
): ExportArtifact {
  const filename = `${safeFilename(basename)}.${contract.extension}`;

  if (contract.format === "json") {
    return {
      content: JSON.stringify(
        {
          columns: dataset.columns.map((column) => ({
            id: column.id,
            label: column.label,
            ...(contract.includeUnits && column.unit
              ? { unit: column.unit }
              : {}),
          })),
          rows: dataset.rows,
        },
        null,
        2,
      ),
      encoding: "utf-8",
      filename,
      mimeType: "application/json;charset=utf-8",
    };
  }

  const delimiter =
    contract.format === "csv" ? (contract.delimiter ?? ";") : "\t";
  const header = dataset.columns
    .map((column) =>
      escapeDelimited(labelFor(column, contract.includeUnits), delimiter),
    )
    .join(delimiter);
  const rows = dataset.rows.map((row) =>
    dataset.columns
      .map((column) =>
        escapeDelimited(stringify(row[column.id] ?? null), delimiter),
      )
      .join(delimiter),
  );

  return {
    content: [header, ...rows].join("\n"),
    encoding: "utf-8",
    filename,
    mimeType:
      contract.format === "csv"
        ? "text/csv;charset=utf-8"
        : "text/plain;charset=utf-8",
  };
}

export type DownloadAdapter = {
  download: (artifact: ExportArtifact) => void | Promise<void>;
};

export async function exportWithAdapter(
  artifact: ExportArtifact,
  adapter: DownloadAdapter,
) {
  try {
    await adapter.download(artifact);
    return { ok: true as const };
  } catch {
    return {
      message: "Não foi possível exportar o resultado neste navegador.",
      ok: false as const,
    };
  }
}

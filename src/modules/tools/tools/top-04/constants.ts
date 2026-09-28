import type { PointField, PointFormat } from "./types";

export const TOP04_LIMITS = {
  maxBytes: 1024 * 1024,
  maxFieldLength: 512,
  maxLineLength: 4096,
  maxLines: 5000,
  maxProcessingMs: 500,
  previewRows: 10,
} as const;

export const pointFormatFields: Readonly<
  Record<PointFormat, readonly PointField[]>
> = {
  PNEZD: ["id", "north", "east", "elevation", "description"],
  PENZD: ["id", "east", "north", "elevation", "description"],
  NEZ: ["north", "east", "elevation"],
  ENZ: ["east", "north", "elevation"],
};

export const pointFieldLabels: Readonly<Record<PointField, string>> = {
  description: "Descrição/código (D)",
  east: "E/X",
  elevation: "Z/cota",
  id: "Identificador/número (P)",
  ignore: "Ignorar explicitamente",
  north: "N/Y",
};

export const delimiterLabels = {
  ",": "Vírgula",
  ";": "Ponto e vírgula",
  "\t": "Tabulação",
  " ": "Espaço",
} as const;

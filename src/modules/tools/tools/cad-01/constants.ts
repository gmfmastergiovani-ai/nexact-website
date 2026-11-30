export const CAD01_INSPECTOR_VERSION = "1.0.0";

export const CAD01_LIMITS = {
  maxBlocks: 1000,
  maxBytes: 2 * 1024 * 1024,
  maxEntities: 25000,
  maxEstimatedMemoryBytes: 64 * 1024 * 1024,
  maxGroups: 100000,
  maxLayers: 1000,
  maxLineLength: 4096,
  maxProcessingMs: 750,
  maxValueLength: 4096,
} as const;

export const interpretedEntityTypes = new Set([
  "ARC",
  "CIRCLE",
  "LINE",
  "LWPOLYLINE",
  "POINT",
]);

export const partialEntityTypes = new Set([
  "3DFACE",
  "ATTDEF",
  "ATTRIB",
  "DIMENSION",
  "ELLIPSE",
  "HATCH",
  "INSERT",
  "MTEXT",
  "POLYLINE",
  "SEQEND",
  "SOLID",
  "SPLINE",
  "TEXT",
  "VERTEX",
]);

export const homologatedVersions: Readonly<Record<string, string>> = {
  AC1009: "AutoCAD R12",
  AC1015: "AutoCAD 2000/2002",
  AC1027: "AutoCAD 2013",
  AC1032: "AutoCAD 2018–2026",
};

export const knownVersions: Readonly<Record<string, string>> = {
  ...homologatedVersions,
  AC1012: "AutoCAD R13",
  AC1014: "AutoCAD R14",
  AC1018: "AutoCAD 2004–2006",
  AC1021: "AutoCAD 2007–2009",
  AC1024: "AutoCAD 2010–2012",
};

export const insertionUnits: Readonly<Record<number, string>> = {
  0: "Sem unidade definida",
  1: "Polegadas",
  2: "Pés",
  3: "Milhas",
  4: "Milímetros",
  5: "Centímetros",
  6: "Metros",
  7: "Quilômetros",
  8: "Micropolegadas",
  9: "Mils",
  10: "Jardas",
  11: "Angstroms",
  12: "Nanômetros",
  13: "Micrômetros",
  14: "Decímetros",
  15: "Decâmetros",
  16: "Hectômetros",
  17: "Gigâmetros",
  18: "Unidades astronômicas",
  19: "Anos-luz",
  20: "Parsecs",
  21: "Pés US Survey",
  22: "Polegadas US Survey",
  23: "Jardas US Survey",
  24: "Milhas US Survey",
};

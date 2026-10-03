export const PIPE_DIMENSION_CATALOG_VERSION = "2026.10.0";

export type PipeDimensionFamilyId =
  "hdpe-pe4710-ips" | "pvc-schedule-40" | "steel-a53";

export type PipeDimensionEntry = {
  readonly dimensionalSystem: "IPS/DR" | "NPS/DN/Schedule";
  readonly familyId: PipeDimensionFamilyId;
  readonly familyLabel: string;
  readonly id: string;
  readonly insideDiameterMillimetres: number;
  readonly insideDiameterNote: string;
  readonly materialIds: readonly (
    "carbon-steel" | "galvanized-steel" | "hdpe" | "pvc"
  )[];
  readonly nominalLabel: string;
  readonly outsideDiameterMillimetres: number;
  readonly seriesLabel: string;
  readonly sourceEdition: string;
  readonly sourceLabel: string;
  readonly sourceUrl: string;
  readonly standardLabel: string;
  readonly unit: "mm";
  readonly wallThicknessMillimetres: number;
};

const INCH_TO_MILLIMETRES = 25.4;

function inch(value: number) {
  return value * INCH_TO_MILLIMETRES;
}

const CHARLOTTE_SOURCE = {
  sourceEdition: "Plastics Technical Manual, catálogo consultado em 2026-10",
  sourceLabel: "Charlotte Pipe — PVC Schedule 40, ASTM D1785",
  sourceUrl:
    "https://www.charlottepipe.com/uploads/documents/technical/TM-PL.pdf",
};

const WHEATLAND_SOURCE = {
  sourceEdition: "WST-042125",
  sourceLabel: "Wheatland Tube — Standard Pipe, ASTM A53/A53M",
  sourceUrl:
    "https://www.wheatland.com/wp-content/uploads/2017/12/Standard-Pipe-Brochure-2.pdf",
};

const PERFORMANCE_PIPE_SOURCE = {
  sourceEdition: "PP 152-4710, fevereiro de 2015",
  sourceLabel: "Performance Pipe — PE4710 IPS Size and Dimension Sheet",
  sourceUrl:
    "https://www.cpchem.com/sites/default/files/2020-06/PP%20152%204710%20IPS%20Size%20and%20Dimension%20Sheet.pdf",
};

function scheduleEntry(input: {
  readonly familyId: "pvc-schedule-40" | "steel-a53";
  readonly familyLabel: string;
  readonly id: string;
  readonly materialIds: PipeDimensionEntry["materialIds"];
  readonly nominalLabel: string;
  readonly outsideDiameterInches: number;
  readonly seriesLabel: "Schedule 40" | "Schedule 80";
  readonly source: typeof CHARLOTTE_SOURCE;
  readonly standardLabel: string;
  readonly wallThicknessInches: number;
}): PipeDimensionEntry {
  const outsideDiameterMillimetres = inch(input.outsideDiameterInches);
  const wallThicknessMillimetres = inch(input.wallThicknessInches);
  return {
    dimensionalSystem: "NPS/DN/Schedule",
    familyId: input.familyId,
    familyLabel: input.familyLabel,
    id: input.id,
    insideDiameterMillimetres:
      outsideDiameterMillimetres - 2 * wallThicknessMillimetres,
    insideDiameterNote:
      "Diâmetro hidráulico calculado por ID = OD − 2t a partir do OD e da parede publicados; tolerâncias do produto real permanecem aplicáveis.",
    materialIds: input.materialIds,
    nominalLabel: input.nominalLabel,
    outsideDiameterMillimetres,
    seriesLabel: input.seriesLabel,
    sourceEdition: input.source.sourceEdition,
    sourceLabel: input.source.sourceLabel,
    sourceUrl: input.source.sourceUrl,
    standardLabel: input.standardLabel,
    unit: "mm",
    wallThicknessMillimetres,
  };
}

function hdpeEntry(input: {
  readonly averageInsideDiameterInches: number;
  readonly id: string;
  readonly nominalLabel: string;
  readonly outsideDiameterInches: number;
  readonly seriesLabel: "DR 11" | "DR 13,5";
  readonly wallThicknessInches: number;
}): PipeDimensionEntry {
  return {
    dimensionalSystem: "IPS/DR",
    familyId: "hdpe-pe4710-ips",
    familyLabel: "HDPE PE4710 IPS",
    id: input.id,
    insideDiameterMillimetres: inch(input.averageInsideDiameterInches),
    insideDiameterNote:
      "ID médio de referência publicado pelo fabricante para estimativa de vazão; o ID real varia com tolerâncias. Não usar para ajuste mecânico de componentes.",
    materialIds: ["hdpe"],
    nominalLabel: input.nominalLabel,
    outsideDiameterMillimetres: inch(input.outsideDiameterInches),
    seriesLabel: input.seriesLabel,
    sourceEdition: PERFORMANCE_PIPE_SOURCE.sourceEdition,
    sourceLabel: PERFORMANCE_PIPE_SOURCE.sourceLabel,
    sourceUrl: PERFORMANCE_PIPE_SOURCE.sourceUrl,
    standardLabel: "PE4710 — IPS controlado por OD",
    unit: "mm",
    wallThicknessMillimetres: inch(input.wallThicknessInches),
  };
}

const pvcSchedule40 = [
  ['1/2"', 0.84, 0.109],
  ['3/4"', 1.05, 0.113],
  ['1"', 1.315, 0.133],
  ['1 1/4"', 1.66, 0.14],
  ['1 1/2"', 1.9, 0.145],
  ['2"', 2.375, 0.154],
  ['2 1/2"', 2.875, 0.203],
  ['3"', 3.5, 0.216],
  ['4"', 4.5, 0.237],
] as const;

const steelRows = [
  ['1/2" / DN 15', 0.84, 0.109, 0.147],
  ['3/4" / DN 20', 1.05, 0.113, 0.154],
  ['1" / DN 25', 1.315, 0.133, 0.179],
  ['1 1/4" / DN 32', 1.66, 0.14, 0.191],
  ['1 1/2" / DN 40', 1.9, 0.145, 0.2],
  ['2" / DN 50', 2.375, 0.154, 0.218],
  ['2 1/2" / DN 65', 2.875, 0.203, 0.276],
  ['3" / DN 80', 3.5, 0.216, 0.3],
  ['4" / DN 100', 4.5, 0.237, 0.337],
] as const;

export const pipeDimensionCatalog = [
  ...pvcSchedule40.map(([nominalLabel, outside, wall], index) =>
    scheduleEntry({
      familyId: "pvc-schedule-40",
      familyLabel: "PVC Schedule 40",
      id: `pvc-sch40-${index}`,
      materialIds: ["pvc"],
      nominalLabel,
      outsideDiameterInches: outside,
      seriesLabel: "Schedule 40",
      source: CHARLOTTE_SOURCE,
      standardLabel: "ASTM D1785 — PVC 1120",
      wallThicknessInches: wall,
    }),
  ),
  ...steelRows.flatMap(([nominalLabel, outside, wall40, wall80], index) => [
    scheduleEntry({
      familyId: "steel-a53",
      familyLabel: "Aço ASTM A53",
      id: `steel-a53-sch40-${index}`,
      materialIds: ["carbon-steel", "galvanized-steel"],
      nominalLabel,
      outsideDiameterInches: outside,
      seriesLabel: "Schedule 40",
      source: WHEATLAND_SOURCE,
      standardLabel: "ASTM A53/A53M; ASME B36.10M",
      wallThicknessInches: wall40,
    }),
    scheduleEntry({
      familyId: "steel-a53",
      familyLabel: "Aço ASTM A53",
      id: `steel-a53-sch80-${index}`,
      materialIds: ["carbon-steel", "galvanized-steel"],
      nominalLabel,
      outsideDiameterInches: outside,
      seriesLabel: "Schedule 80",
      source: WHEATLAND_SOURCE,
      standardLabel: "ASTM A53/A53M; ASME B36.10M",
      wallThicknessInches: wall80,
    }),
  ]),
  ...(
    [
      ['1 1/4"', 1.66, 0.151, 1.34, 0.123, 1.399],
      ['1 1/2"', 1.9, 0.173, 1.533, 0.141, 1.601],
      ['2"', 2.375, 0.216, 1.917, 0.176, 2.002],
      ['3"', 3.5, 0.318, 2.826, 0.259, 2.951],
      ['4"', 4.5, 0.409, 3.633, 0.333, 3.794],
      ['6"', 6.625, 0.602, 5.349, 0.491, 5.584],
    ] as const
  ).flatMap(([nominalLabel, outside, wall11, id11, wall135, id135], index) => [
    hdpeEntry({
      averageInsideDiameterInches: id11,
      id: `hdpe-ips-dr11-${index}`,
      nominalLabel,
      outsideDiameterInches: outside,
      seriesLabel: "DR 11",
      wallThicknessInches: wall11,
    }),
    hdpeEntry({
      averageInsideDiameterInches: id135,
      id: `hdpe-ips-dr135-${index}`,
      nominalLabel,
      outsideDiameterInches: outside,
      seriesLabel: "DR 13,5",
      wallThicknessInches: wall135,
    }),
  ]),
] as const satisfies readonly PipeDimensionEntry[];

export function getPipeDimension(id: string) {
  return pipeDimensionCatalog.find((entry) => entry.id === id);
}

export function getPipeDimensionsForMaterial(materialId: string) {
  return pipeDimensionCatalog.filter((entry) =>
    entry.materialIds.some((candidate) => candidate === materialId),
  );
}

import type { UnitDefinition } from "../../framework/contracts";

export type EngineeringDimensionId =
  "length" | "area" | "volume" | "mass" | "pressure" | "flow" | "angle";

export type EngineeringUnit = UnitDefinition & {
  aliases: readonly string[];
  id: string;
  name: string;
  reference: "BIPM-SI-9" | "INMETRO-SI-9" | "NIST-SP-811";
};

export type EngineeringDimension = {
  canonicalUnitId: string;
  defaultFromUnitId: string;
  defaultToUnitId: string;
  id: EngineeringDimensionId;
  label: string;
  units: readonly EngineeringUnit[];
};

const unit = (
  definition: Omit<EngineeringUnit, "dimension" | "label"> & {
    dimension: EngineeringDimensionId;
  },
): EngineeringUnit => ({ ...definition, label: definition.name });

export const engineeringDimensions = [
  {
    canonicalUnitId: "m",
    defaultFromUnitId: "m",
    defaultToUnitId: "cm",
    id: "length",
    label: "Comprimento",
    units: [
      unit({
        aliases: ["milimetro", "milímetros"],
        dimension: "length",
        factorToCanonical: 0.001,
        id: "mm",
        name: "milímetro",
        reference: "INMETRO-SI-9",
        symbol: "mm",
      }),
      unit({
        aliases: ["centimetro", "centímetros"],
        dimension: "length",
        factorToCanonical: 0.01,
        id: "cm",
        name: "centímetro",
        reference: "INMETRO-SI-9",
        symbol: "cm",
      }),
      unit({
        aliases: ["metro", "metros"],
        dimension: "length",
        factorToCanonical: 1,
        id: "m",
        name: "metro",
        reference: "BIPM-SI-9",
        symbol: "m",
      }),
      unit({
        aliases: ["quilometro", "quilômetros"],
        dimension: "length",
        factorToCanonical: 1_000,
        id: "km",
        name: "quilômetro",
        reference: "INMETRO-SI-9",
        symbol: "km",
      }),
      unit({
        aliases: ["inch", "polegada", "polegadas"],
        dimension: "length",
        factorToCanonical: 0.0254,
        id: "in",
        name: "polegada internacional",
        reference: "NIST-SP-811",
        symbol: "in",
      }),
      unit({
        aliases: ["foot", "feet", "pe", "pés"],
        dimension: "length",
        factorToCanonical: 0.3048,
        id: "ft",
        name: "pé internacional",
        reference: "NIST-SP-811",
        symbol: "ft",
      }),
    ],
  },
  {
    canonicalUnitId: "m2",
    defaultFromUnitId: "m2",
    defaultToUnitId: "ha",
    id: "area",
    label: "Área",
    units: [
      unit({
        aliases: ["milimetro quadrado", "mm²"],
        dimension: "area",
        factorToCanonical: 1e-6,
        id: "mm2",
        name: "milímetro quadrado",
        reference: "INMETRO-SI-9",
        symbol: "mm²",
      }),
      unit({
        aliases: ["centimetro quadrado", "cm²"],
        dimension: "area",
        factorToCanonical: 1e-4,
        id: "cm2",
        name: "centímetro quadrado",
        reference: "INMETRO-SI-9",
        symbol: "cm²",
      }),
      unit({
        aliases: ["metro quadrado", "m²"],
        dimension: "area",
        factorToCanonical: 1,
        id: "m2",
        name: "metro quadrado",
        reference: "BIPM-SI-9",
        symbol: "m²",
      }),
      unit({
        aliases: ["hectare", "hectares"],
        dimension: "area",
        factorToCanonical: 10_000,
        id: "ha",
        name: "hectare",
        reference: "BIPM-SI-9",
        symbol: "ha",
      }),
      unit({
        aliases: ["quilometro quadrado", "km²"],
        dimension: "area",
        factorToCanonical: 1e6,
        id: "km2",
        name: "quilômetro quadrado",
        reference: "INMETRO-SI-9",
        symbol: "km²",
      }),
      unit({
        aliases: ["square foot", "pe quadrado", "pés quadrados"],
        dimension: "area",
        factorToCanonical: 0.09290304,
        id: "ft2",
        name: "pé quadrado internacional",
        reference: "NIST-SP-811",
        symbol: "ft²",
      }),
    ],
  },
  {
    canonicalUnitId: "m3",
    defaultFromUnitId: "m3",
    defaultToUnitId: "l",
    id: "volume",
    label: "Volume",
    units: [
      unit({
        aliases: ["centimetro cubico", "cc", "cm³"],
        dimension: "volume",
        factorToCanonical: 1e-6,
        id: "cm3",
        name: "centímetro cúbico",
        reference: "INMETRO-SI-9",
        symbol: "cm³",
      }),
      unit({
        aliases: ["mililitro", "mililitros"],
        dimension: "volume",
        factorToCanonical: 1e-6,
        id: "ml",
        name: "mililitro",
        reference: "INMETRO-SI-9",
        symbol: "mL",
      }),
      unit({
        aliases: ["litro", "litros"],
        dimension: "volume",
        factorToCanonical: 0.001,
        id: "l",
        name: "litro",
        reference: "BIPM-SI-9",
        symbol: "L",
      }),
      unit({
        aliases: ["metro cubico", "m³"],
        dimension: "volume",
        factorToCanonical: 1,
        id: "m3",
        name: "metro cúbico",
        reference: "BIPM-SI-9",
        symbol: "m³",
      }),
      unit({
        aliases: ["cubic foot", "pe cubico", "pés cúbicos"],
        dimension: "volume",
        factorToCanonical: 0.028316846592,
        id: "ft3",
        name: "pé cúbico internacional",
        reference: "NIST-SP-811",
        symbol: "ft³",
      }),
      unit({
        aliases: ["us gallon", "galao us", "galão americano"],
        dimension: "volume",
        factorToCanonical: 0.003785411784,
        id: "gal-us",
        name: "galão líquido dos EUA",
        reference: "NIST-SP-811",
        symbol: "gal (US)",
      }),
    ],
  },
  {
    canonicalUnitId: "kg",
    defaultFromUnitId: "kg",
    defaultToUnitId: "t",
    id: "mass",
    label: "Massa",
    units: [
      unit({
        aliases: ["grama", "gramas"],
        dimension: "mass",
        factorToCanonical: 0.001,
        id: "g",
        name: "grama",
        reference: "INMETRO-SI-9",
        symbol: "g",
      }),
      unit({
        aliases: ["quilograma", "quilogramas"],
        dimension: "mass",
        factorToCanonical: 1,
        id: "kg",
        name: "quilograma",
        reference: "BIPM-SI-9",
        symbol: "kg",
      }),
      unit({
        aliases: ["tonelada", "toneladas", "tonelada metrica"],
        dimension: "mass",
        factorToCanonical: 1_000,
        id: "t",
        name: "tonelada",
        reference: "BIPM-SI-9",
        symbol: "t",
      }),
      unit({
        aliases: ["pound", "libra", "libras"],
        dimension: "mass",
        factorToCanonical: 0.45359237,
        id: "lb",
        name: "libra avoirdupois",
        reference: "NIST-SP-811",
        symbol: "lb",
      }),
    ],
  },
  {
    canonicalUnitId: "pa",
    defaultFromUnitId: "kpa",
    defaultToUnitId: "bar",
    id: "pressure",
    label: "Pressão",
    units: [
      unit({
        aliases: ["pascal", "pascals"],
        dimension: "pressure",
        factorToCanonical: 1,
        id: "pa",
        name: "pascal",
        reference: "BIPM-SI-9",
        symbol: "Pa",
      }),
      unit({
        aliases: ["quilopascal", "quilopascals"],
        dimension: "pressure",
        factorToCanonical: 1_000,
        id: "kpa",
        name: "quilopascal",
        reference: "INMETRO-SI-9",
        symbol: "kPa",
      }),
      unit({
        aliases: ["megapascal", "megapascals"],
        dimension: "pressure",
        factorToCanonical: 1e6,
        id: "mpa",
        name: "megapascal",
        reference: "INMETRO-SI-9",
        symbol: "MPa",
      }),
      unit({
        aliases: ["bar", "bares"],
        dimension: "pressure",
        factorToCanonical: 100_000,
        id: "bar",
        name: "bar",
        reference: "NIST-SP-811",
        symbol: "bar",
      }),
      unit({
        aliases: ["atmosfera", "atmosfera padrao"],
        dimension: "pressure",
        factorToCanonical: 101_325,
        id: "atm",
        name: "atmosfera padrão",
        reference: "NIST-SP-811",
        symbol: "atm",
      }),
      unit({
        aliases: ["quilograma-forca por centimetro quadrado", "kgf/cm²"],
        dimension: "pressure",
        factorToCanonical: 98_066.5,
        id: "kgf-cm2",
        name: "quilograma-força por centímetro quadrado",
        reference: "NIST-SP-811",
        symbol: "kgf/cm²",
      }),
      unit({
        aliases: [
          "pound-force per square inch",
          "libra-forca por polegada quadrada",
        ],
        dimension: "pressure",
        factorToCanonical: 6894.757293168,
        id: "psi",
        name: "libra-força por polegada quadrada",
        reference: "NIST-SP-811",
        symbol: "psi",
      }),
    ],
  },
  {
    canonicalUnitId: "m3-s",
    defaultFromUnitId: "l-s",
    defaultToUnitId: "m3-h",
    id: "flow",
    label: "Vazão volumétrica",
    units: [
      unit({
        aliases: ["litro por segundo", "lps"],
        dimension: "flow",
        factorToCanonical: 0.001,
        id: "l-s",
        name: "litro por segundo",
        reference: "INMETRO-SI-9",
        symbol: "L/s",
      }),
      unit({
        aliases: ["litro por minuto", "lpm"],
        dimension: "flow",
        factorToCanonical: 0.001 / 60,
        id: "l-min",
        name: "litro por minuto",
        reference: "INMETRO-SI-9",
        symbol: "L/min",
      }),
      unit({
        aliases: ["metro cubico por segundo", "m³/s"],
        dimension: "flow",
        factorToCanonical: 1,
        id: "m3-s",
        name: "metro cúbico por segundo",
        reference: "BIPM-SI-9",
        symbol: "m³/s",
      }),
      unit({
        aliases: ["metro cubico por hora", "m³/h"],
        dimension: "flow",
        factorToCanonical: 1 / 3_600,
        id: "m3-h",
        name: "metro cúbico por hora",
        reference: "INMETRO-SI-9",
        symbol: "m³/h",
      }),
      unit({
        aliases: ["us gallon per minute", "galao por minuto", "gpm"],
        dimension: "flow",
        factorToCanonical: 0.003785411784 / 60,
        id: "gpm-us",
        name: "galão líquido dos EUA por minuto",
        reference: "NIST-SP-811",
        symbol: "gpm (US)",
      }),
    ],
  },
  {
    canonicalUnitId: "rad",
    defaultFromUnitId: "deg",
    defaultToUnitId: "rad",
    id: "angle",
    label: "Ângulo plano",
    units: [
      unit({
        aliases: ["radiano", "radianos"],
        dimension: "angle",
        factorToCanonical: 1,
        id: "rad",
        name: "radiano",
        reference: "BIPM-SI-9",
        symbol: "rad",
      }),
      unit({
        aliases: ["grau", "graus", "degree"],
        dimension: "angle",
        factorToCanonical: Math.PI / 180,
        id: "deg",
        name: "grau",
        reference: "BIPM-SI-9",
        symbol: "°",
      }),
      unit({
        aliases: ["grado", "grados", "gon"],
        dimension: "angle",
        factorToCanonical: Math.PI / 200,
        id: "gon",
        name: "grado",
        reference: "BIPM-SI-9",
        symbol: "gon",
      }),
      unit({
        aliases: ["minuto de arco", "arcminute"],
        dimension: "angle",
        factorToCanonical: Math.PI / 10_800,
        id: "arcmin",
        name: "minuto de arco",
        reference: "BIPM-SI-9",
        symbol: "′",
      }),
    ],
  },
] as const satisfies readonly EngineeringDimension[];

export function getEngineeringDimension(id: string) {
  return engineeringDimensions.find((dimension) => dimension.id === id);
}

function normalizeAlias(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase("pt-BR");
}

export function getEngineeringUnit(
  dimension: EngineeringDimension,
  value: string,
) {
  const normalized = normalizeAlias(value);
  return dimension.units.find((candidate) =>
    [candidate.id, candidate.symbol, candidate.name, ...candidate.aliases]
      .map(normalizeAlias)
      .includes(normalized),
  );
}

export const engineeringUnitCount = engineeringDimensions.reduce(
  (total, dimension) => total + dimension.units.length,
  0,
);

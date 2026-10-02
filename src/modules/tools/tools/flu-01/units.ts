export type Flu01Quantity =
  | "area"
  | "density"
  | "flow"
  | "gravity"
  | "length"
  | "mass-flow"
  | "pressure"
  | "velocity";

export type Flu01Unit = {
  readonly factorToCanonical: number;
  readonly id: string;
  readonly label: string;
  readonly symbol: string;
};

export const flu01Units = {
  flow: [
    {
      id: "m3s",
      label: "metro cúbico por segundo",
      symbol: "m³/s",
      factorToCanonical: 1,
    },
    {
      id: "m3h",
      label: "metro cúbico por hora",
      symbol: "m³/h",
      factorToCanonical: 1 / 3600,
    },
    {
      id: "ls",
      label: "litro por segundo",
      symbol: "L/s",
      factorToCanonical: 0.001,
    },
    {
      id: "lmin",
      label: "litro por minuto",
      symbol: "L/min",
      factorToCanonical: 0.001 / 60,
    },
    {
      id: "lh",
      label: "litro por hora",
      symbol: "L/h",
      factorToCanonical: 0.001 / 3600,
    },
  ],
  velocity: [
    {
      id: "ms",
      label: "metro por segundo",
      symbol: "m/s",
      factorToCanonical: 1,
    },
    {
      id: "cms",
      label: "centímetro por segundo",
      symbol: "cm/s",
      factorToCanonical: 0.01,
    },
    {
      id: "kmh",
      label: "quilômetro por hora",
      symbol: "km/h",
      factorToCanonical: 1 / 3.6,
    },
  ],
  length: [
    { id: "m", label: "metro", symbol: "m", factorToCanonical: 1 },
    { id: "cm", label: "centímetro", symbol: "cm", factorToCanonical: 0.01 },
    { id: "mm", label: "milímetro", symbol: "mm", factorToCanonical: 0.001 },
  ],
  area: [
    { id: "m2", label: "metro quadrado", symbol: "m²", factorToCanonical: 1 },
    {
      id: "cm2",
      label: "centímetro quadrado",
      symbol: "cm²",
      factorToCanonical: 0.0001,
    },
    {
      id: "mm2",
      label: "milímetro quadrado",
      symbol: "mm²",
      factorToCanonical: 0.000001,
    },
  ],
  pressure: [
    { id: "pa", label: "pascal", symbol: "Pa", factorToCanonical: 1 },
    { id: "kpa", label: "quilopascal", symbol: "kPa", factorToCanonical: 1000 },
    {
      id: "mpa",
      label: "megapascal",
      symbol: "MPa",
      factorToCanonical: 1_000_000,
    },
    { id: "bar", label: "bar", symbol: "bar", factorToCanonical: 100_000 },
    { id: "mbar", label: "milibar", symbol: "mbar", factorToCanonical: 100 },
    {
      id: "psi",
      label: "libra-força por polegada quadrada",
      symbol: "psi",
      factorToCanonical: 6894.757293168,
    },
    {
      id: "kgfcm2",
      label: "quilograma-força por centímetro quadrado",
      symbol: "kgf/cm²",
      factorToCanonical: 98066.5,
    },
  ],
  "mass-flow": [
    {
      id: "kgs",
      label: "quilograma por segundo",
      symbol: "kg/s",
      factorToCanonical: 1,
    },
    {
      id: "kgh",
      label: "quilograma por hora",
      symbol: "kg/h",
      factorToCanonical: 1 / 3600,
    },
    {
      id: "gs",
      label: "grama por segundo",
      symbol: "g/s",
      factorToCanonical: 0.001,
    },
  ],
  density: [
    {
      id: "kgm3",
      label: "quilograma por metro cúbico",
      symbol: "kg/m³",
      factorToCanonical: 1,
    },
    {
      id: "gcm3",
      label: "grama por centímetro cúbico",
      symbol: "g/cm³",
      factorToCanonical: 1000,
    },
  ],
  gravity: [
    {
      id: "ms2",
      label: "metro por segundo ao quadrado",
      symbol: "m/s²",
      factorToCanonical: 1,
    },
  ],
} as const satisfies Record<Flu01Quantity, readonly Flu01Unit[]>;

export function getFlu01Unit(
  quantity: Flu01Quantity,
  unitId: string,
): Flu01Unit {
  const unit = flu01Units[quantity].find(
    (candidate) => candidate.id === unitId,
  );
  if (!unit) throw new Error(`Unsupported ${quantity} unit: ${unitId}`);
  return unit;
}

export function toFlu01Canonical(
  quantity: Flu01Quantity,
  value: number,
  unitId: string,
) {
  return value * getFlu01Unit(quantity, unitId).factorToCanonical;
}

export function fromFlu01Canonical(
  quantity: Flu01Quantity,
  value: number,
  unitId: string,
) {
  return value / getFlu01Unit(quantity, unitId).factorToCanonical;
}

export type ViscosityQuantity = "dynamic-viscosity" | "kinematic-viscosity";

export type ViscosityUnit = {
  readonly factorToCanonical: number;
  readonly id: string;
  readonly label: string;
  readonly symbol: string;
};

export const flu02ViscosityUnits = {
  "dynamic-viscosity": [
    {
      id: "pas",
      label: "pascal segundo",
      symbol: "Pa·s",
      factorToCanonical: 1,
    },
    {
      id: "mpas",
      label: "milipascal segundo",
      symbol: "mPa·s",
      factorToCanonical: 0.001,
    },
    {
      id: "cp",
      label: "centipoise",
      symbol: "cP",
      factorToCanonical: 0.001,
    },
  ],
  "kinematic-viscosity": [
    {
      id: "m2s",
      label: "metro quadrado por segundo",
      symbol: "m²/s",
      factorToCanonical: 1,
    },
    {
      id: "mm2s",
      label: "milímetro quadrado por segundo",
      symbol: "mm²/s",
      factorToCanonical: 0.000001,
    },
    {
      id: "cst",
      label: "centistoke",
      symbol: "cSt",
      factorToCanonical: 0.000001,
    },
  ],
} as const satisfies Record<ViscosityQuantity, readonly ViscosityUnit[]>;

export function getFlu02ViscosityUnit(
  quantity: ViscosityQuantity,
  unitId: string,
) {
  const unit = flu02ViscosityUnits[quantity].find(
    (candidate) => candidate.id === unitId,
  );
  if (!unit) throw new Error(`Unsupported ${quantity} unit: ${unitId}`);
  return unit;
}

export function toFlu02ViscosityCanonical(
  quantity: ViscosityQuantity,
  value: number,
  unitId: string,
) {
  return value * getFlu02ViscosityUnit(quantity, unitId).factorToCanonical;
}

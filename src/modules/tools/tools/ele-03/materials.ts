import type { Ele03MaterialId } from "./types";

export type Ele03Material = {
  readonly alphaPerDegreeCelsius: number;
  readonly id: Ele03MaterialId;
  readonly label: string;
  readonly referenceTemperatureCelsius: 20;
  readonly resistivityAt20OhmSquareMillimetresPerMetre: number;
  readonly source: string;
};

export const ELE03_MATERIALS = {
  copper: {
    alphaPerDegreeCelsius: 0.00393,
    id: "copper",
    label: "Cobre recozido — 100% IACS",
    referenceTemperatureCelsius: 20,
    resistivityAt20OhmSquareMillimetresPerMetre: 0.017241,
    source: "NIST Handbook 100 / Copper Development Association",
  },
  aluminum: {
    alphaPerDegreeCelsius: 0.0039,
    id: "aluminum",
    label: "Alumínio 1350 — 61% IACS",
    referenceTemperatureCelsius: 20,
    resistivityAt20OhmSquareMillimetresPerMetre: 0.028264,
    source: "NIST Circular 76 / Aluminum Association",
  },
} as const satisfies Record<Ele03MaterialId, Ele03Material>;

export const ELE03_TEMPERATURE_RANGE = { maximum: 100, minimum: 10 } as const;

export function getEle03Material(id: Ele03MaterialId): Ele03Material {
  const material = ELE03_MATERIALS[id];
  if (!material) throw new Error("Material condutor não suportado.");
  return material;
}

export function resistivityAtTemperature(
  material: Ele03Material,
  temperatureCelsius: number,
) {
  return (
    material.resistivityAt20OhmSquareMillimetresPerMetre *
    (1 +
      material.alphaPerDegreeCelsius *
        (temperatureCelsius - material.referenceTemperatureCelsius))
  );
}

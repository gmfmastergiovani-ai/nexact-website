import type { UnitDefinition } from "../../framework/contracts";
import type {
  Str01DistributedLoadUnitId,
  Str01ForceUnitId,
  Str01LengthUnitId,
} from "./types";

export type Str01LengthUnit = UnitDefinition & { id: Str01LengthUnitId };
export type Str01ForceUnit = UnitDefinition & { id: Str01ForceUnitId };
export type Str01DistributedLoadUnit = UnitDefinition & {
  id: Str01DistributedLoadUnitId;
};

export const str01LengthUnits: readonly Str01LengthUnit[] = [
  {
    dimension: "length",
    factorToCanonical: 0.001,
    id: "mm",
    label: "milímetro",
    symbol: "mm",
  },
  {
    dimension: "length",
    factorToCanonical: 0.01,
    id: "cm",
    label: "centímetro",
    symbol: "cm",
  },
  {
    dimension: "length",
    factorToCanonical: 1,
    id: "m",
    label: "metro",
    symbol: "m",
  },
];

export const str01ForceUnits: readonly Str01ForceUnit[] = [
  {
    dimension: "force",
    factorToCanonical: 1,
    id: "N",
    label: "newton",
    symbol: "N",
  },
  {
    dimension: "force",
    factorToCanonical: 1_000,
    id: "kN",
    label: "quilonewton",
    symbol: "kN",
  },
];

export const str01DistributedLoadUnits: readonly Str01DistributedLoadUnit[] = [
  {
    dimension: "distributed-load",
    factorToCanonical: 1,
    id: "N/m",
    label: "newton por metro",
    symbol: "N/m",
  },
  {
    dimension: "distributed-load",
    factorToCanonical: 1_000,
    id: "kN/m",
    label: "quilonewton por metro",
    symbol: "kN/m",
  },
];

export function getStr01LengthUnit(id: string) {
  return str01LengthUnits.find((unit) => unit.id === id);
}

export function getStr01ForceUnit(id: string) {
  return str01ForceUnits.find((unit) => unit.id === id);
}

export function getStr01DistributedLoadUnit(id: string) {
  return str01DistributedLoadUnits.find((unit) => unit.id === id);
}

import type { Str01FormState, Str01LoadType, Str01SupportType } from "./types";

export const str01SupportTypes: readonly {
  id: Str01SupportType;
  label: string;
}[] = [
  { id: "simply-supported", label: "Viga biapoiada" },
  { id: "cantilever", label: "Viga em balanço (engaste à esquerda)" },
];

export const str01LoadTypes: readonly { id: Str01LoadType; label: string }[] = [
  { id: "point", label: "Carga concentrada vertical" },
  { id: "uniform-full", label: "Carga distribuída em toda a viga" },
  { id: "uniform-partial", label: "Carga distribuída em trecho" },
];

export const defaultStr01State: Str01FormState = {
  distributedIntensity: "5",
  distributedLoadUnit: "kN/m",
  forceUnit: "kN",
  lengthUnit: "m",
  loadEnd: "5",
  loadStart: "1",
  loadType: "point",
  pointMagnitude: "10",
  pointPosition: "3",
  precision: 2,
  span: "6",
  supportType: "simply-supported",
};

export function isStr01SupportType(value: string): value is Str01SupportType {
  return str01SupportTypes.some((item) => item.id === value);
}

export function isStr01LoadType(value: string): value is Str01LoadType {
  return str01LoadTypes.some((item) => item.id === value);
}

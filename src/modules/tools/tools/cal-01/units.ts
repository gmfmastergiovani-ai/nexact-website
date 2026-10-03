import type { UnitDefinition } from "../../framework/contracts";
import { frameworkLengthUnits } from "../../framework/units";
import type { Cal01LengthUnitId } from "./types";

export type Cal01LengthUnit = UnitDefinition & {
  id: Cal01LengthUnitId;
};

export const cal01LengthUnits: readonly Cal01LengthUnit[] = [
  ...frameworkLengthUnits.map((unit) => ({
    ...unit,
    id: unit.symbol as Cal01LengthUnitId,
  })),
];

export function getCal01LengthUnit(id: string) {
  return cal01LengthUnits.find((unit) => unit.id === id);
}

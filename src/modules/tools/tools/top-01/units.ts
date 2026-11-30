import type { UnitDefinition } from "../../framework/contracts";
import { frameworkLengthUnits } from "../../framework/units";
import type { Top01LengthUnitId } from "./types";

export type Top01LengthUnit = UnitDefinition & {
  id: Top01LengthUnitId;
};

export const top01LengthUnits: readonly Top01LengthUnit[] =
  frameworkLengthUnits.map((unit) => ({
    ...unit,
    id: unit.symbol as Top01LengthUnitId,
  }));

export function getTop01LengthUnit(id: string) {
  return top01LengthUnits.find((unit) => unit.id === id);
}

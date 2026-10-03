import { getEle03Material, resistivityAtTemperature } from "./materials";
import type { Ele03CircuitInput, Ele03CircuitResult } from "./types";

/** Reusable ELE-04 foundation: one canonical circuit plus one candidate section. */
export function calculateResistiveVoltageDrop(
  input: Ele03CircuitInput,
): Ele03CircuitResult {
  const material = getEle03Material(input.material);
  const resistivityOhmSquareMillimetresPerMetre = resistivityAtTemperature(
    material,
    input.temperatureCelsius,
  );
  const conductorResistanceOhms =
    (resistivityOhmSquareMillimetresPerMetre * input.lengthMetres) /
    input.sectionSquareMillimetres;
  const circuitFactor =
    input.system === "three-phase-balanced" ? Math.sqrt(3) : 2;
  const effectivePowerFactor = input.system === "dc" ? 1 : input.powerFactor;
  const voltageDropVolts =
    circuitFactor *
    input.currentAmperes *
    conductorResistanceOhms *
    effectivePowerFactor;
  const voltageDropPercent =
    (voltageDropVolts / input.nominalVoltageVolts) * 100;

  return {
    conductorResistanceOhms,
    loadVoltageVolts: input.nominalVoltageVolts - voltageDropVolts,
    resistivityOhmSquareMillimetresPerMetre,
    voltageDropPercent,
    voltageDropVolts,
  };
}

export type ElectricalPowerSystem =
  "dc" | "single-phase" | "three-phase-balanced";

export type ActivePowerCurrentInput = {
  readonly activePowerWatts: number;
  readonly powerFactor?: number;
  readonly system: ElectricalPowerSystem;
  readonly voltageVolts: number;
};

/**
 * Shared ELE-02/ELE-03 contract for current derived from active power.
 * Three-phase voltage is always line-to-line and the returned current is line current.
 */
export function calculateCurrentFromActivePower({
  activePowerWatts,
  powerFactor,
  system,
  voltageVolts,
}: ActivePowerCurrentInput) {
  if (
    !Number.isFinite(activePowerWatts) ||
    activePowerWatts <= 0 ||
    !Number.isFinite(voltageVolts) ||
    voltageVolts <= 0
  ) {
    throw new RangeError("Power and voltage must be finite and positive.");
  }

  const effectivePowerFactor = system === "dc" ? 1 : powerFactor;
  if (
    effectivePowerFactor === undefined ||
    !Number.isFinite(effectivePowerFactor) ||
    effectivePowerFactor <= 0 ||
    effectivePowerFactor > 1
  ) {
    throw new RangeError("AC power factor must be in the interval (0, 1].");
  }

  const phaseFactor = system === "three-phase-balanced" ? Math.sqrt(3) : 1;
  return activePowerWatts / (phaseFactor * voltageVolts * effectivePowerFactor);
}

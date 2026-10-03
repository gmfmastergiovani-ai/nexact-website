import type { ElectricalPowerSystem } from "../../integrations/electrical/current";

export type Ele03System = ElectricalPowerSystem;
export type Ele03MaterialId = "aluminum" | "copper";
export type Ele03CurrentSource = "active-power" | "direct";
export type Ele03LengthUnit = "km" | "m";

export type Ele03RawValue = {
  readonly unitId?: string;
  readonly value: string;
};

export type Ele03RawInput = {
  readonly activePower: Ele03RawValue;
  readonly current: Ele03RawValue;
  readonly currentSource: Ele03CurrentSource;
  readonly length: Ele03RawValue;
  readonly material: Ele03MaterialId;
  readonly powerFactor: string;
  readonly precision: number;
  readonly sectionSquareMillimetres: string;
  readonly system: Ele03System;
  readonly temperatureCelsius: string;
  readonly voltage: Ele03RawValue;
};

export type Ele03CircuitInput = {
  readonly currentAmperes: number;
  readonly lengthMetres: number;
  readonly material: Ele03MaterialId;
  readonly nominalVoltageVolts: number;
  readonly powerFactor: number;
  readonly sectionSquareMillimetres: number;
  readonly system: Ele03System;
  readonly temperatureCelsius: number;
};

export type Ele03CircuitResult = {
  readonly conductorResistanceOhms: number;
  readonly loadVoltageVolts: number;
  readonly resistivityOhmSquareMillimetresPerMetre: number;
  readonly voltageDropPercent: number;
  readonly voltageDropVolts: number;
};

export type Ele03CanonicalResult = Ele03CircuitInput &
  Ele03CircuitResult & {
    readonly currentCalculated: boolean;
    readonly formula: string;
    readonly precision: number;
  };

export type Ele03FormattedValue = {
  readonly label: string;
  readonly text: string;
};

export type Ele03FormattedResult = {
  readonly assumptions: readonly string[];
  readonly currentNotice?: string;
  readonly formula: string;
  readonly model: string;
  readonly values: readonly Ele03FormattedValue[];
};

export type Ele03FormState = Ele03RawInput;

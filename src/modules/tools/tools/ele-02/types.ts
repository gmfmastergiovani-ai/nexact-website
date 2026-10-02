export type Ele02System = "single-phase" | "three-phase-balanced";

export type Ele02LoadNature = "inductive" | "capacitive";

export type Ele02KnownSet =
  | "voltage-current-pf"
  | "active-voltage-pf"
  | "apparent-pf"
  | "active-apparent";

export type Ele02FieldId =
  "voltage" | "current" | "activePower" | "apparentPower" | "powerFactor";

export type Ele02QuantityId =
  "voltage" | "current" | "active-power" | "apparent-power" | "reactive-power";

export type Ele02PowerScale = "base" | "kilo" | "mega";

export type Ele02RawValue = {
  readonly unitId?: string;
  readonly value: string;
};

export type Ele02RawInput = {
  readonly knownSet: Ele02KnownSet;
  readonly loadNature: Ele02LoadNature;
  readonly powerScale: Ele02PowerScale;
  readonly precision: number;
  readonly system: Ele02System;
  readonly values: Readonly<Partial<Record<Ele02FieldId, Ele02RawValue>>>;
};

export type Ele02CanonicalResult = {
  readonly activePowerWatts: number;
  readonly apparentPowerVoltAmperes: number;
  readonly currentAmperes?: number;
  readonly formula: string;
  readonly knownSet: Ele02KnownSet;
  readonly loadNature: Ele02LoadNature;
  readonly phaseAngleDegrees: number;
  readonly phaseFactor: number;
  readonly powerFactor: number;
  readonly powerScale: Ele02PowerScale;
  readonly precision: number;
  readonly reactivePowerVars: number;
  readonly system: Ele02System;
  readonly voltageVolts?: number;
};

export type Ele02FormattedValue = {
  readonly label: string;
  readonly symbol: string;
  readonly text: string;
};

export type Ele02FormattedResult = {
  readonly formula: string;
  readonly model: string;
  readonly nature: string;
  readonly values: {
    readonly activePower: Ele02FormattedValue;
    readonly apparentPower: Ele02FormattedValue;
    readonly current?: Ele02FormattedValue;
    readonly phaseAngle: Ele02FormattedValue;
    readonly powerFactor: Ele02FormattedValue;
    readonly reactivePower: Ele02FormattedValue;
    readonly voltage?: Ele02FormattedValue;
  };
};

export type Ele02FormState = Ele02RawInput;

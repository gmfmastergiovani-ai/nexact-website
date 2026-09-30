export type ElectricalQuantityId =
  | "voltage"
  | "current"
  | "active-power"
  | "apparent-power"
  | "reactive-power"
  | "resistance"
  | "energy"
  | "frequency";

export interface ElectricalUnitDefinition {
  readonly id: string;
  readonly name: string;
  readonly symbol: string;
  readonly factorToCanonical: number;
}

export interface ElectricalQuantityDefinition {
  readonly id: ElectricalQuantityId;
  readonly name: string;
  readonly canonicalUnitId: string;
  readonly dimension: string;
  readonly units: readonly ElectricalUnitDefinition[];
  readonly reference: "BIPM-SI-9" | "IEC-60050" | "NIST-SP-811";
}

export interface ElectricalConversionRawInput {
  readonly quantityId: ElectricalQuantityId;
  readonly value: string;
  readonly fromUnitId: string;
  readonly toUnitId: string;
  readonly precision: number;
}

export interface ElectricalConversionCanonicalResult {
  readonly canonicalValue: number;
  readonly convertedValue: number;
  readonly quantityId: ElectricalQuantityId;
  readonly fromUnitId: string;
  readonly toUnitId: string;
  readonly precision: number;
}

export interface ElectricalConversionFormattedResult {
  readonly formattedValue: string;
  readonly resultText: string;
  readonly unitName: string;
  readonly unitSymbol: string;
}

export type ElectricalCalculationModelId =
  | "ohm-voltage"
  | "ohm-current"
  | "ohm-resistance"
  | "power-voltage-current"
  | "power-current-resistance"
  | "power-voltage-resistance";

export type ElectricalCalculationVariableId =
  "voltage" | "current" | "resistance";

export interface ElectricalCalculationRawValue {
  readonly value: string;
  readonly unitId: string;
}

export interface ElectricalCalculationRawInput {
  readonly modelId: ElectricalCalculationModelId;
  readonly values: Readonly<
    Partial<
      Record<ElectricalCalculationVariableId, ElectricalCalculationRawValue>
    >
  >;
  readonly resultUnitId: string;
  readonly precision: number;
}

export interface ElectricalCalculationCanonicalResult {
  readonly modelId: ElectricalCalculationModelId;
  readonly canonicalValue: number;
  readonly value: number;
  readonly resultUnitId: string;
  readonly precision: number;
}

export interface ElectricalCalculationFormattedResult {
  readonly formattedValue: string;
  readonly resultText: string;
  readonly resultSymbol: string;
  readonly formula: string;
  readonly assumption: string;
}

export interface ElectricalCalculationField {
  readonly id: ElectricalCalculationVariableId;
  readonly label: string;
  readonly quantityId: Extract<
    ElectricalQuantityId,
    "voltage" | "current" | "resistance"
  >;
}

export interface ElectricalCalculationModel {
  readonly id: ElectricalCalculationModelId;
  readonly label: string;
  readonly formula: string;
  readonly resultQuantityId: Extract<
    ElectricalQuantityId,
    "voltage" | "current" | "resistance" | "active-power"
  >;
  readonly fields: readonly ElectricalCalculationField[];
  readonly assumption: string;
}

export type Ele01Mode = "converter" | "calculator";

export interface Ele01FormState {
  readonly mode: Ele01Mode;
  readonly quantityId: ElectricalQuantityId;
  readonly conversionValue: string;
  readonly fromUnitId: string;
  readonly toUnitId: string;
  readonly modelId: ElectricalCalculationModelId;
  readonly calculationValues: Readonly<
    Record<ElectricalCalculationVariableId, ElectricalCalculationRawValue>
  >;
  readonly resultUnitId: string;
  readonly precision: number;
}

import type { Ele03CircuitResult } from "../ele-03/types";
import type {
  Ele03CurrentSource,
  Ele03MaterialId,
  Ele03System,
} from "../ele-03/types";

export type Ele04CriterionState =
  "FAIL" | "NOT_APPLICABLE" | "NOT_CHECKED" | "PASS";

export type Ele04RawValue = {
  readonly unitId?: string;
  readonly value: string;
};

export type Ele04RawInput = {
  readonly activePower: Ele04RawValue;
  readonly current: Ele04RawValue;
  readonly currentSource: Ele03CurrentSource;
  readonly length: Ele04RawValue;
  readonly manualSectionSquareMillimetres: string;
  readonly material: Ele03MaterialId;
  readonly maximumVoltageDropPercent: string;
  readonly minimumSectionSquareMillimetres: string;
  readonly powerFactor: string;
  readonly precision: number;
  readonly system: Ele03System;
  readonly temperatureCelsius: string;
  readonly voltage: Ele04RawValue;
};

export type Ele04Candidate = Ele03CircuitResult & {
  readonly meetsSupportedCriteria: boolean;
  readonly minimumSectionState: Ele04CriterionState;
  readonly registeredCommercial: boolean;
  readonly sectionSquareMillimetres: number;
  readonly source: "manual" | "registered";
  readonly voltageDropMarginPercentagePoints: number;
  readonly voltageDropState: "FAIL" | "PASS";
};

export type Ele04Verification = {
  readonly detail: string;
  readonly id:
    | "ampacity"
    | "installation-method"
    | "minimum-section"
    | "protection"
    | "short-circuit"
    | "voltage-drop";
  readonly label: string;
  readonly state: Ele04CriterionState;
};

export type Ele04CanonicalResult = {
  readonly allCriteriaVerified: false;
  readonly candidates: readonly Ele04Candidate[];
  readonly comparison: readonly Ele04Candidate[];
  readonly currentAmperes: number;
  readonly currentCalculated: boolean;
  readonly fullConformity: false;
  readonly lengthMetres: number;
  readonly manualAnalysis?: Ele04Candidate;
  readonly material: Ele03MaterialId;
  readonly maximumVoltageDropPercent: number;
  readonly minimumSectionSquareMillimetres?: number;
  readonly missingChecks: readonly string[];
  readonly nominalVoltageVolts: number;
  readonly overallAssessment:
    "ASSISTED_SELECTION_ONLY" | "NO_REGISTERED_SECTION";
  readonly powerFactor: number;
  readonly precision: number;
  readonly selection?: Ele04Candidate;
  readonly system: Ele03System;
  readonly temperatureCelsius: number;
  readonly verificationMatrix: readonly Ele04Verification[];
};

export type Ele04FormattedCandidate = {
  readonly loadVoltage: string;
  readonly margin: string;
  readonly resistance: string;
  readonly section: string;
  readonly state: string;
  readonly voltageDrop: string;
  readonly voltageDropPercent: string;
};

export type Ele04FormattedResult = {
  readonly comparison: readonly Ele04FormattedCandidate[];
  readonly current: string;
  readonly length: string;
  readonly manualAnalysis?: Ele04FormattedCandidate;
  readonly material: string;
  readonly primaryMessage: string;
  readonly selection?: Ele04FormattedCandidate;
};

export type Ele04FormState = Ele04RawInput;

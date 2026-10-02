import type {
  Ele02FieldId,
  Ele02FormState,
  Ele02KnownSet,
  Ele02QuantityId,
} from "./types";

export type Ele02FieldDefinition = {
  readonly id: Ele02FieldId;
  readonly label: string;
  readonly quantityId?: Ele02QuantityId;
};

export type Ele02KnownSetDefinition = {
  readonly fields: readonly Ele02FieldDefinition[];
  readonly id: Ele02KnownSet;
  readonly label: string;
};

export const ELE02_KNOWN_SETS = [
  {
    id: "voltage-current-pf",
    label: "Tensão + corrente + fator de potência",
    fields: [
      { id: "voltage", label: "Tensão", quantityId: "voltage" },
      { id: "current", label: "Corrente", quantityId: "current" },
      { id: "powerFactor", label: "Fator de potência (FP)" },
    ],
  },
  {
    id: "active-voltage-pf",
    label: "Potência ativa + tensão + fator de potência",
    fields: [
      {
        id: "activePower",
        label: "Potência ativa (P)",
        quantityId: "active-power",
      },
      { id: "voltage", label: "Tensão", quantityId: "voltage" },
      { id: "powerFactor", label: "Fator de potência (FP)" },
    ],
  },
  {
    id: "apparent-pf",
    label: "Potência aparente + fator de potência",
    fields: [
      {
        id: "apparentPower",
        label: "Potência aparente (S)",
        quantityId: "apparent-power",
      },
      { id: "powerFactor", label: "Fator de potência (FP)" },
    ],
  },
  {
    id: "active-apparent",
    label: "Potência ativa + potência aparente",
    fields: [
      {
        id: "activePower",
        label: "Potência ativa (P)",
        quantityId: "active-power",
      },
      {
        id: "apparentPower",
        label: "Potência aparente (S)",
        quantityId: "apparent-power",
      },
    ],
  },
] as const satisfies readonly Ele02KnownSetDefinition[];

export function isEle02KnownSet(value: string): value is Ele02KnownSet {
  return ELE02_KNOWN_SETS.some((candidate) => candidate.id === value);
}

export function getEle02KnownSet(id: Ele02KnownSet) {
  const model = ELE02_KNOWN_SETS.find((candidate) => candidate.id === id);
  if (!model) throw new Error("Conjunto de dados conhecido não suportado.");
  return model;
}

export const defaultEle02State: Ele02FormState = {
  knownSet: "voltage-current-pf",
  loadNature: "inductive",
  powerScale: "kilo",
  precision: 3,
  system: "single-phase",
  values: {
    activePower: { unitId: "kw", value: "1,76" },
    apparentPower: { unitId: "kva", value: "2,2" },
    current: { unitId: "a", value: "10" },
    powerFactor: { value: "0,8" },
    voltage: { unitId: "v", value: "220" },
  },
};

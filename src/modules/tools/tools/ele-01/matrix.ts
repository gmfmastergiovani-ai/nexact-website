import type {
  ElectricalQuantityDefinition,
  ElectricalQuantityId,
  ElectricalUnitDefinition,
} from "./types";

export const ELECTRICAL_QUANTITIES = [
  {
    id: "voltage",
    name: "Tensão elétrica",
    canonicalUnitId: "v",
    dimension: "voltage",
    reference: "BIPM-SI-9",
    units: [
      { id: "uv", name: "microvolt", symbol: "µV", factorToCanonical: 1e-6 },
      { id: "mv", name: "milivolt", symbol: "mV", factorToCanonical: 1e-3 },
      { id: "v", name: "volt", symbol: "V", factorToCanonical: 1 },
      { id: "kv", name: "quilovolt", symbol: "kV", factorToCanonical: 1e3 },
    ],
  },
  {
    id: "current",
    name: "Corrente elétrica",
    canonicalUnitId: "a",
    dimension: "current",
    reference: "BIPM-SI-9",
    units: [
      { id: "ua", name: "microampere", symbol: "µA", factorToCanonical: 1e-6 },
      { id: "ma", name: "miliampere", symbol: "mA", factorToCanonical: 1e-3 },
      { id: "a", name: "ampere", symbol: "A", factorToCanonical: 1 },
      { id: "ka", name: "quiloampere", symbol: "kA", factorToCanonical: 1e3 },
    ],
  },
  {
    id: "active-power",
    name: "Potência ativa",
    canonicalUnitId: "w",
    dimension: "active-power",
    reference: "IEC-60050",
    units: [
      { id: "w", name: "watt", symbol: "W", factorToCanonical: 1 },
      { id: "kw", name: "quilowatt", symbol: "kW", factorToCanonical: 1e3 },
      { id: "mw", name: "megawatt", symbol: "MW", factorToCanonical: 1e6 },
    ],
  },
  {
    id: "apparent-power",
    name: "Potência aparente",
    canonicalUnitId: "va",
    dimension: "apparent-power",
    reference: "IEC-60050",
    units: [
      { id: "va", name: "volt-ampere", symbol: "VA", factorToCanonical: 1 },
      {
        id: "kva",
        name: "quilovolt-ampere",
        symbol: "kVA",
        factorToCanonical: 1e3,
      },
      {
        id: "mva",
        name: "megavolt-ampere",
        symbol: "MVA",
        factorToCanonical: 1e6,
      },
    ],
  },
  {
    id: "reactive-power",
    name: "Potência reativa",
    canonicalUnitId: "var",
    dimension: "reactive-power",
    reference: "IEC-60050",
    units: [
      { id: "var", name: "var", symbol: "var", factorToCanonical: 1 },
      { id: "kvar", name: "quilovar", symbol: "kvar", factorToCanonical: 1e3 },
      { id: "mvar", name: "megavar", symbol: "Mvar", factorToCanonical: 1e6 },
    ],
  },
  {
    id: "resistance",
    name: "Resistência elétrica",
    canonicalUnitId: "ohm",
    dimension: "resistance",
    reference: "BIPM-SI-9",
    units: [
      { id: "mohm", name: "miliohm", symbol: "mΩ", factorToCanonical: 1e-3 },
      { id: "ohm", name: "ohm", symbol: "Ω", factorToCanonical: 1 },
      { id: "kohm", name: "quilo-ohm", symbol: "kΩ", factorToCanonical: 1e3 },
      { id: "megohm", name: "megaohm", symbol: "MΩ", factorToCanonical: 1e6 },
    ],
  },
  {
    id: "energy",
    name: "Energia elétrica",
    canonicalUnitId: "wh",
    dimension: "energy",
    reference: "NIST-SP-811",
    units: [
      { id: "wh", name: "watt-hora", symbol: "Wh", factorToCanonical: 1 },
      {
        id: "kwh",
        name: "quilowatt-hora",
        symbol: "kWh",
        factorToCanonical: 1e3,
      },
      {
        id: "mwh",
        name: "megawatt-hora",
        symbol: "MWh",
        factorToCanonical: 1e6,
      },
    ],
  },
  {
    id: "frequency",
    name: "Frequência",
    canonicalUnitId: "hz",
    dimension: "frequency",
    reference: "BIPM-SI-9",
    units: [
      { id: "hz", name: "hertz", symbol: "Hz", factorToCanonical: 1 },
      { id: "khz", name: "quilohertz", symbol: "kHz", factorToCanonical: 1e3 },
      { id: "mhz", name: "megahertz", symbol: "MHz", factorToCanonical: 1e6 },
    ],
  },
] as const satisfies readonly ElectricalQuantityDefinition[];

export const ELECTRICAL_QUANTITY_BY_ID = Object.fromEntries(
  ELECTRICAL_QUANTITIES.map((quantity) => [quantity.id, quantity]),
) as Record<ElectricalQuantityId, (typeof ELECTRICAL_QUANTITIES)[number]>;

export function getElectricalQuantity(
  quantityId: ElectricalQuantityId,
): ElectricalQuantityDefinition {
  const quantity = ELECTRICAL_QUANTITY_BY_ID[quantityId];
  if (!quantity) throw new Error("Grandeza elétrica não reconhecida.");
  return quantity;
}

export function getElectricalUnit(
  quantityId: ElectricalQuantityId,
  unitId: string,
): ElectricalUnitDefinition {
  const unit = getElectricalQuantity(quantityId).units.find(
    (candidate) => candidate.id === unitId,
  );
  if (!unit)
    throw new Error("Unidade incompatível com a grandeza selecionada.");
  return unit;
}

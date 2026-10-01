import { describe, expect, it } from "vitest";

import { parsePtBrScientificNumber } from "@/modules/tools/framework/parsing";
import { ele01CalculationEngine } from "@/modules/tools/tools/ele-01/calculation-engine";
import { ele01ConversionEngine } from "@/modules/tools/tools/ele-01/conversion-engine";
import { ELECTRICAL_QUANTITIES } from "@/modules/tools/tools/ele-01/matrix";
import type {
  ElectricalCalculationModelId,
  ElectricalCalculationVariableId,
  ElectricalQuantityId,
} from "@/modules/tools/tools/ele-01/types";

const authoritativeFactors: Readonly<
  Record<ElectricalQuantityId, Readonly<Record<string, number>>>
> = {
  "active-power": { kw: 1e3, mw: 1e6, w: 1 },
  "apparent-power": { kva: 1e3, mva: 1e6, va: 1 },
  current: { a: 1, ka: 1e3, ma: 1e-3, ua: 1e-6 },
  energy: { kwh: 1e3, mwh: 1e6, wh: 1 },
  frequency: { hz: 1, khz: 1e3, mhz: 1e6 },
  "reactive-power": { kvar: 1e3, mvar: 1e6, var: 1 },
  resistance: { kohm: 1e3, megohm: 1e6, mohm: 1e-3, ohm: 1 },
  voltage: { kv: 1e3, mv: 1e-3, uv: 1e-6, v: 1 },
};

async function convert(
  quantityId: ElectricalQuantityId,
  value: string,
  fromUnitId: string,
  toUnitId: string,
) {
  return ele01ConversionEngine.run({
    fromUnitId,
    precision: 8,
    quantityId,
    toUnitId,
    value,
  });
}

async function calculate(
  modelId: ElectricalCalculationModelId,
  values: Partial<
    Record<ElectricalCalculationVariableId, { unitId: string; value: string }>
  >,
  resultUnitId: string,
) {
  return ele01CalculationEngine.run({
    modelId,
    precision: 8,
    resultUnitId,
    values,
  });
}

describe("ELE-01 matriz de conversão", () => {
  it("cobre as oito grandezas e todas as 27 unidades aprovadas", () => {
    expect(ELECTRICAL_QUANTITIES).toHaveLength(8);
    expect(
      ELECTRICAL_QUANTITIES.reduce(
        (total, quantity) => total + quantity.units.length,
        0,
      ),
    ).toBe(27);
    for (const quantity of ELECTRICAL_QUANTITIES) {
      expect(
        Object.fromEntries(
          quantity.units.map((unit) => [unit.id, unit.factorToCanonical]),
        ),
      ).toEqual(authoritativeFactors[quantity.id]);
    }
  });

  it("preserva identidade, normalização canônica e round-trip em cada unidade", async () => {
    for (const quantity of ELECTRICAL_QUANTITIES) {
      for (const unit of quantity.units) {
        const identity = await convert(quantity.id, "12,5", unit.id, unit.id);
        expect(identity.ok).toBe(true);
        if (!identity.ok) continue;
        expect(identity.canonical.canonicalValue).toBeCloseTo(
          12.5 * authoritativeFactors[quantity.id][unit.id],
          12,
        );
        expect(identity.canonical.convertedValue).toBeCloseTo(12.5, 12);

        const canonicalUnit = quantity.canonicalUnitId;
        const forward = await convert(
          quantity.id,
          "12,5",
          unit.id,
          canonicalUnit,
        );
        expect(forward.ok).toBe(true);
        if (!forward.ok) continue;
        const backward = await convert(
          quantity.id,
          String(forward.canonical.convertedValue),
          canonicalUnit,
          unit.id,
        );
        expect(backward.ok).toBe(true);
        if (backward.ok)
          expect(backward.canonical.convertedValue).toBeCloseTo(12.5, 10);
      }
    }
  });

  it("aplica prefixos SI a casos pequenos e grandes sem misturar dimensões", async () => {
    const microvolts = await convert("voltage", "0,000001", "v", "uv");
    const megaohms = await convert("resistance", "2500000", "ohm", "megohm");
    const megawatts = await convert("active-power", "3,5e6", "w", "mw");
    expect(microvolts.ok && microvolts.canonical.convertedValue).toBe(1);
    expect(megaohms.ok && megaohms.canonical.convertedValue).toBe(2.5);
    expect(megawatts.ok && megawatts.canonical.convertedValue).toBe(3.5);

    const invalid = await convert("active-power", "1", "w", "kva");
    expect(invalid).toMatchObject({ ok: false, stage: "validate" });
  });

  it("resolve os casos auditáveis de conversão da publicação", async () => {
    const [power, energy, resistance, current] = await Promise.all([
      convert("active-power", "2500", "w", "kw"),
      convert("energy", "2200", "wh", "kwh"),
      convert("resistance", "2500", "ohm", "kohm"),
      convert("current", "2500", "ma", "a"),
    ]);

    expect(power.ok && power.canonical.convertedValue).toBe(2.5);
    expect(energy.ok && energy.canonical.convertedValue).toBe(2.2);
    expect(resistance.ok && resistance.canonical.convertedValue).toBe(2.5);
    expect(current.ok && current.canonical.convertedValue).toBe(2.5);
  });

  it("mantém potência ativa, aparente, reativa e energia semanticamente separadas", () => {
    const dimensions = Object.fromEntries(
      ELECTRICAL_QUANTITIES.map((quantity) => [
        quantity.id,
        quantity.dimension,
      ]),
    );
    expect(
      new Set([
        dimensions["active-power"],
        dimensions["apparent-power"],
        dimensions["reactive-power"],
        dimensions.energy,
      ]).size,
    ).toBe(4);
  });
});

describe("ELE-01 relações fundamentais", () => {
  it.each([
    [
      "ohm-current",
      {
        resistance: { unitId: "ohm", value: "22" },
        voltage: { unitId: "v", value: "220" },
      },
      "a",
      10,
    ],
    [
      "ohm-resistance",
      {
        current: { unitId: "a", value: "2" },
        voltage: { unitId: "v", value: "12" },
      },
      "ohm",
      6,
    ],
    [
      "ohm-voltage",
      {
        current: { unitId: "a", value: "5" },
        resistance: { unitId: "ohm", value: "10" },
      },
      "v",
      50,
    ],
  ] as const)(
    "resolve golden case %s",
    async (modelId, values, resultUnitId, expected) => {
      const result = await calculate(modelId, values, resultUnitId);
      expect(result.ok).toBe(true);
      if (result.ok) expect(result.canonical.value).toBe(expected);
    },
  );

  it.each([
    [
      "power-voltage-current",
      {
        current: { unitId: "a", value: "10" },
        voltage: { unitId: "v", value: "220" },
      },
    ],
    [
      "power-current-resistance",
      {
        current: { unitId: "a", value: "10" },
        resistance: { unitId: "ohm", value: "22" },
      },
    ],
    [
      "power-voltage-resistance",
      {
        resistance: { unitId: "ohm", value: "22" },
        voltage: { unitId: "v", value: "220" },
      },
    ],
  ] as const)("obtém 2,2 kW por %s", async (modelId, values) => {
    const result = await calculate(modelId, values, "kw");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.canonical.canonicalValue).toBe(2200);
      expect(result.canonical.value).toBe(2.2);
      expect(result.formatted.assumption).toContain(
        "carga puramente resistiva",
      );
    }
  });

  it("normaliza unidades antes das fórmulas e arredonda apenas a apresentação", async () => {
    const low = await ele01CalculationEngine.run({
      modelId: "power-voltage-current",
      precision: 1,
      resultUnitId: "kw",
      values: {
        current: { unitId: "ma", value: "333,333" },
        voltage: { unitId: "kv", value: "0,22" },
      },
    });
    const high = await ele01CalculationEngine.run({
      modelId: "power-voltage-current",
      precision: 8,
      resultUnitId: "kw",
      values: {
        current: { unitId: "ma", value: "333,333" },
        voltage: { unitId: "kv", value: "0,22" },
      },
    });
    expect(low.ok && high.ok).toBe(true);
    if (!low.ok || !high.ok) return;
    expect(low.canonical.canonicalValue).toBe(high.canonical.canonicalValue);
    expect(low.formatted.resultText).not.toBe(high.formatted.resultText);
  });

  it("aceita zero quando definido e rejeita negativos, divisão por zero e incompatibilidade", async () => {
    const zero = await calculate(
      "power-voltage-current",
      {
        current: { unitId: "a", value: "0" },
        voltage: { unitId: "v", value: "220" },
      },
      "w",
    );
    expect(zero.ok && zero.canonical.value).toBe(0);

    const negative = await calculate(
      "ohm-voltage",
      {
        current: { unitId: "a", value: "-1" },
        resistance: { unitId: "ohm", value: "10" },
      },
      "v",
    );
    expect(negative).toMatchObject({ ok: false, stage: "validate" });

    const division = await calculate(
      "ohm-current",
      {
        resistance: { unitId: "ohm", value: "0" },
        voltage: { unitId: "v", value: "220" },
      },
      "a",
    );
    expect(division).toMatchObject({ ok: false, stage: "validate" });

    const wrongUnit = await calculate(
      "ohm-current",
      {
        resistance: { unitId: "v", value: "22" },
        voltage: { unitId: "v", value: "220" },
      },
      "a",
    );
    expect(wrongUnit).toMatchObject({ ok: false, stage: "validate" });
  });
});

describe("ELE-01 parsing e limites numéricos", () => {
  it.each([
    ["1,25", 1.25],
    ["1,25e3", 1250],
    ["2.5E-3", 0.0025],
    ["0", 0],
  ])("interpreta %s em pt-BR/notação científica", (raw, expected) => {
    const parsed = parsePtBrScientificNumber(raw);
    expect(parsed.ok && parsed.value.value).toBe(expected);
  });

  it.each(["NaN", "Infinity", "1e309", "1e-400", "1.234", "1,2.3"])(
    "recusa valor não finito, ambíguo ou fora da faixa: %s",
    (raw) => expect(parsePtBrScientificNumber(raw).ok).toBe(false),
  );
});

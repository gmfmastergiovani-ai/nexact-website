import { describe, expect, it } from "vitest";

import { con01Engine } from "@/modules/tools/tools/con-01/engine";
import {
  engineeringDimensions,
  engineeringUnitCount,
  getEngineeringDimension,
  getEngineeringUnit,
} from "@/modules/tools/tools/con-01/matrix";

const goldenCanonicalFactors: Readonly<Record<string, number>> = {
  mm: 0.001,
  cm: 0.01,
  m: 1,
  km: 1_000,
  in: 0.0254,
  ft: 0.3048,
  mm2: 1e-6,
  cm2: 1e-4,
  m2: 1,
  ha: 10_000,
  km2: 1e6,
  ft2: 0.09290304,
  cm3: 1e-6,
  ml: 1e-6,
  l: 0.001,
  m3: 1,
  ft3: 0.028316846592,
  "gal-us": 0.003785411784,
  g: 0.001,
  kg: 1,
  t: 1_000,
  lb: 0.45359237,
  pa: 1,
  kpa: 1_000,
  mpa: 1e6,
  bar: 100_000,
  atm: 101_325,
  "kgf-cm2": 98_066.5,
  psi: 6894.757293168,
  "l-s": 0.001,
  "l-min": 0.000016666666666666667,
  "m3-s": 1,
  "m3-h": 0.0002777777777777778,
  "gpm-us": 0.0000630901964,
  rad: 1,
  deg: 0.017453292519943295,
  gon: 0.015707963267948967,
  arcmin: 0.0002908882086657216,
};

describe("CON-01 matriz metrológica", () => {
  it("registra sete grandezas, 38 unidades e uma canônica por grandeza", () => {
    expect(engineeringDimensions).toHaveLength(7);
    expect(engineeringUnitCount).toBe(38);
    expect(Object.keys(goldenCanonicalFactors)).toHaveLength(38);
    for (const dimension of engineeringDimensions) {
      expect(
        dimension.units.filter((unit) => unit.id === dimension.canonicalUnitId),
      ).toHaveLength(1);
      expect(new Set(dimension.units.map((unit) => unit.id)).size).toBe(
        dimension.units.length,
      );
      expect(
        dimension.units.every((unit) => unit.dimension === dimension.id),
      ).toBe(true);
    }
  });

  it("resolve id, símbolo, nome e aliases sem misturar grandezas", () => {
    const length = getEngineeringDimension("length");
    expect(length).toBeDefined();
    if (!length) return;
    expect(getEngineeringUnit(length, "polegadas")?.id).toBe("in");
    expect(getEngineeringUnit(length, "PÉ INTERNACIONAL")?.id).toBe("ft");
    expect(getEngineeringUnit(length, "kg")).toBeUndefined();
  });
});

describe("CON-01 golden conversions independentes", () => {
  for (const dimension of engineeringDimensions) {
    for (const unit of dimension.units) {
      it(`converte 1 ${unit.symbol} para ${dimension.canonicalUnitId}`, async () => {
        const result = await con01Engine.run({
          dimension: dimension.id,
          fromUnit: unit.id,
          precision: 8,
          toUnit: dimension.canonicalUnitId,
          value: "1",
        });
        expect(result.ok).toBe(true);
        if (!result.ok) return;
        expect(result.canonical.convertedValue).toBeCloseTo(
          goldenCanonicalFactors[unit.id],
          12,
        );
      });
    }
  }

  it("confere referências profissionais conhecidas", async () => {
    const cases = [
      { dimension: "length", expected: 25.4, from: "in", to: "mm", value: "1" },
      { dimension: "area", expected: 10_000, from: "ha", to: "m2", value: "1" },
      {
        dimension: "volume",
        expected: 3.785411784,
        from: "gal-us",
        to: "l",
        value: "1",
      },
      {
        dimension: "mass",
        expected: 0.45359237,
        from: "lb",
        to: "kg",
        value: "1",
      },
      {
        dimension: "pressure",
        expected: 6.894757293168,
        from: "psi",
        to: "kpa",
        value: "1",
      },
      { dimension: "flow", expected: 3.6, from: "l-s", to: "m3-h", value: "1" },
      {
        dimension: "angle",
        expected: Math.PI,
        from: "deg",
        to: "rad",
        value: "180",
      },
    ] as const;
    for (const item of cases) {
      const result = await con01Engine.run({
        dimension: item.dimension,
        fromUnit: item.from,
        precision: 8,
        toUnit: item.to,
        value: item.value,
      });
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.canonical.convertedValue).toBeCloseTo(item.expected, 11);
      }
    }
  });
});

describe("CON-01 propriedades e limites", () => {
  it("preserva identidade e ida/volta para todas as unidades", async () => {
    for (const dimension of engineeringDimensions) {
      for (const unit of dimension.units) {
        const identity = await con01Engine.run({
          dimension: dimension.id,
          fromUnit: unit.id,
          precision: 8,
          toUnit: unit.id,
          value: "12,5",
        });
        expect(identity.ok).toBe(true);
        if (!identity.ok) continue;
        expect(identity.canonical.convertedValue).toBe(12.5);

        const outward = await con01Engine.run({
          dimension: dimension.id,
          fromUnit: unit.id,
          precision: 8,
          toUnit: dimension.canonicalUnitId,
          value: "12,5",
        });
        expect(outward.ok).toBe(true);
        if (!outward.ok) continue;
        const canonicalInput = outward.canonical.convertedValue.toLocaleString(
          "pt-BR",
          { maximumSignificantDigits: 15, useGrouping: false },
        );
        const returned = await con01Engine.run({
          dimension: dimension.id,
          fromUnit: dimension.canonicalUnitId,
          precision: 8,
          toUnit: unit.id,
          value: canonicalInput,
        });
        expect(returned.ok).toBe(true);
        if (returned.ok) {
          expect(returned.canonical.convertedValue).toBeCloseTo(12.5, 10);
        }
      }
    }
  });

  it("aceita zero, negativos e magnitudes pequenas/grandes sem arredondar o canônico", async () => {
    for (const value of ["0", "-12,5", "0,000000001", "9999999999999999"]) {
      const result = await con01Engine.run({
        dimension: "length",
        fromUnit: "m",
        precision: 4,
        toUnit: "cm",
        value,
      });
      expect(result.ok).toBe(true);
    }
    const precise = await con01Engine.run({
      dimension: "length",
      fromUnit: "m",
      precision: 2,
      toUnit: "ft",
      value: "1",
    });
    expect(precise.ok).toBe(true);
    if (!precise.ok) return;
    expect(precise.canonical.convertedValue).toBeCloseTo(3.280839895013123, 14);
    expect(precise.formatted.resultText).toBe("3,28 ft");
  });

  it("rejeita parsing ambíguo, precisão inválida e unidade incompatível", async () => {
    expect(
      await con01Engine.run({
        dimension: "length",
        fromUnit: "m",
        precision: 2,
        toUnit: "cm",
        value: "1.234",
      }),
    ).toMatchObject({ ok: false, stage: "parse" });
    expect(
      await con01Engine.run({
        dimension: "length",
        fromUnit: "m",
        precision: 9,
        toUnit: "cm",
        value: "1",
      }),
    ).toMatchObject({ ok: false, stage: "validate" });
    expect(
      await con01Engine.run({
        dimension: "length",
        fromUnit: "kg",
        precision: 2,
        toUnit: "m",
        value: "1",
      }),
    ).toMatchObject({ ok: false, stage: "validate" });
  });
});

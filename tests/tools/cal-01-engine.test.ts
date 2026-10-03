import { describe, expect, it } from "vitest";

import { cal01Engine } from "@/modules/tools/tools/cal-01/engine";
import type { Cal01RawInput } from "@/modules/tools/tools/cal-01/types";
import { cal01LengthUnits } from "@/modules/tools/tools/cal-01/units";

const baseInput: Cal01RawInput = {
  direction: "up",
  firstValue: "100",
  mode: "horizontal-vertical",
  precision: 6,
  secondValue: "10",
  unit: "m",
};

async function calculate(overrides: Partial<Cal01RawInput>) {
  return cal01Engine.run({ ...baseInput, ...overrides });
}

describe("CAL-01 golden cases dos seis modos", () => {
  it("resolve H + V com triângulo 3-4-5", async () => {
    const result = await calculate({ firstValue: "4", secondValue: "3" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical).toMatchObject({
      horizontalMetres: 4,
      inclinedMetres: 5,
      ratioN: 4 / 3,
      slopePercent: 75,
      verticalMetres: 3,
    });
    expect(result.canonical.angleDegrees).toBeCloseTo(36.8698976458, 10);
  });

  it("resolve H + percentual preservando descida", async () => {
    const result = await calculate({
      firstValue: "12",
      mode: "horizontal-percent",
      secondValue: "-8,33",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.verticalMetres).toBeCloseTo(-0.9996, 12);
    expect(result.canonical.direction).toBe("down");
    expect(result.canonical.slopePercent).toBeCloseTo(-8.33, 12);
  });

  it("resolve H + ângulo", async () => {
    const result = await calculate({
      firstValue: "10",
      mode: "horizontal-angle",
      secondValue: "45",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.verticalMetres).toBeCloseTo(10, 12);
    expect(result.canonical.inclinedMetres).toBeCloseTo(Math.sqrt(200), 12);
    expect(result.canonical.slopePercent).toBeCloseTo(100, 12);
  });

  it("resolve H + razão com sentido explícito", async () => {
    const result = await calculate({
      direction: "down",
      mode: "horizontal-ratio",
      secondValue: "20",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.verticalMetres).toBe(-5);
    expect(result.canonical.slopePercent).toBe(-5);
    expect(result.canonical.ratioN).toBe(20);
    expect(result.formatted.ratio).toContain("descida");
  });

  it("resolve L + ângulo", async () => {
    const result = await calculate({
      firstValue: "10",
      mode: "inclined-angle",
      secondValue: "30",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.horizontalMetres).toBeCloseTo(8.6602540378, 10);
    expect(result.canonical.verticalMetres).toBeCloseTo(5, 12);
    expect(result.canonical.inclinedMetres).toBe(10);
  });

  it("resolve L + V com descida", async () => {
    const result = await calculate({
      firstValue: "13",
      mode: "inclined-vertical",
      secondValue: "-5",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.horizontalMetres).toBe(12);
    expect(result.canonical.verticalMetres).toBe(-5);
    expect(result.canonical.inclinedMetres).toBe(13);
  });
});

describe("CAL-01 unidades, precisão e consistência", () => {
  it("registra mm, cm, m e km e normaliza em metros", async () => {
    expect(cal01LengthUnits.map((unit) => unit.id)).toEqual([
      "m",
      "cm",
      "mm",
      "km",
    ]);
    const cases = [
      { first: "4000", second: "3000", unit: "mm" },
      { first: "400", second: "300", unit: "cm" },
      { first: "4", second: "3", unit: "m" },
      { first: "0,004", second: "0,003", unit: "km" },
    ] as const;
    for (const item of cases) {
      const result = await calculate({
        firstValue: item.first,
        secondValue: item.second,
        unit: item.unit,
      });
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.canonical.horizontalMetres).toBeCloseTo(4, 12);
        expect(result.canonical.verticalMetres).toBeCloseTo(3, 12);
        expect(result.canonical.inclinedMetres).toBeCloseTo(5, 12);
      }
    }
  });

  it("mantém o canônico e altera somente a apresentação", async () => {
    const low = await calculate({ precision: 1 });
    const high = await calculate({ precision: 8 });
    expect(low.ok && high.ok).toBe(true);
    if (!low.ok || !high.ok) return;
    expect(low.canonical.inclinedMetres).toBe(high.canonical.inclinedMetres);
    expect(low.formatted.inclined).toBe("100,5 m");
    expect(high.formatted.inclined).toBe("100,49875621 m");
  });

  it("representa trecho em nível sem NaN ou Infinity no resultado", async () => {
    const result = await calculate({ secondValue: "0" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.ratioN).toBeNull();
    expect(result.formatted.ratio).toBe("1:∞ (nível)");
    expect(result.formatted.resultText).not.toMatch(/NaN|Infinity/);
  });
});

describe("CAL-01 validação e limites numéricos", () => {
  it("aceita proximidade de 90° que ainda seja numericamente segura", async () => {
    const result = await calculate({
      firstValue: "1",
      mode: "horizontal-angle",
      secondValue: "89,999999",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(Number.isFinite(result.canonical.verticalMetres)).toBe(true);
    expect(result.canonical.verticalMetres).toBeGreaterThan(1e7);
  });

  it.each([
    [{ firstValue: "0" }, "validate"],
    [{ firstValue: "" }, "parse"],
    [{ mode: "horizontal-angle", secondValue: "90" }, "validate"],
    [{ mode: "horizontal-angle", secondValue: "-90" }, "validate"],
    [{ mode: "horizontal-ratio", secondValue: "0" }, "validate"],
    [
      { mode: "inclined-vertical", firstValue: "5", secondValue: "6" },
      "validate",
    ],
    [
      { mode: "inclined-vertical", firstValue: "5", secondValue: "5" },
      "validate",
    ],
    [{ precision: 9 }, "validate"],
    [{ unit: "ft" }, "normalize"],
    [{ firstValue: "10000000000000000" }, "validate"],
  ] as const)("rejeita entrada inválida %#", async (overrides, stage) => {
    const result = await calculate(overrides);
    expect(result).toMatchObject({ ok: false, stage });
  });

  it("rejeita resultado que ultrapassa o limite numérico", async () => {
    const result = await calculate({
      firstValue: "1000000000000000",
      mode: "horizontal-percent",
      secondValue: "1000000000000000",
    });
    expect(result).toMatchObject({ ok: false, stage: "process" });
  });
});

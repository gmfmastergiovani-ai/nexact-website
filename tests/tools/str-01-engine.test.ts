import { describe, expect, it } from "vitest";

import {
  momentAt,
  shearAt,
  solveReactions,
} from "@/modules/tools/tools/str-01/analysis";
import { str01Engine } from "@/modules/tools/tools/str-01/engine";
import type {
  Str01BeamModel,
  Str01RawInput,
} from "@/modules/tools/tools/str-01/types";

const baseInput: Str01RawInput = {
  distributedIntensity: "5",
  distributedLoadUnit: "kN/m",
  forceUnit: "kN",
  lengthUnit: "m",
  loadEnd: "5",
  loadStart: "1",
  loadType: "point",
  pointMagnitude: "10",
  pointPosition: "3",
  precision: 6,
  span: "6",
  supportType: "simply-supported",
};

async function calculate(overrides: Partial<Str01RawInput> = {}) {
  return str01Engine.run({ ...baseInput, ...overrides });
}

describe("STR-01 viga biapoiada", () => {
  it("resolve carga concentrada central e conserva o salto de cortante", async () => {
    const result = await calculate();
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.reactions.leftVerticalNewtons).toBe(5_000);
    expect(result.canonical.reactions.rightVerticalNewtons).toBe(5_000);
    expect(result.canonical.extrema.maximumMoment).toMatchObject({
      value: 15_000,
      xMetres: 3,
    });
    expect(
      result.canonical.diagram.shear.filter(
        (point) => point.xMetres === 3 && point.side,
      ),
    ).toEqual([
      { side: "left", value: 5_000, xMetres: 3 },
      { side: "right", value: -5_000, xMetres: 3 },
    ]);
    expect(result.canonical.equilibrium).toMatchObject({
      forceResidualNewtons: 0,
      momentResidualNewtonMetres: 0,
      passed: true,
    });
  });

  it("resolve carga concentrada excêntrica", async () => {
    const result = await calculate({ pointPosition: "2", span: "8" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.reactions.leftVerticalNewtons).toBe(7_500);
    expect(result.canonical.reactions.rightVerticalNewtons).toBe(2_500);
    expect(result.canonical.extrema.maximumMoment.value).toBe(15_000);
    expect(result.canonical.extrema.maximumMoment.xMetres).toBe(2);
  });

  it("resolve carga uniforme em todo o vão", async () => {
    const result = await calculate({
      distributedIntensity: "2",
      loadType: "uniform-full",
      span: "10",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.reactions.leftVerticalNewtons).toBe(10_000);
    expect(result.canonical.reactions.rightVerticalNewtons).toBe(10_000);
    expect(result.canonical.extrema.maximumMoment.xMetres).toBeCloseTo(5, 12);
    expect(result.canonical.extrema.maximumMoment.value).toBeCloseTo(25_000, 8);
  });

  it("resolve carga uniforme parcial com extremo de M onde V zera", async () => {
    const result = await calculate({
      distributedIntensity: "2",
      loadEnd: "6",
      loadStart: "2",
      loadType: "uniform-partial",
      span: "10",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.reactions.leftVerticalNewtons).toBeCloseTo(
      4_800,
      10,
    );
    expect(result.canonical.reactions.rightVerticalNewtons).toBeCloseTo(
      3_200,
      10,
    );
    expect(result.canonical.extrema.maximumMoment.xMetres).toBeCloseTo(4.4, 12);
    expect(result.canonical.extrema.maximumMoment.value).toBeCloseTo(15_360, 8);
  });
});

describe("STR-01 viga em balanço", () => {
  it("resolve carga concentrada na extremidade livre com M interno negativo", async () => {
    const result = await calculate({
      pointMagnitude: "12",
      pointPosition: "4",
      span: "4",
      supportType: "cantilever",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.reactions).toEqual({
      fixedMomentNewtonMetres: 48_000,
      leftVerticalNewtons: 12_000,
      rightVerticalNewtons: null,
    });
    expect(result.canonical.extrema.minimumMoment).toEqual({
      value: -48_000,
      xMetres: 0,
    });
    expect(result.canonical.extrema.maximumMoment.value).toBe(0);
  });

  it("zera V e M depois de uma carga concentrada interna", () => {
    const model: Str01BeamModel = {
      loads: [{ magnitudeNewtons: 10_000, positionMetres: 2, type: "point" }],
      spanMetres: 5,
      supportType: "cantilever",
    };
    const reactions = solveReactions(model);
    expect(momentAt(model, reactions, 0)).toBe(-20_000);
    expect(shearAt(model, reactions, 1)).toBe(10_000);
    expect(shearAt(model, reactions, 3)).toBe(0);
    expect(momentAt(model, reactions, 3)).toBe(0);
  });

  it("resolve carga uniforme total", async () => {
    const result = await calculate({
      distributedIntensity: "3",
      loadType: "uniform-full",
      span: "4",
      supportType: "cantilever",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.reactions.leftVerticalNewtons).toBe(12_000);
    expect(result.canonical.reactions.fixedMomentNewtonMetres).toBe(24_000);
    expect(result.canonical.extrema.minimumMoment.value).toBe(-24_000);
  });

  it("resolve carga uniforme parcial", async () => {
    const result = await calculate({
      distributedIntensity: "2",
      loadEnd: "6",
      loadStart: "2",
      loadType: "uniform-partial",
      span: "10",
      supportType: "cantilever",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.reactions.leftVerticalNewtons).toBe(8_000);
    expect(result.canonical.reactions.fixedMomentNewtonMetres).toBe(32_000);
    expect(result.canonical.extrema.minimumMoment.value).toBe(-32_000);
    expect(result.canonical.extrema.minimumShear).toEqual({
      value: 0,
      xMetres: 6,
    });
    expect(
      result.canonical.diagram.moment.find((point) => point.xMetres === 10)
        ?.value,
    ).toBe(0);
  });
});

describe("STR-01 unidades, apresentação e validação", () => {
  it("normaliza mm, cm e m; N, kN; N/m e kN/m", async () => {
    const metricCases: readonly Partial<Str01RawInput>[] = [
      {
        forceUnit: "N",
        lengthUnit: "mm",
        pointMagnitude: "10000",
        pointPosition: "3000",
        span: "6000",
      },
      {
        forceUnit: "kN",
        lengthUnit: "cm",
        pointMagnitude: "10",
        pointPosition: "300",
        span: "600",
      },
      {
        forceUnit: "kN",
        lengthUnit: "m",
        pointMagnitude: "10",
        pointPosition: "3",
        span: "6",
      },
    ];
    for (const input of metricCases) {
      const result = await calculate(input);
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.canonical.model.spanMetres).toBe(6);
        expect(result.canonical.extrema.maximumMoment.value).toBe(15_000);
      }
    }

    const udl = await calculate({
      distributedIntensity: "2000",
      distributedLoadUnit: "N/m",
      loadType: "uniform-full",
      span: "10",
    });
    expect(udl.ok).toBe(true);
    if (udl.ok) expect(udl.canonical.extrema.maximumMoment.value).toBe(25_000);
  });

  it("arredonda somente a apresentação", async () => {
    const low = await calculate({
      pointPosition: "2",
      precision: 1,
      span: "7",
    });
    const high = await calculate({
      pointPosition: "2",
      precision: 6,
      span: "7",
    });
    expect(low.ok && high.ok).toBe(true);
    if (!low.ok || !high.ok) return;
    expect(low.canonical.reactions.leftVerticalNewtons).toBe(
      high.canonical.reactions.leftVerticalNewtons,
    );
    expect(low.formatted.reactions[0].value).not.toBe(
      high.formatted.reactions[0].value,
    );
  });

  it.each([
    [{ span: "0" }, "span"],
    [{ pointMagnitude: "-1" }, "pointMagnitude"],
    [{ pointPosition: "7" }, "pointPosition"],
    [
      { loadType: "uniform-full", distributedIntensity: "0" },
      "distributedIntensity",
    ],
    [{ loadType: "uniform-partial", loadStart: "5", loadEnd: "2" }, "loadEnd"],
    [{ loadType: "uniform-partial", loadStart: "-1" }, "loadStart"],
    [{ precision: 9 }, "precision"],
    [{ lengthUnit: "ft" }, undefined],
  ] as const)("rejeita entrada inválida %#", async (overrides, field) => {
    const result = await calculate(overrides);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    if (field)
      expect(result.issues.some((issue) => issue.field === field)).toBe(true);
  });
});

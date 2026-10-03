import { describe, expect, it } from "vitest";

import { flu03Engine } from "@/modules/tools/tools/flu-03/engine";
import {
  flu04Engine,
  interpolatePumpHead,
} from "@/modules/tools/tools/flu-04/engine";
import { freshDefaultFlu04State } from "@/modules/tools/tools/flu-04/model";
import type { Flu04FormState } from "@/modules/tools/tools/flu-04/types";

function laminarState(): Flu04FormState {
  const state = freshDefaultFlu04State();
  return {
    ...state,
    curveFlowUnitId: "m3s",
    curveHeadUnitId: "m",
    elevationDifference: { unitId: "m", value: "0" },
    pressureDifference: { unitId: "pa", value: "0" },
    pumpPoints: [
      { id: "p0", flow: "0", head: "1" },
      { id: "p1", flow: "0.01", head: "0" },
    ],
    sampleCount: 61,
    system: {
      ...state.system,
      accessories: [],
      comparisonEntryIds: [],
      dimensionMode: "manual",
      manualDimensionKind: "inside",
      manualInsideDiameter: { unitId: "m", value: "0.1" },
      manualSumK: "0",
      material: "custom",
      hydraulic: {
        ...state.system.hydraulic,
        density: { unitId: "kgm3", value: "1000" },
        diameter: { unitId: "m", value: "0.1" },
        dynamicViscosity: { unitId: "mpas", value: "100" },
        flow: { unitId: "m3s", value: "0.001" },
        flowInput: "flow",
        fluidPreset: "custom",
        gravity: { unitId: "ms2", value: "9.80665" },
        length: { unitId: "m", value: "10" },
        material: "custom",
        roughness: { unitId: "m", value: "0" },
        viscosityKind: "dynamic",
      },
    },
  };
}

async function run(state: Flu04FormState) {
  const result = await flu04Engine.run(state);
  expect(result.ok, JSON.stringify(result)).toBe(true);
  if (!result.ok) throw new Error(result.issues[0]?.message);
  return result;
}

describe("FLU-04 curva da bomba e interseção", () => {
  it("interpola linearmente, ordena Q e não extrapola", () => {
    const points = [
      { flowCubicMetresPerSecond: 0, headMetres: 10 },
      { flowCubicMetresPerSecond: 1, headMetres: 6 },
      { flowCubicMetresPerSecond: 2, headMetres: 0 },
    ];
    expect(interpolatePumpHead(points, 0.5)).toBe(8);
    expect(interpolatePumpHead(points, 1.5)).toBe(3);
    expect(interpolatePumpHead(points, -0.1)).toBeNull();
    expect(interpolatePumpHead(points, 2.1)).toBeNull();
  });

  it("resolve golden laminar independente por bracket + bisseção", async () => {
    const result = await run(laminarState());
    const point = result.canonical.intersections[0];
    const area = (Math.PI * 0.1 ** 2) / 4;
    const lossSlope = 3.2 / (9.80665 * area);
    const expectedFlow = 1 / (100 + lossSlope);
    const expectedHead = 1 - 100 * expectedFlow;
    expect(result.canonical.status).toBe("single");
    expect(point.flowCubicMetresPerSecond).toBeCloseTo(expectedFlow, 8);
    expect(point.headMetres).toBeCloseTo(expectedHead, 7);
    expect(point.hydraulic?.regime).toBe("laminar");
    expect(result.canonical.iterations).toBeGreaterThan(0);
    expect(result.canonical.evaluationCount).toBeLessThanOrEqual(512);
    expect(
      new Set(
        result.canonical.samples.map(
          (sample) => sample.flowCubicMetresPerSecond,
        ),
      ).size,
    ).toBe(result.canonical.samples.length);
  });

  it("desloca a curva do sistema pela carga geométrica e de pressão com sinal", async () => {
    const geometric = await run({
      ...laminarState(),
      elevationDifference: { unitId: "m", value: "0.2" },
    });
    const pressured = await run({
      ...laminarState(),
      pressureDifference: { unitId: "pa", value: "1961.33" },
    });
    expect(geometric.canonical.staticHeadMetres).toBeCloseTo(0.2, 12);
    expect(pressured.canonical.pressureHeadMetres).toBeCloseTo(0.2, 6);
    expect(
      geometric.canonical.intersections[0].flowCubicMetresPerSecond,
    ).toBeLessThan(
      (await run(laminarState())).canonical.intersections[0]
        .flowCubicMetresPerSecond,
    );
  });

  it("trata explicitamente ausência e múltiplas interseções", async () => {
    const none = await run({
      ...laminarState(),
      elevationDifference: { unitId: "m", value: "2" },
    });
    expect(none.canonical.status).toBe("none");
    expect(none.canonical.intersections).toHaveLength(0);

    const multiple = await run({
      ...laminarState(),
      pumpPoints: [
        { id: "m0", flow: "0", head: "0.5" },
        { id: "m1", flow: "0,003", head: "0,05" },
        { id: "m2", flow: "0,007", head: "0,8" },
        { id: "m3", flow: "0,01", head: "0,05" },
      ],
    });
    expect(multiple.canonical.status).toBe("multiple");
    expect(multiple.canonical.intersections.length).toBeGreaterThanOrEqual(3);
  });

  it("rejeita Q duplicado, curva incompleta e eficiência inválida", async () => {
    const base = laminarState();
    for (const state of [
      { ...base, pumpPoints: [base.pumpPoints[0]] },
      {
        ...base,
        pumpPoints: [
          { id: "a", flow: "1", head: "2" },
          { id: "b", flow: "1", head: "1" },
        ],
      },
      {
        ...base,
        efficiencyPoints: [{ id: "e", flow: "0", efficiencyPercent: "80" }],
      },
    ]) {
      const result = await flu04Engine.run(state);
      expect(result).toMatchObject({ ok: false, stage: "validate" });
    }
  });
});

describe("FLU-04 integração hidráulica e potência", () => {
  it("é numericamente equivalente à execução FLU-03/02 no Q amostrado", async () => {
    const state = laminarState();
    const result = await run(state);
    const sample = result.canonical.samples.find(
      (candidate) => candidate.flowCubicMetresPerSecond === 0.005,
    );
    expect(sample?.hydraulic).toBeTruthy();
    const direct = await flu03Engine.run({
      ...state.system,
      comparisonEntryIds: [],
      hydraulic: {
        ...state.system.hydraulic,
        flow: { unitId: "m3s", value: "0,005" },
        flowInput: "flow",
      },
    });
    expect(direct.ok).toBe(true);
    if (!direct.ok || !sample?.hydraulic) return;
    expect(sample.hydraulic.reynoldsNumber).toBeCloseTo(
      direct.canonical.hydraulic.reynoldsNumber,
      12,
    );
    expect(sample.hydraulic.frictionFactorDarcy).toBeCloseTo(
      direct.canonical.hydraulic.frictionFactorDarcy ?? 0,
      12,
    );
    expect(sample.hydraulic.distributedHeadLossMetres).toBeCloseTo(
      direct.canonical.hydraulic.distributedHeadLossMetres ?? 0,
      12,
    );
    expect(sample.hydraulic.localHeadLossMetres).toBeCloseTo(
      direct.canonical.hydraulic.localHeadLossMetres,
      12,
    );
  });

  it("acessórios elevam hm e reduzem Qop sem alterar o contrato", async () => {
    const without = await run(laminarState());
    const withAccessory = await run({
      ...laminarState(),
      system: { ...laminarState().system, manualSumK: "20" },
    });
    expect(
      withAccessory.canonical.intersections[0].flowCubicMetresPerSecond,
    ).toBeLessThan(without.canonical.intersections[0].flowCubicMetresPerSecond);
    expect(
      withAccessory.canonical.intersections[0].hydraulic?.localHeadLossMetres,
    ).toBeGreaterThan(0);
  });

  it("diâmetro menor desloca a curva e reduz significativamente Qop", async () => {
    const large = await run(laminarState());
    const smallState = laminarState();
    const small = await run({
      ...smallState,
      system: {
        ...smallState.system,
        manualInsideDiameter: { unitId: "m", value: "0.05" },
      },
    });
    expect(
      small.canonical.intersections[0].flowCubicMetresPerSecond,
    ).toBeLessThan(
      large.canonical.intersections[0].flowCubicMetresPerSecond * 0.5,
    );
  });

  it("rugosidade e viscosidade alteram o ponto quando fisicamente aplicáveis", async () => {
    const base = freshDefaultFlu04State();
    const pumpPoints = base.pumpPoints.map((point, index) =>
      index === base.pumpPoints.length - 1 ? { ...point, head: "0" } : point,
    );
    const smooth = await run({
      ...base,
      elevationDifference: { unitId: "m", value: "0" },
      pumpPoints,
    });
    const roughState = freshDefaultFlu04State();
    const rough = await run({
      ...roughState,
      elevationDifference: { unitId: "m", value: "0" },
      pumpPoints,
      system: {
        ...roughState.system,
        dimensionMode: "manual",
        manualDimensionKind: "inside",
        manualInsideDiameter: { unitId: "m", value: "0.1" },
        material: "custom",
        hydraulic: {
          ...roughState.system.hydraulic,
          material: "custom",
          roughness: { unitId: "mm", value: "1" },
        },
      },
    });
    expect(
      rough.canonical.intersections[0].flowCubicMetresPerSecond,
    ).toBeLessThan(smooth.canonical.intersections[0].flowCubicMetresPerSecond);

    const viscousState = laminarState();
    const moreViscous = await run({
      ...viscousState,
      system: {
        ...viscousState.system,
        hydraulic: {
          ...viscousState.system.hydraulic,
          dynamicViscosity: { unitId: "mpas", value: "150" },
        },
      },
    });
    expect(
      moreViscous.canonical.intersections[0].flowCubicMetresPerSecond,
    ).toBeLessThan(
      (await run(laminarState())).canonical.intersections[0]
        .flowCubicMetresPerSecond,
    );
  });

  it("calcula potência hidráulica e eixo apenas com eficiência fornecida", async () => {
    const without = await run(laminarState());
    expect(without.canonical.intersections[0].efficiency).toBeNull();
    expect(without.canonical.intersections[0].shaftPowerWatts).toBeNull();

    const withEfficiency = await run({
      ...laminarState(),
      efficiencyPoints: [
        { id: "e0", flow: "0", efficiencyPercent: "50" },
        { id: "e1", flow: "0.01", efficiencyPercent: "50" },
      ],
    });
    const point = withEfficiency.canonical.intersections[0];
    const expectedHydraulic =
      1000 * 9.80665 * point.flowCubicMetresPerSecond * point.headMetres;
    expect(point.hydraulicPowerWatts).toBeCloseTo(expectedHydraulic, 10);
    expect(point.efficiency).toBeCloseTo(0.5, 12);
    expect(point.shaftPowerWatts).toBeCloseTo(expectedHydraulic / 0.5, 10);
  });

  it("preserva transição FLU-02 sem fator arbitrário", async () => {
    const state = laminarState();
    const result = await run({
      ...state,
      system: {
        ...state.system,
        hydraulic: {
          ...state.system.hydraulic,
          dynamicViscosity: { unitId: "mpas", value: "40" },
        },
      },
    });
    expect(result.canonical.transitionSamples).toBeGreaterThan(0);
    expect(
      result.canonical.samples.some(
        (sample) => sample.transition && sample.systemHeadMetres === null,
      ),
    ).toBe(true);
  });
});

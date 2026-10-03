import { describe, expect, it } from "vitest";

import {
  fluidPropertiesCatalog,
  getFluidProperties,
} from "@/modules/tools/integrations/fluids/fluid-properties";
import { pipeMaterialCatalog } from "@/modules/tools/integrations/fluids/pipe-materials";
import { flu01Engine } from "@/modules/tools/tools/flu-01/engine";
import { freshDefaultFlu01State } from "@/modules/tools/tools/flu-01/model";
import {
  fromFlu01Canonical,
  toFlu01Canonical,
} from "@/modules/tools/tools/flu-01/units";

async function run(state = freshDefaultFlu01State()) {
  const result = await flu01Engine.run(state);
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error(result.issues[0]?.message);
  return result;
}

describe("FLU-01 continuidade", () => {
  it("resolve velocidade por Q e diâmetro interno", async () => {
    const result = await run();
    expect(result.canonical.flowState?.velocityMetresPerSecond).toBeCloseTo(
      1.2732395447351628,
      12,
    );
  });

  it("resolve vazão por diâmetro e velocidade", async () => {
    const state = freshDefaultFlu01State();
    const result = await run({
      ...state,
      continuityUnknown: "flow",
      velocity: { value: "2", unitId: "ms" },
    });
    expect(result.canonical.flowState?.flowCubicMetresPerSecond).toBeCloseTo(
      0.015707963267948967,
      14,
    );
  });

  it("resolve diâmetro por Q e velocidade", async () => {
    const state = freshDefaultFlu01State();
    const result = await run({
      ...state,
      continuityUnknown: "diameter",
      velocity: { value: "2", unitId: "ms" },
    });
    expect(result.canonical.flowState?.diameterMetres).toBeCloseTo(
      0.07978845608028654,
      14,
    );
    expect(result.formatted.primary.text).toContain("mm");
  });

  it("resolve área por Q e velocidade", async () => {
    const state = freshDefaultFlu01State();
    const result = await run({
      ...state,
      continuityUnknown: "area",
      velocity: { value: "2", unitId: "ms" },
    });
    expect(result.canonical.flowState?.areaSquareMetres).toBeCloseTo(0.005, 14);
  });

  it("usa área conhecida sem presumir circularidade", async () => {
    const state = freshDefaultFlu01State();
    const result = await run({
      ...state,
      continuityUnknown: "flow",
      geometryKind: "area",
      area: { value: "200", unitId: "cm2" },
      velocity: { value: "1,5", unitId: "ms" },
    });
    expect(result.canonical.flowState?.flowCubicMetresPerSecond).toBeCloseTo(
      0.03,
      14,
    );
    expect(result.canonical.flowState?.diameterMetres).toBeUndefined();
  });

  it("converte L/s e m³/h sem arredondamento intermediário", () => {
    expect(
      fromFlu01Canonical("flow", toFlu01Canonical("flow", 1, "ls"), "m3h"),
    ).toBeCloseTo(3.6, 14);
  });

  it("converte velocidade, comprimento e área", () => {
    expect(toFlu01Canonical("velocity", 36, "kmh")).toBe(10);
    expect(toFlu01Canonical("length", 100, "mm")).toBe(0.1);
    expect(toFlu01Canonical("area", 10_000, "mm2")).toBe(0.01);
  });
});

describe("FLU-01 vazão mássica", () => {
  it("calcula ṁ da água por vazão volumétrica", async () => {
    const state = freshDefaultFlu01State();
    const result = await run({
      ...state,
      mode: "mass-flow",
      massFlowUnknown: "mass-flow",
    });
    expect(result.canonical.massFlowKilogramsPerSecond).toBeCloseTo(9.982, 12);
  });

  it("usa massa específica personalizada", async () => {
    const state = freshDefaultFlu01State();
    const result = await run({
      ...state,
      mode: "mass-flow",
      fluidPreset: "custom",
      density: { value: "850", unitId: "kgm3" },
      flow: { value: "2", unitId: "ls" },
    });
    expect(result.canonical.massFlowKilogramsPerSecond).toBeCloseTo(1.7, 12);
  });

  it("resolve vazão volumétrica", async () => {
    const state = freshDefaultFlu01State();
    const result = await run({
      ...state,
      mode: "mass-flow",
      massFlowUnknown: "volume-flow",
      massFlow: { value: "3600", unitId: "kgh" },
    });
    expect(result.canonical.volumeFlowCubicMetresPerSecond).toBeCloseTo(
      1 / 998.2,
      14,
    );
  });

  it("resolve massa específica", async () => {
    const state = freshDefaultFlu01State();
    const result = await run({
      ...state,
      mode: "mass-flow",
      massFlowUnknown: "density",
      fluidPreset: "custom",
      massFlow: { value: "2", unitId: "kgs" },
      flow: { value: "2", unitId: "ls" },
    });
    expect(result.canonical.densityKilogramsPerCubicMetre).toBeCloseTo(
      1000,
      12,
    );
  });

  it("converte densidade e vazão mássica", () => {
    expect(toFlu01Canonical("density", 1, "gcm3")).toBe(1000);
    expect(toFlu01Canonical("mass-flow", 3600, "kgh")).toBe(1);
  });
});

describe("FLU-01 pressão e carga", () => {
  it("calcula pressão para 10 m de água", async () => {
    const state = freshDefaultFlu01State();
    const result = await run({ ...state, mode: "pressure-head" });
    expect(result.canonical.pressurePascals).toBeCloseTo(97889.9803, 8);
  });

  it("calcula pressão para outra massa específica", async () => {
    const state = freshDefaultFlu01State();
    const result = await run({
      ...state,
      mode: "pressure-head",
      fluidPreset: "custom",
      density: { value: "850", unitId: "kgm3" },
      head: { value: "5", unitId: "m" },
    });
    expect(result.canonical.pressurePascals).toBeCloseTo(41678.2625, 8);
  });

  it("resolve altura a partir de pressão", async () => {
    const state = freshDefaultFlu01State();
    const result = await run({
      ...state,
      mode: "pressure-head",
      pressureHeadUnknown: "head",
      pressure: { value: "97889,9803", unitId: "pa" },
    });
    expect(result.canonical.headMetres).toBeCloseTo(10, 12);
  });

  it("resolve massa específica", async () => {
    const state = freshDefaultFlu01State();
    const result = await run({
      ...state,
      mode: "pressure-head",
      pressureHeadUnknown: "density",
      fluidPreset: "custom",
      pressure: { value: "98100", unitId: "pa" },
      head: { value: "10", unitId: "m" },
      gravity: { value: "9,81", unitId: "ms2" },
    });
    expect(result.canonical.densityKilogramsPerCubicMetre).toBeCloseTo(
      1000,
      12,
    );
  });

  it("respeita gravidade local explícita", async () => {
    const state = freshDefaultFlu01State();
    const result = await run({
      ...state,
      mode: "pressure-head",
      gravity: { value: "9,8", unitId: "ms2" },
    });
    expect(result.canonical.pressurePascals).toBeCloseTo(97823.6, 8);
  });

  it("converte pressão sem tratar m.c.a. como unidade fixa", () => {
    expect(fromFlu01Canonical("pressure", 100_000, "bar")).toBe(1);
    expect(fromFlu01Canonical("pressure", 98_066.5, "kgfcm2")).toBe(1);
  });
});

describe("FLU-01 propriedades, limites e preparação", () => {
  it("mantém presets em pontos de referência documentados", () => {
    expect(
      getFluidProperties("water").densityKilogramsPerCubicMetre,
    ).toMatchObject({ value: 998.2, referenceTemperatureCelsius: 20 });
    expect(
      getFluidProperties("air-dry").densityKilogramsPerCubicMetre
        .referencePressureKilopascals,
    ).toBe(101.325);
    expect(
      getFluidProperties("ethylene-glycol").dynamicViscosityPascalSeconds
        ?.referenceTemperatureCelsius,
    ).toBe(25);
    expect(fluidPropertiesCatalog).toHaveLength(3);
  });

  it("prepara materiais e rugosidade sem solver de perda", () => {
    expect(pipeMaterialCatalog).toHaveLength(11);
    expect(pipeMaterialCatalog.map((item) => item.id)).toEqual(
      expect.arrayContaining([
        "pvc",
        "cpvc",
        "hdpe",
        "ppr",
        "copper",
        "carbon-steel",
        "galvanized-steel",
        "stainless-steel",
        "cast-iron",
        "ductile-iron",
        "concrete",
      ]),
    );
  });

  it("recusa zero sem corromper o pipeline", async () => {
    const state = freshDefaultFlu01State();
    const result = await flu01Engine.run({
      ...state,
      flow: { value: "0", unitId: "ls" },
    });
    expect(result).toMatchObject({ ok: false, stage: "validate" });
  });

  it("recusa valor negativo", async () => {
    const state = freshDefaultFlu01State();
    const result = await flu01Engine.run({
      ...state,
      diameter: { value: "-10", unitId: "mm" },
    });
    expect(result).toMatchObject({ ok: false, stage: "validate" });
  });

  it("recusa unidade dimensionalmente incompatível", async () => {
    const state = freshDefaultFlu01State();
    const result = await flu01Engine.run({
      ...state,
      flow: { value: "10", unitId: "kpa" },
    });
    expect(result).toMatchObject({ ok: false, stage: "normalize" });
  });

  it("recusa precisão fora do contrato", async () => {
    const result = await flu01Engine.run({
      ...freshDefaultFlu01State(),
      precision: 9,
    });
    expect(result).toMatchObject({ ok: false, stage: "validate" });
  });
});

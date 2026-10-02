import { describe, expect, it } from "vitest";

import {
  COLEBROOK_MAX_ITERATIONS,
  COLEBROOK_TOLERANCE,
  flu02Engine,
  solveColebrookDarcy,
} from "@/modules/tools/tools/flu-02/engine";
import {
  freshDefaultFlu02State,
  withFlu02FluidPreset,
  withFlu02Material,
} from "@/modules/tools/tools/flu-02/model";
import type { Flu02FormState } from "@/modules/tools/tools/flu-02/types";

async function run(state = freshDefaultFlu02State()) {
  const result = await flu02Engine.run(state);
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error(result.issues[0]?.message);
  return result;
}

function customState(overrides: Partial<Flu02FormState> = {}) {
  return {
    ...freshDefaultFlu02State(),
    fluidPreset: "custom" as const,
    density: { value: "1000", unitId: "kgm3" },
    dynamicViscosity: { value: "1", unitId: "mpas" },
    viscosityKind: "dynamic" as const,
    material: "custom" as const,
    ...overrides,
  };
}

describe("FLU-02 Reynolds e regimes", () => {
  it("resolve caso laminar independente com f = 64/Re", async () => {
    const result = await run(
      customState({
        flowInput: "velocity",
        velocity: { value: "0,02", unitId: "ms" },
        diameter: { value: "50", unitId: "mm" },
        roughness: { value: "0", unitId: "mm" },
      }),
    );
    expect(result.canonical.reynoldsNumber).toBeCloseTo(1_000, 12);
    expect(result.canonical.regime).toBe("laminar");
    expect(result.canonical.frictionFactorDarcy).toBeCloseTo(0.064, 14);
    expect(result.canonical.frictionMethod).toBe("64/Re");
  });

  it("não inventa fator exato no regime transitório", async () => {
    const result = await run(
      customState({
        flowInput: "velocity",
        velocity: { value: "0,03", unitId: "ms" },
        diameter: { value: "100", unitId: "mm" },
        roughness: { value: "0,01", unitId: "mm" },
      }),
    );
    expect(result.canonical.reynoldsNumber).toBeCloseTo(3_000, 12);
    expect(result.canonical.regime).toBe("transition");
    expect(result.canonical.frictionFactorDarcy).toBeNull();
    expect(result.canonical.distributedHeadLossMetres).toBeNull();
    expect(result.canonical.totalHeadLossMetres).toBeNull();
    expect(result.warnings[0]?.message).toContain("transitório");
  });

  it("resolve tubo hidraulicamente liso por Colebrook-White", () => {
    const result = solveColebrookDarcy(100_000, 0);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.factor).toBeCloseTo(0.017989773084273845, 12);
    expect(result.iterations).toBeLessThanOrEqual(COLEBROOK_MAX_ITERATIONS);
  });

  it("resolve caso turbulento rugoso contra referência numérica", () => {
    const result = solveColebrookDarcy(100_000, 0.001);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.factor).toBeCloseTo(0.022174535944515086, 12);
  });

  it("converge em caso fortemente rugoso", () => {
    const result = solveColebrookDarcy(1_000_000, 0.01);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.factor).toBeCloseTo(0.0379647418761602, 12);
  });

  it("falha de forma segura quando a iteração não pode ser executada", () => {
    expect(
      solveColebrookDarcy(100_000, 0.001, { maximumIterations: 0 }),
    ).toMatchObject({ ok: false });
    expect(COLEBROOK_TOLERANCE).toBe(1e-12);
  });
});

describe("FLU-02 continuidade e propriedades", () => {
  it("reutiliza Q + D para obter velocidade média", async () => {
    const result = await run();
    expect(result.canonical.areaSquareMetres).toBeCloseTo(
      0.007853981633974483,
      14,
    );
    expect(result.canonical.velocityMetresPerSecond).toBeCloseTo(
      1.2732395447351628,
      12,
    );
  });

  it("usa velocidade direta para obter Q sem recálculo divergente", async () => {
    const result = await run(
      customState({
        flowInput: "velocity",
        velocity: { value: "2", unitId: "ms" },
        diameter: { value: "100", unitId: "mm" },
        roughness: { value: "0,1", unitId: "mm" },
      }),
    );
    expect(result.canonical.flowCubicMetresPerSecond).toBeCloseTo(
      0.015707963267948967,
      14,
    );
  });

  it("produz o mesmo Reynolds com μ e ν equivalentes", async () => {
    const dynamic = await run(
      customState({
        flowInput: "velocity",
        velocity: { value: "1", unitId: "ms" },
        diameter: { value: "100", unitId: "mm" },
      }),
    );
    const kinematic = await run(
      customState({
        flowInput: "velocity",
        velocity: { value: "1", unitId: "ms" },
        diameter: { value: "100", unitId: "mm" },
        viscosityKind: "kinematic",
        kinematicViscosity: { value: "1", unitId: "cst" },
      }),
    );
    expect(dynamic.canonical.reynoldsNumber).toBeCloseTo(100_000, 12);
    expect(kinematic.canonical.reynoldsNumber).toBeCloseTo(100_000, 12);
  });

  it("preserva os três presets e suas viscosidades de referência", async () => {
    for (const preset of ["water", "air-dry", "ethylene-glycol"] as const) {
      const state = withFlu02FluidPreset(freshDefaultFlu02State(), preset);
      const result = await run(state);
      expect(result.canonical.densityKilogramsPerCubicMetre).toBeGreaterThan(0);
      expect(result.canonical.dynamicViscosityPascalSeconds).toBeGreaterThan(0);
    }
  });
});

describe("FLU-02 Darcy-Weisbach e perdas localizadas", () => {
  it("calcula hf, hm, perda total, gradiente e Δp sem arredondamento intermediário", async () => {
    const result = await run(
      customState({
        flowInput: "velocity",
        velocity: { value: "2", unitId: "ms" },
        diameter: { value: "100", unitId: "mm" },
        length: { value: "10", unitId: "m" },
        roughness: { value: "0,1", unitId: "mm" },
        localLossCoefficient: "2,5",
      }),
    );
    expect(result.canonical.reynoldsNumber).toBeCloseTo(200_000, 12);
    expect(result.canonical.distributedHeadLossMetres).toBeCloseTo(
      0.42896628091414846,
      10,
    );
    expect(result.canonical.localHeadLossMetres).toBeCloseTo(
      0.5098581064889641,
      12,
    );
    expect(result.canonical.totalHeadLossMetres).toBeCloseTo(
      0.9388243874031126,
      10,
    );
    expect(result.canonical.pressureDropPascals).toBeCloseTo(
      9206.722178726734,
      7,
    );
    expect(result.canonical.headLossGradient).toBeCloseTo(
      0.04289662809141485,
      10,
    );
  });

  it("mantém perda localizada independente do fator distribuído", async () => {
    const first = await run(
      customState({
        flowInput: "velocity",
        velocity: { value: "2", unitId: "ms" },
        roughness: { value: "0", unitId: "mm" },
        localLossCoefficient: "3",
      }),
    );
    const second = await run({
      ...customState({
        flowInput: "velocity",
        velocity: { value: "2", unitId: "ms" },
        roughness: { value: "1", unitId: "mm" },
        localLossCoefficient: "3",
      }),
    });
    expect(second.canonical.localHeadLossMetres).toBeCloseTo(
      first.canonical.localHeadLossMetres,
      14,
    );
    expect(second.canonical.distributedHeadLossMetres).toBeGreaterThan(
      first.canonical.distributedHeadLossMetres ?? 0,
    );
  });

  it("faz material e rugosidade alterarem o solver FLU-02", async () => {
    const pvc = await run(withFlu02Material(freshDefaultFlu02State(), "pvc"));
    const iron = await run(
      withFlu02Material(freshDefaultFlu02State(), "cast-iron"),
    );
    expect(iron.canonical.relativeRoughness).toBeGreaterThan(
      pvc.canonical.relativeRoughness,
    );
    expect(iron.canonical.frictionFactorDarcy ?? 0).toBeGreaterThan(
      pvc.canonical.frictionFactorDarcy ?? 0,
    );
    expect(iron.canonical.distributedHeadLossMetres ?? 0).toBeGreaterThan(
      pvc.canonical.distributedHeadLossMetres ?? 0,
    );
  });
});

describe("FLU-02 validação e segurança numérica", () => {
  it("recusa zero e negativo em grandezas físicas", async () => {
    const zero = await flu02Engine.run({
      ...freshDefaultFlu02State(),
      diameter: { value: "0", unitId: "mm" },
    });
    const negative = await flu02Engine.run({
      ...freshDefaultFlu02State(),
      length: { value: "-1", unitId: "m" },
    });
    expect(zero).toMatchObject({ ok: false, stage: "validate" });
    expect(negative).toMatchObject({ ok: false, stage: "validate" });
  });

  it("recusa K negativo e rugosidade maior que o diâmetro", async () => {
    const invalidK = await flu02Engine.run({
      ...freshDefaultFlu02State(),
      localLossCoefficient: "-1",
    });
    const invalidRoughness = await flu02Engine.run({
      ...freshDefaultFlu02State(),
      roughness: { value: "100", unitId: "mm" },
    });
    expect(invalidK).toMatchObject({ ok: false, stage: "validate" });
    expect(invalidRoughness).toMatchObject({ ok: false, stage: "validate" });
  });

  it("recusa unidade dimensionalmente incompatível", async () => {
    const result = await flu02Engine.run({
      ...freshDefaultFlu02State(),
      flow: { value: "10", unitId: "kpa" },
    });
    expect(result).toMatchObject({ ok: false, stage: "normalize" });
  });

  it("não expõe NaN ou Infinity na apresentação", async () => {
    const result = await run();
    expect(JSON.stringify(result.formatted)).not.toMatch(/NaN|Infinity/);
  });
});

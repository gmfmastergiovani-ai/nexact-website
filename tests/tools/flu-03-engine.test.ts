import { describe, expect, it } from "vitest";

import { getMinorLoss } from "@/modules/tools/integrations/fluids/minor-losses";
import {
  getPipeDimension,
  pipeDimensionCatalog,
} from "@/modules/tools/integrations/fluids/pipe-dimensions";
import { flu02Engine } from "@/modules/tools/tools/flu-02/engine";
import { flu03Engine } from "@/modules/tools/tools/flu-03/engine";
import {
  createFlu03Accessory,
  freshDefaultFlu03State,
  withFlu03Material,
} from "@/modules/tools/tools/flu-03/model";
import type { Flu03FormState } from "@/modules/tools/tools/flu-03/types";

async function run(state: Flu03FormState) {
  const result = await flu03Engine.run(state);
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error(result.issues[0]?.message);
  return result;
}

describe("FLU-03 catálogo dimensional e geometria", () => {
  it("mantém catálogo versionado com Schedule, DR, OD, parede, ID e proveniência", () => {
    expect(pipeDimensionCatalog.length).toBeGreaterThanOrEqual(30);
    expect(
      new Set(pipeDimensionCatalog.map((entry) => entry.familyId)),
    ).toEqual(new Set(["pvc-schedule-40", "steel-a53", "hdpe-pe4710-ips"]));
    expect(
      pipeDimensionCatalog.every(
        (entry) =>
          entry.sourceUrl.startsWith("https://") &&
          entry.sourceEdition &&
          entry.standardLabel &&
          entry.unit === "mm" &&
          entry.outsideDiameterMillimetres > 0 &&
          entry.wallThicknessMillimetres > 0 &&
          entry.insideDiameterMillimetres > 0,
      ),
    ).toBe(true);
  });

  it("calcula ID = OD - 2t para PVC Schedule 40", () => {
    const entry = getPipeDimension("pvc-sch40-5");
    expect(entry?.nominalLabel).toBe('2"');
    expect(entry?.outsideDiameterMillimetres).toBeCloseTo(60.325, 12);
    expect(entry?.wallThicknessMillimetres).toBeCloseTo(3.9116, 12);
    expect(entry?.insideDiameterMillimetres).toBeCloseTo(52.5018, 12);
  });

  it("preserva combinações conhecidas de NPS/DN/Schedule", () => {
    const schedule40 = getPipeDimension("steel-a53-sch40-2");
    const schedule80 = getPipeDimension("steel-a53-sch80-2");
    expect(schedule40).toMatchObject({
      nominalLabel: '1" / DN 25',
      seriesLabel: "Schedule 40",
    });
    expect(schedule40?.insideDiameterMillimetres).toBeCloseTo(26.6446, 12);
    expect(schedule80?.insideDiameterMillimetres).toBeCloseTo(24.3078, 12);
  });

  it("preserva o ID médio documentado para HDPE IPS DR 11 e DR 13,5", () => {
    expect(getPipeDimension("hdpe-ips-dr11-2")).toMatchObject({
      nominalLabel: '2"',
      seriesLabel: "DR 11",
      insideDiameterMillimetres: 48.6918,
    });
    const dr135 = getPipeDimension("hdpe-ips-dr135-2");
    expect(dr135?.seriesLabel).toBe("DR 13,5");
    expect(dr135?.insideDiameterMillimetres).toBeCloseTo(50.8508, 12);
  });

  it("normaliza unidades no modo OD + parede", async () => {
    const state = freshDefaultFlu03State();
    const result = await run({
      ...state,
      comparisonEntryIds: [],
      dimensionMode: "manual",
      manualDimensionKind: "outside-wall",
      manualOutsideDiameter: { value: "11", unitId: "cm" },
      manualWallThickness: { value: "5", unitId: "mm" },
    });
    expect(result.canonical.dimension.insideDiameterMetres).toBeCloseTo(
      0.1,
      12,
    );
  });

  it("aceita ID direto e rejeita ID não positivo ou parede impossível", async () => {
    const state = freshDefaultFlu03State();
    const direct = await run({
      ...state,
      comparisonEntryIds: [],
      dimensionMode: "manual",
      manualDimensionKind: "inside",
      manualInsideDiameter: { value: "80", unitId: "mm" },
    });
    expect(direct.canonical.dimension.insideDiameterMetres).toBeCloseTo(
      0.08,
      12,
    );

    for (const invalid of [
      {
        ...state,
        comparisonEntryIds: [],
        dimensionMode: "manual" as const,
        manualDimensionKind: "inside" as const,
        manualInsideDiameter: { value: "0", unitId: "mm" },
      },
      {
        ...state,
        comparisonEntryIds: [],
        dimensionMode: "manual" as const,
        manualDimensionKind: "outside-wall" as const,
        manualOutsideDiameter: { value: "10", unitId: "mm" },
        manualWallThickness: { value: "5", unitId: "mm" },
      },
    ]) {
      const result = await flu03Engine.run(invalid);
      expect(result).toMatchObject({ ok: false, stage: "validate" });
    }
  });

  it("rejeita seleção catalogada incompatível com o material", async () => {
    const state = freshDefaultFlu03State();
    const result = await flu03Engine.run({
      ...state,
      material: "hdpe",
    });
    expect(result).toMatchObject({ ok: false, stage: "validate" });
  });
});

describe("FLU-03 integração FLU-01/02", () => {
  it("entrega o ID selecionado à engine FLU-02 sem solver divergente", async () => {
    const state = freshDefaultFlu03State();
    const result = await run({ ...state, comparisonEntryIds: [] });
    const selected = getPipeDimension(state.catalogEntryId);
    expect(result.canonical.hydraulic.diameterMetres).toBeCloseTo(
      (selected?.insideDiameterMillimetres ?? 0) / 1_000,
      12,
    );

    const direct = await flu02Engine.run({
      ...state.hydraulic,
      diameter: {
        value: String((selected?.insideDiameterMillimetres ?? 0) / 1_000),
        unitId: "m",
      },
      localLossCoefficient: "0",
      material: state.material,
    });
    expect(direct.ok).toBe(true);
    if (!direct.ok) return;
    expect(result.canonical.hydraulic.reynoldsNumber).toBeCloseTo(
      direct.canonical.reynoldsNumber,
      12,
    );
    expect(result.canonical.hydraulic.distributedHeadLossMetres).toBeCloseTo(
      direct.canonical.distributedHeadLossMetres ?? 0,
      12,
    );
    expect(result.canonical.segment).toMatchObject({
      flowCubicMetresPerSecond:
        result.canonical.hydraulic.flowCubicMetresPerSecond,
      insideDiameterMetres: result.canonical.dimension.insideDiameterMetres,
      lengthMetres: result.canonical.hydraulic.lengthMetres,
      sumK: 0,
    });
  });

  it("faz velocidade, Reynolds e perda responderem ao ID", async () => {
    const state = {
      ...freshDefaultFlu03State(),
      comparisonEntryIds: [],
      dimensionMode: "manual" as const,
      manualDimensionKind: "inside" as const,
    };
    const small = await run({
      ...state,
      manualInsideDiameter: { value: "50", unitId: "mm" },
    });
    const large = await run({
      ...state,
      manualInsideDiameter: { value: "100", unitId: "mm" },
    });
    expect(small.canonical.hydraulic.velocityMetresPerSecond).toBeGreaterThan(
      large.canonical.hydraulic.velocityMetresPerSecond,
    );
    expect(small.canonical.hydraulic.reynoldsNumber).toBeGreaterThan(
      large.canonical.hydraulic.reynoldsNumber,
    );
    expect(
      small.canonical.hydraulic.distributedHeadLossMetres ?? 0,
    ).toBeGreaterThan(large.canonical.hydraulic.distributedHeadLossMetres ?? 0);
  });

  it("faz rugosidade alterar Darcy/perda no regime turbulento", async () => {
    const base = {
      ...freshDefaultFlu03State(),
      comparisonEntryIds: [],
      dimensionMode: "manual" as const,
      manualDimensionKind: "inside" as const,
      manualInsideDiameter: { value: "100", unitId: "mm" },
    };
    const smooth = await run(withFlu03Material(base, "pvc"));
    const rough = await run(withFlu03Material(base, "galvanized-steel"));
    expect(rough.canonical.hydraulic.frictionFactorDarcy ?? 0).toBeGreaterThan(
      smooth.canonical.hydraulic.frictionFactorDarcy ?? 0,
    );
    expect(
      rough.canonical.hydraulic.distributedHeadLossMetres ?? 0,
    ).toBeGreaterThan(
      smooth.canonical.hydraulic.distributedHeadLossMetres ?? 0,
    );
  });
});

describe("FLU-03 acessórios e comparação", () => {
  it("soma um e múltiplos acessórios por quantidade", async () => {
    const state = freshDefaultFlu03State();
    const elbow = { ...createFlu03Accessory(), quantity: "2" };
    const exit = {
      ...createFlu03Accessory(),
      catalogId: "exit",
      quantity: "1",
    };
    const result = await run({
      ...state,
      accessories: [elbow, exit],
      comparisonEntryIds: [],
    });
    expect(getMinorLoss("elbow-long")?.k).toBe(0.6);
    expect(result.canonical.sumK).toBeCloseTo(2.2, 12);
    expect(result.canonical.accessories).toHaveLength(2);
    expect(result.canonical.hydraulic.localHeadLossMetres).toBeGreaterThan(0);
  });

  it("aceita K manual e edição/remoção não corrompe o estado", async () => {
    const state = freshDefaultFlu03State();
    const manual = {
      ...createFlu03Accessory(),
      catalogId: "manual" as const,
      manualK: "1,25",
      manualLabel: "Redução documentada no projeto",
      quantity: "3",
    };
    const added = await run({
      ...state,
      accessories: [manual],
      comparisonEntryIds: [],
    });
    expect(added.canonical.sumK).toBeCloseTo(3.75, 12);

    const edited = await run({
      ...state,
      accessories: [{ ...manual, quantity: "2" }],
      comparisonEntryIds: [],
    });
    expect(edited.canonical.sumK).toBeCloseTo(2.5, 12);

    const removed = await run({
      ...state,
      accessories: [],
      comparisonEntryIds: [],
    });
    expect(removed.canonical.sumK).toBe(0);
    expect(removed.canonical.hydraulic.localHeadLossMetres).toBe(0);
  });

  it("soma ΣK manual adicional sem inventar um acessório", async () => {
    const result = await run({
      ...freshDefaultFlu03State(),
      accessories: [],
      comparisonEntryIds: [],
      manualSumK: "2,75",
    });
    expect(result.canonical.manualSumK).toBeCloseTo(2.75, 12);
    expect(result.canonical.sumK).toBeCloseTo(2.75, 12);
    expect(result.canonical.accessories).toHaveLength(0);
    expect(result.canonical.hydraulic.localHeadLossMetres).toBeGreaterThan(0);
  });

  it("acessório altera hm/total, mas não hf", async () => {
    const state = { ...freshDefaultFlu03State(), comparisonEntryIds: [] };
    const without = await run(state);
    const withAccessory = await run({
      ...state,
      accessories: [createFlu03Accessory()],
    });
    expect(
      withAccessory.canonical.hydraulic.distributedHeadLossMetres,
    ).toBeCloseTo(
      without.canonical.hydraulic.distributedHeadLossMetres ?? 0,
      12,
    );
    expect(
      withAccessory.canonical.hydraulic.localHeadLossMetres,
    ).toBeGreaterThan(without.canonical.hydraulic.localHeadLossMetres);
    expect(
      withAccessory.canonical.hydraulic.totalHeadLossMetres ?? 0,
    ).toBeGreaterThan(without.canonical.hydraulic.totalHeadLossMetres ?? 0);
  });

  it("compara somente alternativas da mesma família sem ranking", async () => {
    const result = await run(freshDefaultFlu03State());
    expect(result.canonical.comparisons).toHaveLength(2);
    expect(
      result.canonical.comparisons.every(
        ({ dimension }) => dimension.familyId === "pvc-schedule-40",
      ),
    ).toBe(true);
  });
});

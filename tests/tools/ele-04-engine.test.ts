import { describe, expect, it } from "vitest";

import { calculateCurrentFromActivePower } from "@/modules/tools/integrations/electrical/current";
import { ele04Engine } from "@/modules/tools/tools/ele-04/engine";
import { freshDefaultEle04State } from "@/modules/tools/tools/ele-04/model";
import type { Ele04RawInput } from "@/modules/tools/tools/ele-04/types";
import { calculateResistiveVoltageDrop } from "@/modules/tools/tools/ele-03/physics";

function input(overrides: Partial<Ele04RawInput> = {}): Ele04RawInput {
  return { ...freshDefaultEle04State(), ...overrides };
}

async function run(overrides: Partial<Ele04RawInput> = {}) {
  const result = await ele04Engine.run(input(overrides));
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error(JSON.stringify(result.issues));
  return result.canonical;
}

describe("ELE-04 seleção por critérios suportados", () => {
  it("seleciona exatamente 2,5 mm² quando 1,5 mm² falha", async () => {
    const result = await run();
    expect(result.selection?.sectionSquareMillimetres).toBe(2.5);
    expect(
      result.candidates.find(
        (candidate) => candidate.sectionSquareMillimetres === 1.5,
      ),
    ).toMatchObject({
      meetsSupportedCriteria: false,
      voltageDropState: "FAIL",
    });
    expect(result.selection?.voltageDropState).toBe("PASS");
  });

  it("reutiliza exatamente o solver ELE-03 para a seção selecionada", async () => {
    const result = await run();
    const expected = calculateResistiveVoltageDrop({
      currentAmperes: 16,
      lengthMetres: 30,
      material: "copper",
      nominalVoltageVolts: 230,
      powerFactor: 0.9,
      sectionSquareMillimetres: 2.5,
      system: "single-phase",
      temperatureCelsius: 20,
    });
    expect(result.selection).toMatchObject(expected);
  });

  it("seleciona seção maior para alumínio nas mesmas condições", async () => {
    const copper = await run({ material: "copper" });
    const aluminum = await run({ material: "aluminum" });
    expect(copper.selection?.sectionSquareMillimetres).toBe(2.5);
    expect(aluminum.selection?.sectionSquareMillimetres).toBe(4);
    expect(aluminum.selection!.voltageDropVolts).toBeGreaterThan(
      copper.selection!.voltageDropVolts,
    );
  });

  it("aumenta a seção candidata quando a temperatura resistiva sobe", async () => {
    const reference = await run({ temperatureCelsius: "20" });
    const hot = await run({ temperatureCelsius: "80" });
    expect(reference.selection?.sectionSquareMillimetres).toBe(2.5);
    expect(hot.selection?.sectionSquareMillimetres).toBe(4);
  });

  it("cobre corrente contínua sem fator de potência", async () => {
    const result = await run({
      current: { unitId: "a", value: "10" },
      length: { unitId: "m", value: "20" },
      maximumVoltageDropPercent: "5",
      system: "dc",
      voltage: { unitId: "v", value: "24" },
    });
    expect(result.selection?.sectionSquareMillimetres).toBe(6);
    expect(result.powerFactor).toBe(1);
  });

  it("cobre CA trifásica equilibrada", async () => {
    const result = await run({
      current: { unitId: "a", value: "32" },
      length: { unitId: "m", value: "25" },
      maximumVoltageDropPercent: "1",
      system: "three-phase-balanced",
      voltage: { unitId: "v", value: "400" },
    });
    expect(result.selection?.sectionSquareMillimetres).toBe(6);
  });

  it("deriva corrente pelo contrato compartilhado ELE-02", async () => {
    const result = await run({
      activePower: { unitId: "kw", value: "3,3" },
      currentSource: "active-power",
      powerFactor: "0,9",
      voltage: { unitId: "v", value: "230" },
    });
    expect(result.currentCalculated).toBe(true);
    expect(result.currentAmperes).toBeCloseTo(
      calculateCurrentFromActivePower({
        activePowerWatts: 3300,
        powerFactor: 0.9,
        system: "single-phase",
        voltageVolts: 230,
      }),
      12,
    );
  });

  it("responde de forma monotônica a um limite de queda mais rígido", async () => {
    const permissive = await run({ maximumVoltageDropPercent: "5" });
    const strict = await run({ maximumVoltageDropPercent: "1" });
    expect(permissive.selection?.sectionSquareMillimetres).toBe(1.5);
    expect(strict.selection?.sectionSquareMillimetres).toBe(10);
  });

  it("retorna ausência explícita quando nenhuma seção cadastrada atende", async () => {
    const result = await run({
      current: { unitId: "a", value: "1000" },
      length: { unitId: "km", value: "1" },
      maximumVoltageDropPercent: "1",
      system: "dc",
      voltage: { unitId: "v", value: "12" },
    });
    expect(result.selection).toBeUndefined();
    expect(result.overallAssessment).toBe("NO_REGISTERED_SECTION");
    expect(result.verificationMatrix[0]).toMatchObject({ state: "FAIL" });
  });

  it("respeita seção mínima maior que a calculada por queda", async () => {
    const result = await run({ minimumSectionSquareMillimetres: "6" });
    expect(result.selection?.sectionSquareMillimetres).toBe(6);
    expect(result.selection?.minimumSectionState).toBe("PASS");
  });

  it("analisa seção manual sem cadastrá-la ou substituir a seleção", async () => {
    const result = await run({ manualSectionSquareMillimetres: "3" });
    expect(result.selection?.sectionSquareMillimetres).toBe(2.5);
    expect(result.manualAnalysis).toMatchObject({
      registeredCommercial: false,
      sectionSquareMillimetres: 3,
      source: "manual",
    });
  });

  it("mantém ampacidade, método/agrupamento, curto-circuito e proteção como NOT_CHECKED", async () => {
    const result = await run();
    expect(result.verificationMatrix).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: "ampacity", state: "NOT_CHECKED" }),
        expect.objectContaining({
          id: "installation-method",
          state: "NOT_CHECKED",
        }),
        expect.objectContaining({ id: "short-circuit", state: "NOT_CHECKED" }),
        expect.objectContaining({ id: "protection", state: "NOT_CHECKED" }),
      ]),
    );
    expect(result.allCriteriaVerified).toBe(false);
    expect(result.fullConformity).toBe(false);
  });
});

describe("ELE-04 validação conservadora", () => {
  it.each([
    ["limite zero", { maximumVoltageDropPercent: "0" }],
    ["limite acima de 100%", { maximumVoltageDropPercent: "101" }],
    ["seção manual negativa", { manualSectionSquareMillimetres: "-1" }],
    ["temperatura fora do modelo", { temperatureCelsius: "101" }],
    ["fator de potência inválido", { powerFactor: "0" }],
  ])("rejeita %s", async (_label, overrides) => {
    expect(await ele04Engine.run(input(overrides))).toMatchObject({
      ok: false,
    });
  });

  it("não expõe NaN ou Infinity", async () => {
    const result = await ele04Engine.run(input());
    expect(result.ok).toBe(true);
    expect(JSON.stringify(result)).not.toMatch(/NaN|Infinity/);
  });
});

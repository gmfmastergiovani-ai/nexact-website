import { describe, expect, it } from "vitest";

import { calculateCurrentFromActivePower } from "@/modules/tools/integrations/electrical/current";
import { ele03Engine } from "@/modules/tools/tools/ele-03/engine";
import { calculateResistiveVoltageDrop } from "@/modules/tools/tools/ele-03/physics";
import type { Ele03RawInput } from "@/modules/tools/tools/ele-03/types";

function input(overrides: Partial<Ele03RawInput> = {}): Ele03RawInput {
  return {
    activePower: { unitId: "kw", value: "3,3" },
    current: { unitId: "a", value: "16" },
    currentSource: "direct",
    length: { unitId: "m", value: "30" },
    material: "copper",
    powerFactor: "0,9",
    precision: 6,
    sectionSquareMillimetres: "2,5",
    system: "single-phase",
    temperatureCelsius: "20",
    voltage: { unitId: "v", value: "230" },
    ...overrides,
  };
}

describe("ELE-03 golden cases independentes", () => {
  it("resolve CC usando comprimento físico em um sentido", async () => {
    const result = await ele03Engine.run(
      input({
        current: { unitId: "a", value: "10" },
        length: { unitId: "m", value: "10" },
        powerFactor: "",
        sectionSquareMillimetres: "2,5",
        system: "dc",
        voltage: { unitId: "v", value: "24" },
      }),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.conductorResistanceOhms).toBeCloseTo(0.068964, 12);
    expect(result.canonical.voltageDropVolts).toBeCloseTo(1.37928, 12);
    expect(result.canonical.voltageDropPercent).toBeCloseTo(5.747, 12);
    expect(result.canonical.loadVoltageVolts).toBeCloseTo(22.62072, 12);
  });

  it("resolve CA monofásica com FP sem dobrar a entrada", async () => {
    const result = await ele03Engine.run(input());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.conductorResistanceOhms).toBeCloseTo(0.206892, 12);
    expect(result.canonical.voltageDropVolts).toBeCloseTo(5.9584896, 12);
    expect(result.canonical.voltageDropPercent).toBeCloseTo(
      2.5906476521739132,
      12,
    );
    expect(result.canonical.loadVoltageVolts).toBeCloseTo(224.0415104, 12);
  });

  it("resolve CA trifásica equilibrada com grandezas de linha", async () => {
    const result = await ele03Engine.run(
      input({
        current: { unitId: "a", value: "32" },
        length: { unitId: "m", value: "50" },
        powerFactor: "0,85",
        sectionSquareMillimetres: "10",
        system: "three-phase-balanced",
        voltage: { unitId: "v", value: "400" },
      }),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.conductorResistanceOhms).toBeCloseTo(0.086205, 12);
    expect(result.canonical.voltageDropVolts).toBeCloseTo(
      4.061271164368122,
      12,
    );
    expect(result.canonical.voltageDropPercent).toBeCloseTo(
      1.0153177910920306,
      12,
    );
    expect(result.canonical.loadVoltageVolts).toBeCloseTo(
      395.9387288356319,
      12,
    );
  });

  it("produz queda maior no alumínio nas mesmas condições", async () => {
    const copper = await ele03Engine.run(input({ material: "copper" }));
    const aluminum = await ele03Engine.run(input({ material: "aluminum" }));
    expect(copper.ok && aluminum.ok).toBe(true);
    if (!copper.ok || !aluminum.ok) return;
    expect(copper.canonical.resistivityOhmSquareMillimetresPerMetre).toBe(
      0.017241,
    );
    expect(aluminum.canonical.resistivityOhmSquareMillimetresPerMetre).toBe(
      0.028264,
    );
    expect(aluminum.canonical.voltageDropVolts).toBeGreaterThan(
      copper.canonical.voltageDropVolts,
    );
  });

  it("mantém referência a 20 °C e aplica correção de cobre a 80 °C", async () => {
    const reference = await ele03Engine.run(input());
    const hot = await ele03Engine.run(input({ temperatureCelsius: "80" }));
    expect(reference.ok && hot.ok).toBe(true);
    if (!reference.ok || !hot.ok) return;
    expect(reference.canonical.resistivityOhmSquareMillimetresPerMetre).toBe(
      0.017241,
    );
    expect(hot.canonical.resistivityOhmSquareMillimetresPerMetre).toBeCloseTo(
      0.0213064278,
      12,
    );
    expect(hot.canonical.voltageDropVolts).toBeGreaterThan(
      reference.canonical.voltageDropVolts,
    );
  });
});

describe("ELE-03 integração elétrica e unidades", () => {
  it("reutiliza o contrato ELE-02 para obter corrente por potência ativa", async () => {
    const expected = 3300 / (230 * 0.9);
    expect(
      calculateCurrentFromActivePower({
        activePowerWatts: 3300,
        powerFactor: 0.9,
        system: "single-phase",
        voltageVolts: 230,
      }),
    ).toBeCloseTo(expected, 12);
    const result = await ele03Engine.run(
      input({ currentSource: "active-power" }),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.currentCalculated).toBe(true);
    expect(result.canonical.currentAmperes).toBeCloseTo(expected, 12);
    expect(result.formatted.currentNotice).toContain("Corrente calculada");
  });

  it("calcula corrente de potência ativa em CC sem exigir FP", async () => {
    const result = await ele03Engine.run(
      input({
        activePower: { unitId: "w", value: "480" },
        currentSource: "active-power",
        powerFactor: "",
        system: "dc",
        voltage: { unitId: "v", value: "24" },
      }),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.currentAmperes).toBe(20);
    expect(result.canonical.powerFactor).toBe(1);
  });

  it("normaliza kV, kA, kW e km antes do cálculo", async () => {
    const result = await ele03Engine.run(
      input({
        current: { unitId: "ka", value: "0,016" },
        length: { unitId: "km", value: "0,03" },
        voltage: { unitId: "kv", value: "0,23" },
      }),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.currentAmperes).toBe(16);
    expect(result.canonical.lengthMetres).toBe(30);
    expect(result.canonical.nominalVoltageVolts).toBe(230);
  });

  it("expõe contrato reutilizável para seção candidata da ELE-04", () => {
    const result = calculateResistiveVoltageDrop({
      currentAmperes: 10,
      lengthMetres: 10,
      material: "copper",
      nominalVoltageVolts: 24,
      powerFactor: 1,
      sectionSquareMillimetres: 2.5,
      system: "dc",
      temperatureCelsius: 20,
    });
    expect(result.voltageDropVolts).toBeCloseTo(1.37928, 12);
  });
});

describe("ELE-03 validações conservadoras", () => {
  it.each([
    ["tensão zero", { voltage: { unitId: "v", value: "0" } }],
    ["corrente zero", { current: { unitId: "a", value: "0" } }],
    ["comprimento zero", { length: { unitId: "m", value: "0" } }],
    ["seção zero", { sectionSquareMillimetres: "0" }],
    ["seção negativa", { sectionSquareMillimetres: "-2,5" }],
  ])("recusa %s", async (_name, overrides) => {
    const result = await ele03Engine.run(input(overrides));
    expect(result.ok).toBe(false);
  });

  it.each(["0", "1,01", "-0,8"])("recusa FP inválido %s", async (value) => {
    const result = await ele03Engine.run(input({ powerFactor: value }));
    expect(result.ok).toBe(false);
  });

  it.each(["9", "101"])(
    "recusa temperatura fora da faixa: %s °C",
    async (value) => {
      const result = await ele03Engine.run(
        input({ temperatureCelsius: value }),
      );
      expect(result.ok).toBe(false);
    },
  );

  it("recusa queda que iguala ou excede a tensão nominal", async () => {
    const result = await ele03Engine.run(
      input({
        current: { unitId: "a", value: "100" },
        length: { unitId: "m", value: "100" },
        sectionSquareMillimetres: "0,5",
        voltage: { unitId: "v", value: "12" },
      }),
    );
    expect(result.ok).toBe(false);
  });

  it("não expõe NaN ou Infinity em resultados formatados", async () => {
    const result = await ele03Engine.run(input());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(JSON.stringify(result.formatted)).not.toMatch(/NaN|Infinity/);
  });
});

import { describe, expect, it } from "vitest";

import { ele02Engine } from "@/modules/tools/tools/ele-02/engine";
import type {
  Ele02KnownSet,
  Ele02RawInput,
} from "@/modules/tools/tools/ele-02/types";

function input(
  knownSet: Ele02KnownSet,
  values: Ele02RawInput["values"],
  overrides: Partial<Omit<Ele02RawInput, "knownSet" | "values">> = {},
): Ele02RawInput {
  return {
    knownSet,
    loadNature: "inductive",
    powerScale: "base",
    precision: 8,
    system: "single-phase",
    values,
    ...overrides,
  };
}

describe("ELE-02 golden cases monofásicos", () => {
  it("resolve 220 V, 10 A e FP 0,8 sem arredondamento intermediário", async () => {
    const result = await ele02Engine.run(
      input("voltage-current-pf", {
        current: { unitId: "a", value: "10" },
        powerFactor: { value: "0,8" },
        voltage: { unitId: "v", value: "220" },
      }),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.apparentPowerVoltAmperes).toBeCloseTo(2200, 12);
    expect(result.canonical.activePowerWatts).toBeCloseTo(1760, 12);
    expect(result.canonical.reactivePowerVars).toBeCloseTo(1320, 12);
    expect(result.canonical.phaseAngleDegrees).toBeCloseTo(36.8698976458, 10);
  });

  it("obtém inversamente 10 A a partir de P, V e FP", async () => {
    const result = await ele02Engine.run(
      input("active-voltage-pf", {
        activePower: { unitId: "w", value: "1760" },
        powerFactor: { value: "0,8" },
        voltage: { unitId: "v", value: "220" },
      }),
    );
    expect(result.ok && result.canonical.currentAmperes).toBeCloseTo(10, 12);
  });
});

describe("ELE-02 golden cases trifásicos equilibrados", () => {
  it("resolve 380 V linha, 10 A linha e FP 0,8", async () => {
    const result = await ele02Engine.run(
      input(
        "voltage-current-pf",
        {
          current: { unitId: "a", value: "10" },
          powerFactor: { value: "0,8" },
          voltage: { unitId: "v", value: "380" },
        },
        { system: "three-phase-balanced" },
      ),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.apparentPowerVoltAmperes).toBeCloseTo(
      6581.793068761733,
      10,
    );
    expect(result.canonical.activePowerWatts).toBeCloseTo(
      5265.434455009387,
      10,
    );
    expect(result.canonical.reactivePowerVars).toBeCloseTo(
      3949.0758412570395,
      10,
    );
    expect(result.canonical.phaseAngleDegrees).toBeCloseTo(36.8698976458, 10);
  });

  it("obtém inversamente 10 A de linha", async () => {
    const result = await ele02Engine.run(
      input(
        "active-voltage-pf",
        {
          activePower: { unitId: "w", value: "5265.434455009387" },
          powerFactor: { value: "0,8" },
          voltage: { unitId: "v", value: "380" },
        },
        { system: "three-phase-balanced" },
      ),
    );
    expect(result.ok && result.canonical.currentAmperes).toBeCloseTo(10, 10);
  });
});

describe("ELE-02 coerência, unidades e natureza da carga", () => {
  it("resolve S + FP e P + S pelos contratos explícitos", async () => {
    const fromS = await ele02Engine.run(
      input("apparent-pf", {
        apparentPower: { unitId: "kva", value: "2,2" },
        powerFactor: { value: "0,8" },
      }),
    );
    const fromPS = await ele02Engine.run(
      input("active-apparent", {
        activePower: { unitId: "kw", value: "1,76" },
        apparentPower: { unitId: "kva", value: "2,2" },
      }),
    );
    expect(fromS.ok && fromS.canonical.activePowerWatts).toBeCloseTo(1760, 12);
    expect(fromPS.ok && fromPS.canonical.powerFactor).toBeCloseTo(0.8, 12);
    expect(fromPS.ok && fromPS.canonical.reactivePowerVars).toBeCloseTo(
      1320,
      12,
    );
  });

  it("mantém Q e φ positivos para indutiva e negativos para capacitiva", async () => {
    const values = {
      apparentPower: { unitId: "kva", value: "2,2" },
      powerFactor: { value: "0,8" },
    };
    const inductive = await ele02Engine.run(input("apparent-pf", values));
    const capacitive = await ele02Engine.run(
      input("apparent-pf", values, { loadNature: "capacitive" }),
    );
    expect(
      inductive.ok && inductive.canonical.reactivePowerVars,
    ).toBeGreaterThan(0);
    expect(
      inductive.ok && inductive.canonical.phaseAngleDegrees,
    ).toBeGreaterThan(0);
    expect(
      capacitive.ok && capacitive.canonical.reactivePowerVars,
    ).toBeLessThan(0);
    expect(
      capacitive.ok && capacitive.canonical.phaseAngleDegrees,
    ).toBeLessThan(0);
  });

  it("produz Q = 0 e φ = 0 para FP unitário", async () => {
    const result = await ele02Engine.run(
      input("apparent-pf", {
        apparentPower: { unitId: "va", value: "1000" },
        powerFactor: { value: "1" },
      }),
    );
    expect(result.ok && result.canonical.reactivePowerVars).toBe(0);
    expect(result.ok && result.canonical.phaseAngleDegrees).toBe(0);
  });

  it("não apresenta zero assinado para carga capacitiva com FP unitário", async () => {
    const result = await ele02Engine.run(
      input(
        "apparent-pf",
        {
          apparentPower: { unitId: "kva", value: "2,2" },
          powerFactor: { value: "1" },
        },
        { loadNature: "capacitive" },
      ),
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(Object.is(result.canonical.reactivePowerVars, -0)).toBe(false);
    expect(Object.is(result.canonical.phaseAngleDegrees, -0)).toBe(false);
    expect(result.formatted.values.reactivePower.text).toBe("0,00000000 var");
    expect(result.formatted.values.phaseAngle.text).toBe("0,00000000 °");
  });

  it("normaliza kV, kA, kW e kVA antes de calcular", async () => {
    const forward = await ele02Engine.run(
      input("voltage-current-pf", {
        current: { unitId: "ka", value: "0,01" },
        powerFactor: { value: "0,8" },
        voltage: { unitId: "kv", value: "0,22" },
      }),
    );
    const inverse = await ele02Engine.run(
      input("active-apparent", {
        activePower: { unitId: "kw", value: "1,76" },
        apparentPower: { unitId: "kva", value: "2,2" },
      }),
    );
    expect(forward.ok && forward.canonical.activePowerWatts).toBeCloseTo(
      1760,
      12,
    );
    expect(inverse.ok && inverse.canonical.powerFactor).toBeCloseTo(0.8, 12);
  });
});

describe("ELE-02 validações", () => {
  it.each([
    [
      "tensão zero",
      {
        voltage: { unitId: "v", value: "0" },
        current: { unitId: "a", value: "10" },
        powerFactor: { value: "0,8" },
      },
    ],
    [
      "FP zero",
      {
        voltage: { unitId: "v", value: "220" },
        current: { unitId: "a", value: "10" },
        powerFactor: { value: "0" },
      },
    ],
    [
      "FP maior que um",
      {
        voltage: { unitId: "v", value: "220" },
        current: { unitId: "a", value: "10" },
        powerFactor: { value: "1,1" },
      },
    ],
    [
      "valor negativo",
      {
        voltage: { unitId: "v", value: "-220" },
        current: { unitId: "a", value: "10" },
        powerFactor: { value: "0,8" },
      },
    ],
  ])("rejeita %s", async (_label, values) => {
    expect(
      await ele02Engine.run(input("voltage-current-pf", values)),
    ).toMatchObject({ ok: false });
  });

  it("rejeita P > S, unidade incompatível, conjunto incompleto e não finito", async () => {
    const inconsistent = await ele02Engine.run(
      input("active-apparent", {
        activePower: { unitId: "kw", value: "3" },
        apparentPower: { unitId: "kva", value: "2" },
      }),
    );
    const wrongUnit = await ele02Engine.run(
      input("active-apparent", {
        activePower: { unitId: "kva", value: "1" },
        apparentPower: { unitId: "kva", value: "2" },
      }),
    );
    const missing = await ele02Engine.run(
      input("apparent-pf", { apparentPower: { unitId: "va", value: "1000" } }),
    );
    const nonFinite = await ele02Engine.run(
      input("apparent-pf", {
        apparentPower: { unitId: "va", value: "1e309" },
        powerFactor: { value: "0,8" },
      }),
    );
    for (const result of [inconsistent, wrongUnit, missing, nonFinite])
      expect(result.ok).toBe(false);
  });

  it("preserva o resultado canônico ao mudar somente a precisão", async () => {
    const raw = input("apparent-pf", {
      apparentPower: { unitId: "kva", value: "2,2" },
      powerFactor: { value: "0,8" },
    });
    const low = await ele02Engine.run({ ...raw, precision: 1 });
    const high = await ele02Engine.run({ ...raw, precision: 8 });
    expect(low.ok && high.ok).toBe(true);
    if (!low.ok || !high.ok) return;
    expect(low.canonical.reactivePowerVars).toBe(
      high.canonical.reactivePowerVars,
    );
    expect(low.formatted.values.reactivePower.text).not.toBe(
      high.formatted.values.reactivePower.text,
    );
  });
});

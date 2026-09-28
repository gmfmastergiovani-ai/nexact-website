import { describe, expect, it } from "vitest";

import {
  formatAzimuthDms,
  formatQuadrantBearing,
  normalizeAzimuth,
  parseDmsAzimuth,
} from "@/modules/tools/tools/top-01/angles";
import { top01Engine } from "@/modules/tools/tools/top-01/engine";
import type { Top01RawInput } from "@/modules/tools/tools/top-01/types";
import { top01LengthUnits } from "@/modules/tools/tools/top-01/units";

const directInput: Top01RawInput = {
  angleFormat: "decimal",
  azimuth: "0",
  distance: "100",
  endEast: "",
  endNorth: "",
  mode: "direct",
  precision: 6,
  startEast: "0",
  startNorth: "0",
  unit: "m",
};

const inverseInput: Top01RawInput = {
  ...directInput,
  azimuth: "",
  distance: "",
  endEast: "0",
  endNorth: "100",
  mode: "inverse",
};

describe("TOP-01 convenção angular e DMS", () => {
  it("normaliza qualquer volta para 0° ≤ Az < 360°", () => {
    expect(normalizeAzimuth(0)).toBe(0);
    expect(normalizeAzimuth(360)).toBe(0);
    expect(normalizeAzimuth(720.5)).toBe(0.5);
    expect(normalizeAzimuth(-90)).toBe(270);
  });

  it("interpreta DMS com símbolos, espaços, vírgula e sinal", () => {
    const parsed = parseDmsAzimuth("123° 45′ 30,0″");
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.value).toBeCloseTo(123.75833333333334, 12);
    expect(parseDmsAzimuth("-0 30 0")).toMatchObject({
      ok: true,
      value: 359.5,
    });
    expect(parseDmsAzimuth("10 60 0")).toMatchObject({ ok: false });
    expect(parseDmsAzimuth("10 0 60")).toMatchObject({ ok: false });
  });

  it("formata DMS com transporte de volta e rumo auxiliar", () => {
    expect(formatAzimuthDms(359.9999999, 2)).toBe("000° 00′ 00,00″");
    expect(formatAzimuthDms(45.5, 2)).toBe("045° 30′ 00,00″");
    expect(formatQuadrantBearing(0, 2)).toBe("N");
    expect(formatQuadrantBearing(135, 2)).toBe("S 045° 00′ 00,00″ L");
    expect(formatQuadrantBearing(315, 2)).toBe("N 045° 00′ 00,00″ O");
  });
});

describe("TOP-01 COGO direta — golden cases", () => {
  const cardinals = [
    { azimuth: "0", east: 0, north: 100, title: "Norte" },
    { azimuth: "90", east: 100, north: 0, title: "Leste" },
    { azimuth: "180", east: 0, north: -100, title: "Sul" },
    { azimuth: "270", east: -100, north: 0, title: "Oeste" },
  ] as const;

  for (const item of cardinals) {
    it(`resolve ${item.title}`, async () => {
      const result = await top01Engine.run({
        ...directInput,
        azimuth: item.azimuth,
      });
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.canonical.deltaEastMetres).toBe(item.east);
      expect(result.canonical.deltaNorthMetres).toBe(item.north);
      expect(result.canonical.azimuthDegrees).toBe(Number(item.azimuth));
    });
  }

  const quadrants = [
    { azimuth: "45", east: 1, north: 1 },
    { azimuth: "135", east: 1, north: -1 },
    { azimuth: "225", east: -1, north: -1 },
    { azimuth: "315", east: -1, north: 1 },
  ] as const;

  for (const item of quadrants) {
    it(`resolve quadrante do azimute ${item.azimuth}°`, async () => {
      const result = await top01Engine.run({
        ...directInput,
        azimuth: item.azimuth,
        distance: String(Math.SQRT2 * 100),
      });
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.canonical.deltaEastMetres).toBeCloseTo(item.east * 100, 10);
      expect(result.canonical.deltaNorthMetres).toBeCloseTo(
        item.north * 100,
        10,
      );
    });
  }

  it("aceita DMS e normaliza azimutes fora da volta", async () => {
    const dms = await top01Engine.run({
      ...directInput,
      angleFormat: "dms",
      azimuth: "45° 30′ 00″",
    });
    expect(dms.ok).toBe(true);
    if (dms.ok) expect(dms.canonical.azimuthDegrees).toBe(45.5);

    for (const [raw, expected] of [
      ["360", 0],
      ["450", 90],
      ["-90", 270],
    ] as const) {
      const result = await top01Engine.run({ ...directInput, azimuth: raw });
      expect(result.ok).toBe(true);
      if (result.ok) expect(result.canonical.azimuthDegrees).toBe(expected);
    }
  });

  it("trata distância zero sem NaN e com aviso", async () => {
    const result = await top01Engine.run({
      ...directInput,
      azimuth: "123",
      distance: "0",
      startEast: "-25",
      startNorth: "40",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.endEastMetres).toBe(-25);
    expect(result.canonical.endNorthMetres).toBe(40);
    expect(result.warnings).toHaveLength(1);
    expect(JSON.stringify(result)).not.toMatch(/NaN|Infinity/);
  });

  it("aceita coordenadas negativas, grandes e parsing pt-BR", async () => {
    const result = await top01Engine.run({
      ...directInput,
      azimuth: "90",
      distance: "1.234,5",
      startEast: "-500.000,25",
      startNorth: "7.400.000,75",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.canonical.endEastMetres).toBeCloseTo(-498765.75, 10);
    expect(result.canonical.endNorthMetres).toBeCloseTo(7400000.75, 10);
  });

  it("resolve valores próximos de 0°/360° com sinais coerentes", async () => {
    const before = await top01Engine.run({
      ...directInput,
      azimuth: "359,999",
    });
    const after = await top01Engine.run({ ...directInput, azimuth: "0,001" });
    expect(before.ok && after.ok).toBe(true);
    if (!before.ok || !after.ok) return;
    expect(before.canonical.deltaEastMetres).toBeLessThan(0);
    expect(after.canonical.deltaEastMetres).toBeGreaterThan(0);
    expect(before.canonical.deltaNorthMetres).toBeGreaterThan(99.99);
    expect(after.canonical.deltaNorthMetres).toBeGreaterThan(99.99);
  });
});

describe("TOP-01 COGO inversa — golden cases", () => {
  it.each([
    [0, 100, 100, 0],
    [100, 0, 100, 90],
    [0, -100, 100, 180],
    [-100, 0, 100, 270],
    [100, 100, Math.SQRT2 * 100, 45],
    [100, -100, Math.SQRT2 * 100, 135],
    [-100, -100, Math.SQRT2 * 100, 225],
    [-100, 100, Math.SQRT2 * 100, 315],
  ])(
    "resolve ΔE=%s, ΔN=%s",
    async (east, north, expectedDistance, expectedAzimuth) => {
      const result = await top01Engine.run({
        ...inverseInput,
        endEast: String(east),
        endNorth: String(north),
      });
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.canonical.distanceMetres).toBeCloseTo(expectedDistance, 10);
      expect(result.canonical.azimuthDegrees).toBeCloseTo(expectedAzimuth, 10);
    },
  );

  it("rejeita pontos coincidentes explicitamente", async () => {
    const result = await top01Engine.run({
      ...inverseInput,
      endEast: "-25",
      endNorth: "40",
      startEast: "-25",
      startNorth: "40",
    });
    expect(result).toMatchObject({
      issues: [{ code: "INPUT_INVALID" }],
      ok: false,
      stage: "validate",
    });
    expect(JSON.stringify(result)).not.toMatch(/NaN|Infinity/);
  });

  it("preserva ida/volta direta → inversa sem arredondamento intermediário", async () => {
    const direct = await top01Engine.run({
      ...directInput,
      azimuth: "237,25",
      distance: "583,42",
      startEast: "500000,125",
      startNorth: "7400000,875",
    });
    expect(direct.ok).toBe(true);
    if (!direct.ok) return;
    const inverse = await top01Engine.run({
      ...inverseInput,
      endEast: String(direct.canonical.endEastMetres),
      endNorth: String(direct.canonical.endNorthMetres),
      startEast: String(direct.canonical.startEastMetres),
      startNorth: String(direct.canonical.startNorthMetres),
    });
    expect(inverse.ok).toBe(true);
    if (!inverse.ok) return;
    expect(inverse.canonical.distanceMetres).toBeCloseTo(583.42, 8);
    expect(inverse.canonical.azimuthDegrees).toBeCloseTo(237.25, 8);
  });
});

describe("TOP-01 unidades, precisão e entradas inválidas", () => {
  it("registra mm, cm, m e km e produz a mesma geometria", async () => {
    expect(top01LengthUnits.map((unit) => unit.id)).toEqual([
      "m",
      "cm",
      "mm",
      "km",
    ]);
    const cases = [
      { distance: "1000", unit: "mm" },
      { distance: "100", unit: "cm" },
      { distance: "1", unit: "m" },
      { distance: "0,001", unit: "km" },
    ] as const;
    for (const item of cases) {
      const result = await top01Engine.run({
        ...directInput,
        azimuth: "90",
        distance: item.distance,
        unit: item.unit,
      });
      expect(result.ok).toBe(true);
      if (result.ok)
        expect(result.canonical.deltaEastMetres).toBeCloseTo(1, 12);
    }
  });

  it("altera somente apresentação ao trocar precisão", async () => {
    const low = await top01Engine.run({
      ...directInput,
      azimuth: "33",
      precision: 1,
    });
    const high = await top01Engine.run({
      ...directInput,
      azimuth: "33",
      precision: 8,
    });
    expect(low.ok && high.ok).toBe(true);
    if (!low.ok || !high.ok) return;
    expect(low.canonical.endEastMetres).toBe(high.canonical.endEastMetres);
    expect(low.formatted.endEast).not.toBe(high.formatted.endEast);
  });

  it.each([
    [{ distance: "-1" }, "validate"],
    [{ distance: "" }, "parse"],
    [{ azimuth: "inválido" }, "parse"],
    [{ precision: 9 }, "validate"],
    [{ unit: "ft" }, "normalize"],
    [{ startEast: "10000000000000" }, "validate"],
  ] as const)("rejeita entrada inválida %#", async (overrides, stage) => {
    expect(
      await top01Engine.run({ ...directInput, ...overrides }),
    ).toMatchObject({
      ok: false,
      stage,
    });
  });
});

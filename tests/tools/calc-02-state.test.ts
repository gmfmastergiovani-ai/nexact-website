import { describe, expect, it } from "vitest";

import {
  CALC_02_STORAGE_KEY,
  clearCalc02State,
  DEFAULT_CALC_02_STATE,
  loadCalc02State,
  parseCalc02State,
  saveCalc02State,
} from "@/modules/tools/tools/calc-02/persistence";

function memoryStorage(options?: { fail?: boolean }) {
  const values = new Map<string, string>();
  return {
    getItem(key: string) {
      if (options?.fail) throw new Error("blocked");
      return values.get(key) ?? null;
    },
    removeItem(key: string) {
      if (options?.fail) throw new Error("blocked");
      values.delete(key);
    },
    setItem(key: string, value: string) {
      if (options?.fail) throw new Error("blocked");
      values.set(key, value);
    },
    values,
  };
}

describe("CALC-02 persistência local versionada", () => {
  it("salva somente a allowlist e restaura as seis funções", () => {
    const storage = memoryStorage();
    const state = {
      ...DEFAULT_CALC_02_STATE,
      angleMode: "deg" as const,
      functions: DEFAULT_CALC_02_STATE.functions.map((item, index) => ({
        ...item,
        expression: index === 0 ? "2x+1" : item.expression,
      })),
      viewport: { xMax: 20, xMin: -20, yMax: 5, yMin: -5 },
    };
    expect(saveCalc02State(storage, state)).toBe(true);
    expect(storage.values.size).toBe(1);
    expect(storage.values.has(CALC_02_STORAGE_KEY)).toBe(true);
    expect(loadCalc02State(storage)).toEqual(state);
  });

  it("recusa versão, tamanho, viewport e funções fora do contrato", () => {
    expect(parseCalc02State("not-json")).toBe(DEFAULT_CALC_02_STATE);
    expect(parseCalc02State(JSON.stringify({ version: 2 }))).toBe(
      DEFAULT_CALC_02_STATE,
    );
    expect(
      parseCalc02State(
        JSON.stringify({
          ...DEFAULT_CALC_02_STATE,
          viewport: { xMax: Infinity, xMin: -10, yMax: 10, yMin: -10 },
        }),
      ),
    ).toBe(DEFAULT_CALC_02_STATE);
    expect(parseCalc02State("x".repeat(33 * 1024))).toBe(DEFAULT_CALC_02_STATE);
  });

  it("continua funcional quando storage está bloqueado e limpa explicitamente", () => {
    const blocked = memoryStorage({ fail: true });
    expect(loadCalc02State(blocked)).toBe(DEFAULT_CALC_02_STATE);
    expect(saveCalc02State(blocked, DEFAULT_CALC_02_STATE)).toBe(false);
    expect(clearCalc02State(blocked)).toBe(false);

    const storage = memoryStorage();
    expect(saveCalc02State(storage, DEFAULT_CALC_02_STATE)).toBe(true);
    expect(clearCalc02State(storage)).toBe(true);
    expect(storage.values.size).toBe(0);
  });
});

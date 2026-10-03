import { describe, expect, it } from "vitest";

import {
  addToMemory,
  appendHistory,
  createHistoryEntry,
  storeMemory,
  subtractFromMemory,
} from "@/modules/tools/tools/calc-01/memory-history";
import {
  CALC_01_STORAGE_KEY,
  clearCalc01State,
  loadCalc01State,
  saveCalc01State,
  type Calc01Storage,
} from "@/modules/tools/tools/calc-01/persistence";
import {
  applyRpnBinary,
  applyRpnUnary,
  dropRpn,
  enterRpn,
  pushRpnValue,
  rollDownRpn,
  swapRpn,
} from "@/modules/tools/tools/calc-01/rpn";
import { EMPTY_RPN_STATE } from "@/modules/tools/tools/calc-01/types";

function memoryStorage(): Calc01Storage & { values: Map<string, string> } {
  const values = new Map<string, string>();
  return {
    getItem: (key) => values.get(key) ?? null,
    removeItem: (key) => void values.delete(key),
    setItem: (key, value) => void values.set(key, value),
    values,
  };
}

function expectOk<T extends { ok: boolean }>(
  result: T,
): asserts result is T & { ok: true } {
  expect(result.ok).toBe(true);
}

describe("CALC-01B contrato da pilha RPN", () => {
  it("calcula 2 ENTER 3 + = 5 por Y op X", () => {
    let state = pushRpnValue(EMPTY_RPN_STATE, 2);
    const entered = enterRpn(state);
    expectOk(entered);
    state = pushRpnValue(entered.state, 3);
    const result = applyRpnBinary(state, "+");
    expectOk(result);
    expect(result.value).toBe(5);
    expect(result.state).toMatchObject({
      depth: 1,
      stack: [5, null, null, null],
    });
  });

  it("calcula 5 ENTER 2 yˣ = 25", () => {
    const entered = enterRpn(pushRpnValue(EMPTY_RPN_STATE, 5));
    expectOk(entered);
    const result = applyRpnBinary(pushRpnValue(entered.state, 2), "^");
    expectOk(result);
    expect(result.value).toBe(25);
  });

  it.each([
    [10, 4, "-", 6],
    [6, 7, "*", 42],
    [100, 4, "/", 25],
  ] as const)(
    "calcula %s ENTER %s %s = %s",
    (left, right, operator, expected) => {
      const entered = enterRpn(pushRpnValue(EMPTY_RPN_STATE, left));
      expectOk(entered);
      const result = applyRpnBinary(
        pushRpnValue(entered.state, right),
        operator,
      );
      expectOk(result);
      expect(result.value).toBe(expected);
    },
  );

  it("eleva o resultado antes da entrada numérica subsequente", () => {
    const entered = enterRpn(pushRpnValue(EMPTY_RPN_STATE, 2));
    expectOk(entered);
    const sum = applyRpnBinary(pushRpnValue(entered.state, 3), "+");
    expectOk(sum);
    const withNextEntry = pushRpnValue(sum.state, 4);
    expect(withNextEntry.stack).toEqual([4, 5, null, null]);
    const product = applyRpnBinary(withNextEntry, "*");
    expectOk(product);
    expect(product.value).toBe(20);
  });

  it("aplica seno somente em X e respeita DEG", () => {
    const initial = pushRpnValue(EMPTY_RPN_STATE, 30);
    const result = applyRpnUnary(initial, "sin", "deg");
    expectOk(result);
    expect(result.value).toBeCloseTo(0.5, 14);
    expect(result.state.depth).toBe(1);
  });

  it.each([
    ["square", 5, 25],
    ["cube", 3, 27],
    ["cbrt", -27, -3],
    ["exp2", 10, 1024],
    ["log2", 8, 3],
    ["trunc", -2.9, -2],
    ["floor", -2.1, -3],
    ["ceil", -2.9, -2],
  ] as const)("aplica %s sobre X", (operation, input, expected) => {
    const result = applyRpnUnary(
      pushRpnValue(EMPTY_RPN_STATE, input),
      operation,
      "rad",
    );
    expectOk(result);
    expect(result.value).toBeCloseTo(expected, 12);
  });

  it.each([
    [3, 27, "root", 3],
    [10, 3, "mod", 1],
    [5, 2, "npr", 20],
    [5, 2, "ncr", 10],
  ] as const)(
    "aplica %s ENTER %s %s = %s por Y/X",
    (left, right, operation, expected) => {
      const entered = enterRpn(pushRpnValue(EMPTY_RPN_STATE, left));
      expectOk(entered);
      const result = applyRpnBinary(
        pushRpnValue(entered.state, right),
        operation,
      );
      expectOk(result);
      expect(result.value).toBeCloseTo(expected, 12);
    },
  );

  it("preserva a pilha em erros das novas funções", () => {
    const entered = enterRpn(pushRpnValue(EMPTY_RPN_STATE, 2));
    expectOk(entered);
    const state = pushRpnValue(entered.state, -9);
    const invalidRoot = applyRpnBinary(state, "root");
    expect(invalidRoot).toMatchObject({
      error: { code: "DOMAIN_ERROR" },
      ok: false,
    });
    expect(invalidRoot.state).toBe(state);
  });

  it("formaliza ENTER, lift, drop, swap, R↓ e duplicação de T", () => {
    let state = pushRpnValue(EMPTY_RPN_STATE, 1);
    for (const value of [2, 3, 4]) {
      const entered = enterRpn(state);
      expectOk(entered);
      state = pushRpnValue(entered.state, value);
    }
    expect(state.stack).toEqual([4, 3, 2, 1]);
    const sum = applyRpnBinary(state, "+");
    expectOk(sum);
    expect(sum.state.stack).toEqual([7, 2, 1, 1]);
    const swapped = swapRpn(sum.state);
    expectOk(swapped);
    expect(swapped.state.stack).toEqual([2, 7, 1, 1]);
    const rolled = rollDownRpn(swapped.state);
    expectOk(rolled);
    expect(rolled.state.stack).toEqual([7, 1, 2, null]);
    const dropped = dropRpn(rolled.state);
    expectOk(dropped);
    expect(dropped.state.stack).toEqual([1, 2, null, null]);

    const emptied = dropRpn(pushRpnValue(EMPTY_RPN_STATE, 9));
    expect(emptied).toMatchObject({ ok: true, value: null });
  });

  it("preserva pilha e sinais quando uma operação falha", () => {
    const entered = enterRpn(pushRpnValue(EMPTY_RPN_STATE, 4));
    expectOk(entered);
    const state = pushRpnValue(entered.state, 0);
    const result = applyRpnBinary(state, "/");
    expect(result).toMatchObject({
      error: { code: "DIVISION_BY_ZERO" },
      ok: false,
    });
    expect(result.state).toBe(state);

    const negative = pushRpnValue(EMPTY_RPN_STATE, -1);
    const root = applyRpnUnary(negative, "sqrt", "rad");
    expect(root.ok).toBe(false);
    expect(root.state).toBe(negative);
  });
});

describe("CALC-01B memória, histórico e persistência", () => {
  it("opera o registrador M sem arredondamento intermediário", () => {
    expect(storeMemory(2.5)).toBe(2.5);
    expect(addToMemory(2.5, 0.25)).toBe(2.75);
    expect(subtractFromMemory(2.5, 0.25)).toBe(2.25);
    expect(storeMemory(Number.POSITIVE_INFINITY)).toBeNull();
  });

  it("limita o histórico a 50 entradas mais recentes", () => {
    let history = [] as readonly ReturnType<typeof createHistoryEntry>[];
    for (let index = 0; index < 55; index += 1) {
      history = appendHistory(
        history,
        createHistoryEntry("rpn", `op ${index}`, index, String(index)),
      );
    }
    expect(history).toHaveLength(50);
    expect(history[0]).toMatchObject({ id: "54", result: 54 });
    expect(history.at(-1)?.id).toBe("5");
  });

  it("persiste somente o schema local versionado e o remove explicitamente", () => {
    const storage = memoryStorage();
    expect(
      saveCalc01State(storage, {
        angleMode: "grad",
        displayMode: "eng",
        history: [createHistoryEntry("alg", "2+2", 4, "1")],
        memory: 12,
        mode: "rpn",
        precision: 6,
        version: 1,
      }),
    ).toBe(true);
    expect(loadCalc01State(storage)).toMatchObject({
      angleMode: "grad",
      memory: 12,
      mode: "rpn",
      precision: 6,
    });
    expect(storage.values.get(CALC_01_STORAGE_KEY)).not.toMatch(
      /expression|stack|ans/i,
    );
    expect(clearCalc01State(storage)).toBe(true);
    expect(storage.values.has(CALC_01_STORAGE_KEY)).toBe(false);
  });

  it("ignora JSON corrompido, schema antigo e storage bloqueado sem bloquear cálculo", () => {
    const corrupt = memoryStorage();
    corrupt.values.set(CALC_01_STORAGE_KEY, "{invalid");
    expect(loadCalc01State(corrupt)).toMatchObject({
      mode: "alg",
      history: [],
    });
    corrupt.values.set(
      CALC_01_STORAGE_KEY,
      JSON.stringify({ version: 0, mode: "rpn" }),
    );
    expect(loadCalc01State(corrupt).mode).toBe("alg");
    const blocked: Calc01Storage = {
      getItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    expect(loadCalc01State(blocked).mode).toBe("alg");
    expect(
      saveCalc01State(blocked, { ...loadCalc01State(null), version: 1 }),
    ).toBe(false);
    expect(clearCalc01State(blocked)).toBe(false);
  });
});

import type { AngleMode } from "../calc-01/types";
import {
  CALC_02_MAX_EXPRESSION_LENGTH,
  CALC_02_MAX_FUNCTIONS,
  CALC_02_MAX_TOTAL_EXPRESSION_LENGTH,
  type Calc02PersistedState,
  type GraphFunctionInput,
} from "./types";
import { DEFAULT_GRAPH_VIEWPORT, isSafeViewport } from "./viewport";

export const CALC_02_STORAGE_KEY = "nexact.tools.calc-02.preferences.v1";
export const CALC_02_MAX_STORAGE_BYTES = 32 * 1024;

const defaultExpressions = ["x^2", "sin(x)", "", "", "", ""];

export const DEFAULT_CALC_02_FUNCTIONS: readonly GraphFunctionInput[] =
  defaultExpressions.map((expression, index) => ({
    active: index < 2,
    expression,
    id: `f${index + 1}`,
  }));

export const DEFAULT_CALC_02_STATE: Calc02PersistedState = {
  angleMode: "rad",
  functions: DEFAULT_CALC_02_FUNCTIONS,
  version: 1,
  viewport: DEFAULT_GRAPH_VIEWPORT,
};

type StorageAdapter = Pick<Storage, "getItem" | "removeItem" | "setItem">;

function isAngleMode(value: unknown): value is AngleMode {
  return value === "deg" || value === "rad" || value === "grad";
}

function sanitizeFunctions(value: unknown) {
  if (!Array.isArray(value) || value.length !== CALC_02_MAX_FUNCTIONS)
    return null;
  let totalLength = 0;
  const functions: GraphFunctionInput[] = [];
  for (let index = 0; index < value.length; index += 1) {
    const item = value[index] as Partial<GraphFunctionInput> | null;
    if (
      !item ||
      typeof item.expression !== "string" ||
      item.expression.length > CALC_02_MAX_EXPRESSION_LENGTH ||
      typeof item.active !== "boolean" ||
      item.id !== `f${index + 1}`
    ) {
      return null;
    }
    totalLength += item.expression.length;
    functions.push({
      active: item.active,
      expression: item.expression,
      id: item.id,
    });
  }
  return totalLength <= CALC_02_MAX_TOTAL_EXPRESSION_LENGTH ? functions : null;
}

export function parseCalc02State(raw: string | null): Calc02PersistedState {
  if (
    !raw ||
    new TextEncoder().encode(raw).byteLength > CALC_02_MAX_STORAGE_BYTES
  )
    return DEFAULT_CALC_02_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<Calc02PersistedState>;
    const functions = sanitizeFunctions(parsed.functions);
    if (
      parsed.version !== 1 ||
      !isAngleMode(parsed.angleMode) ||
      !functions ||
      !isSafeViewport(parsed.viewport)
    ) {
      return DEFAULT_CALC_02_STATE;
    }
    return {
      angleMode: parsed.angleMode,
      functions,
      version: 1,
      viewport: parsed.viewport,
    };
  } catch {
    return DEFAULT_CALC_02_STATE;
  }
}

export function loadCalc02State(storage: StorageAdapter) {
  try {
    return parseCalc02State(storage.getItem(CALC_02_STORAGE_KEY));
  } catch {
    return DEFAULT_CALC_02_STATE;
  }
}

export function saveCalc02State(
  storage: StorageAdapter,
  state: Calc02PersistedState,
) {
  try {
    const functions = sanitizeFunctions(state.functions);
    if (!functions || !isSafeViewport(state.viewport)) return false;
    const serialized = JSON.stringify({
      angleMode: state.angleMode,
      functions,
      version: 1,
      viewport: state.viewport,
    } satisfies Calc02PersistedState);
    if (
      new TextEncoder().encode(serialized).byteLength >
      CALC_02_MAX_STORAGE_BYTES
    ) {
      return false;
    }
    storage.setItem(CALC_02_STORAGE_KEY, serialized);
    return true;
  } catch {
    return false;
  }
}

export function clearCalc02State(storage: StorageAdapter) {
  try {
    storage.removeItem(CALC_02_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

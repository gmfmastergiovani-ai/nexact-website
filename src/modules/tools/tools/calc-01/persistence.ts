import { DEFAULT_DISPLAY_PRECISION, normalizePrecision } from "./formatter";
import {
  CALC_01_HISTORY_LIMIT,
  type Calc01HistoryEntry,
} from "./memory-history";
import type { AngleMode, CalculatorMode, DisplayMode } from "./types";

export const CALC_01_STORAGE_KEY = "nexact.tools.calc-01.preferences.v1";
export const CALC_01_STORAGE_VERSION = 1;
const MAX_STORED_BYTES = 32_768;

export type Calc01PersistedState = {
  angleMode: AngleMode;
  displayMode: DisplayMode;
  history: readonly Calc01HistoryEntry[];
  memory: number | null;
  mode: CalculatorMode;
  precision: number;
  version: typeof CALC_01_STORAGE_VERSION;
};

export type Calc01Storage = Pick<Storage, "getItem" | "removeItem" | "setItem">;

export const DEFAULT_CALC_01_PERSISTED_STATE: Calc01PersistedState = {
  angleMode: "deg",
  displayMode: "normal",
  history: [],
  memory: null,
  mode: "alg",
  precision: DEFAULT_DISPLAY_PRECISION,
  version: CALC_01_STORAGE_VERSION,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validHistory(value: unknown): readonly Calc01HistoryEntry[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (entry): entry is Calc01HistoryEntry =>
        isRecord(entry) &&
        typeof entry.id === "string" &&
        (entry.mode === "alg" || entry.mode === "rpn") &&
        Number.isFinite(entry.result) &&
        typeof entry.summary === "string",
    )
    .slice(0, CALC_01_HISTORY_LIMIT)
    .map((entry) => ({ ...entry, summary: entry.summary.slice(0, 512) }));
}

function parseState(value: unknown): Calc01PersistedState | null {
  if (!isRecord(value) || value.version !== CALC_01_STORAGE_VERSION)
    return null;
  if (value.mode !== "alg" && value.mode !== "rpn") return null;
  if (!(["deg", "rad", "grad"] as const).includes(value.angleMode as AngleMode))
    return null;
  if (
    !(["normal", "sci", "eng"] as const).includes(
      value.displayMode as DisplayMode,
    )
  )
    return null;
  const memory = value.memory;
  if (memory !== null && !Number.isFinite(memory)) return null;
  if (typeof value.precision !== "number") return null;
  return {
    angleMode: value.angleMode as AngleMode,
    displayMode: value.displayMode as DisplayMode,
    history: validHistory(value.history),
    memory: memory as number | null,
    mode: value.mode,
    precision: normalizePrecision(Number(value.precision)),
    version: CALC_01_STORAGE_VERSION,
  };
}

export function loadCalc01State(storage?: Calc01Storage | null) {
  if (!storage) return DEFAULT_CALC_01_PERSISTED_STATE;
  try {
    const raw = storage.getItem(CALC_01_STORAGE_KEY);
    if (!raw || raw.length > MAX_STORED_BYTES)
      return DEFAULT_CALC_01_PERSISTED_STATE;
    return parseState(JSON.parse(raw)) ?? DEFAULT_CALC_01_PERSISTED_STATE;
  } catch {
    return DEFAULT_CALC_01_PERSISTED_STATE;
  }
}

export function saveCalc01State(
  storage: Calc01Storage | null | undefined,
  state: Calc01PersistedState,
) {
  if (!storage) return false;
  try {
    const normalized = parseState(state);
    if (!normalized) return false;
    const serialized = JSON.stringify(normalized);
    if (serialized.length > MAX_STORED_BYTES) return false;
    storage.setItem(CALC_01_STORAGE_KEY, serialized);
    return true;
  } catch {
    return false;
  }
}

export function clearCalc01State(storage?: Calc01Storage | null) {
  if (!storage) return false;
  try {
    storage.removeItem(CALC_01_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function getBrowserCalc01Storage(): Calc01Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

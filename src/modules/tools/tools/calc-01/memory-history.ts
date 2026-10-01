import type { CalculatorMode } from "./types";

export const CALC_01_HISTORY_LIMIT = 50;

export type Calc01HistoryEntry = {
  id: string;
  mode: CalculatorMode;
  result: number;
  summary: string;
};

export function storeMemory(value: number) {
  return Number.isFinite(value) ? value : null;
}

export function addToMemory(memory: number | null, value: number) {
  const next = (memory ?? 0) + value;
  return Number.isFinite(next) ? next : memory;
}

export function subtractFromMemory(memory: number | null, value: number) {
  const next = (memory ?? 0) - value;
  return Number.isFinite(next) ? next : memory;
}

export function appendHistory(
  history: readonly Calc01HistoryEntry[],
  entry: Calc01HistoryEntry,
): readonly Calc01HistoryEntry[] {
  if (!Number.isFinite(entry.result)) return history;
  return [entry, ...history].slice(0, CALC_01_HISTORY_LIMIT);
}

export function createHistoryEntry(
  mode: CalculatorMode,
  summary: string,
  result: number,
  id: string,
): Calc01HistoryEntry {
  return { id, mode, result, summary: summary.slice(0, 512) };
}

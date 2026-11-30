import type { Expedition } from "./model";
import { parseProgress, storageKey, type Progress } from "./progress";
export type ProgressStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};
export function readProgress(store: ProgressStore, e: Expedition) {
  return parseProgress(store.getItem(storageKey(e.id)), e);
}
export function writeProgress(
  store: ProgressStore,
  e: Expedition,
  p: Progress,
) {
  if (p.expeditionId !== e.id) throw new Error("Expedition mismatch");
  store.setItem(
    storageKey(e.id),
    JSON.stringify(parseProgress(JSON.stringify(p), e)),
  );
}
export function resetProgress(store: ProgressStore, e: Expedition) {
  store.removeItem(storageKey(e.id));
}

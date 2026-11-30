"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";

import {
  defaultNxtLocalState,
  NxtLocalStateStore,
  nxtLocalStateStorageKey,
  type NxtLocalState,
} from "./local-state";

function initialState(): NxtLocalState {
  return {
    ...defaultNxtLocalState,
    favorites: [],
    preferences: { ...defaultNxtLocalState.preferences },
    recent: [],
  };
}

const serverSnapshot = initialState();
let sharedBrowserStore: NxtLocalStateStore | undefined;

function browserStorage() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function useNxtLocalState() {
  const store = useMemo(() => {
    if (typeof window === "undefined") return new NxtLocalStateStore(null);
    sharedBrowserStore ??= new NxtLocalStateStore(browserStorage());
    return sharedBrowserStore;
  }, []);
  const state = useSyncExternalStore(
    store.subscribe,
    store.load,
    () => serverSnapshot,
  );

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === nxtLocalStateStorageKey) {
        store.refresh();
      }
    };
    window.addEventListener("storage", handleStorage);
    store.load();
    return () => window.removeEventListener("storage", handleStorage);
  }, [store]);

  return {
    clearAll: useCallback(() => store.clearAll(), [store]),
    clearHistory: useCallback(() => store.clearHistory(), [store]),
    clearPreferences: useCallback(() => store.clearPreferences(), [store]),
    recordRecent: useCallback(
      (toolSlug: string) => store.recordRecent(toolSlug),
      [store],
    ),
    state,
    toggleFavorite: useCallback(
      (toolSlug: string) => store.toggleFavorite(toolSlug),
      [store],
    ),
    updatePreferences: useCallback(
      (preferences: Partial<NxtLocalState["preferences"]>) =>
        store.updatePreferences(preferences),
      [store],
    ),
  };
}

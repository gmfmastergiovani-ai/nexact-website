import { NXT_LOCAL_STATE_VERSION } from "./contracts";

const STORAGE_KEY = `nxt:local-state:v${NXT_LOCAL_STATE_VERSION}`;
const KNOWN_NXT_STORAGE_KEYS = ["nxt:local-state:v1", STORAGE_KEY] as const;
const MAX_RECENT_TOOLS = 10;
const TOOL_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type StorageLike = Pick<Storage, "getItem" | "removeItem" | "setItem">;

export type NxtLocalState = {
  favorites: string[];
  preferences: { catalogDensity: "comfortable" | "compact" };
  recent: { toolSlug: string; usedAt: string }[];
  version: typeof NXT_LOCAL_STATE_VERSION;
};

export const defaultNxtLocalState: NxtLocalState = {
  favorites: [],
  preferences: { catalogDensity: "comfortable" },
  recent: [],
  version: NXT_LOCAL_STATE_VERSION,
};

function cloneDefaultState(): NxtLocalState {
  return {
    ...defaultNxtLocalState,
    favorites: [],
    preferences: { ...defaultNxtLocalState.preferences },
    recent: [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isIsoDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value) &&
    !Number.isNaN(Date.parse(value))
  );
}

function parseLocalState(value: unknown): NxtLocalState | undefined {
  if (
    !isRecord(value) ||
    value.version !== NXT_LOCAL_STATE_VERSION ||
    !Array.isArray(value.favorites) ||
    value.favorites.length > 100 ||
    !value.favorites.every(
      (slug) => typeof slug === "string" && TOOL_SLUG_PATTERN.test(slug),
    ) ||
    !Array.isArray(value.recent) ||
    value.recent.length > MAX_RECENT_TOOLS ||
    !isRecord(value.preferences) ||
    (value.preferences.catalogDensity !== "comfortable" &&
      value.preferences.catalogDensity !== "compact")
  ) {
    return undefined;
  }

  const recent: NxtLocalState["recent"] = [];
  const recentSlugs = new Set<string>();
  for (const item of value.recent) {
    if (
      !isRecord(item) ||
      typeof item.toolSlug !== "string" ||
      !TOOL_SLUG_PATTERN.test(item.toolSlug) ||
      !isIsoDate(item.usedAt)
    ) {
      return undefined;
    }
    if (!recentSlugs.has(item.toolSlug)) {
      recent.push({ toolSlug: item.toolSlug, usedAt: item.usedAt });
      recentSlugs.add(item.toolSlug);
    }
  }

  return {
    favorites: [...new Set(value.favorites)],
    preferences: {
      catalogDensity: value.preferences.catalogDensity,
    },
    recent,
    version: NXT_LOCAL_STATE_VERSION,
  };
}

export class NxtLocalStateStore {
  private memory = cloneDefaultState();
  private initialized = false;
  private readonly listeners = new Set<() => void>();

  constructor(
    private readonly storage?: StorageLike | null,
    private readonly now: () => Date = () => new Date(),
  ) {}

  load = (): NxtLocalState => {
    if (this.initialized) return this.memory;
    this.initialized = true;
    try {
      const stored = this.storage?.getItem(STORAGE_KEY);
      if (!stored) return this.memory;
      const parsed = parseLocalState(JSON.parse(stored));
      if (!parsed) return this.memory;
      this.memory = parsed;
    } catch {
      // Private mode, quota and blocked storage degrade to in-memory state.
    }
    return this.memory;
  };

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  refresh = () => {
    const previous = JSON.stringify(this.memory);
    this.memory = cloneDefaultState();
    this.initialized = false;
    const next = this.load();
    if (JSON.stringify(next) !== previous) this.emit();
    return next;
  };

  private emit() {
    for (const listener of this.listeners) listener();
  }

  private persist(next: NxtLocalState) {
    const validated = parseLocalState(next);
    if (!validated) return this.memory;
    this.memory = validated;
    try {
      this.storage?.setItem(STORAGE_KEY, JSON.stringify(validated));
    } catch {
      // Execution and in-memory preferences remain available.
    }
    this.emit();
    return validated;
  }

  toggleFavorite(toolSlug: string) {
    const current = this.load();
    if (!TOOL_SLUG_PATTERN.test(toolSlug)) return current;
    const favorites = current.favorites.includes(toolSlug)
      ? current.favorites.filter((slug) => slug !== toolSlug)
      : [...current.favorites, toolSlug];
    return this.persist({ ...current, favorites });
  }

  recordRecent(toolSlug: string) {
    const current = this.load();
    if (!TOOL_SLUG_PATTERN.test(toolSlug)) return current;
    const recent = [
      { toolSlug, usedAt: this.now().toISOString() },
      ...current.recent.filter((item) => item.toolSlug !== toolSlug),
    ].slice(0, MAX_RECENT_TOOLS);
    return this.persist({ ...current, recent });
  }

  updatePreferences(preferences: Partial<NxtLocalState["preferences"]>) {
    const current = this.load();
    const candidate = parseLocalState({
      ...current,
      preferences: { ...current.preferences, ...preferences },
    });
    return candidate ? this.persist(candidate) : current;
  }

  clearHistory() {
    const current = this.load();
    return this.persist({ ...current, recent: [] });
  }

  clearPreferences() {
    const current = this.load();
    return this.persist({
      ...current,
      preferences: { ...defaultNxtLocalState.preferences },
    });
  }

  clearAll() {
    const cleared = cloneDefaultState();
    this.memory = cleared;
    for (const key of KNOWN_NXT_STORAGE_KEYS) {
      try {
        this.storage?.removeItem(key);
      } catch {
        // In-memory reset is still effective.
      }
    }
    this.emit();
    return cleared;
  }
}

export const nxtLocalStateStorageKey = STORAGE_KEY;
export const nxtRecentToolsLimit = MAX_RECENT_TOOLS;

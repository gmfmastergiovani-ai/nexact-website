export type RuntimeConfigurationSnapshot = {
  configurations: Record<string, unknown>;
  etag: string;
  flags: Record<string, boolean>;
  generatedAt: string;
  product: string;
  ttlSeconds: number;
  version: number;
};

type CacheEnvelope = {
  checksum: string;
  expiresAt: number;
  snapshot: RuntimeConfigurationSnapshot;
};

export interface RuntimeConfigCache {
  get(key: string): Promise<string | null>;
  remove(key: string): Promise<void>;
  set(key: string, value: string): Promise<void>;
}

export class BrowserRuntimeConfigCache implements RuntimeConfigCache {
  async get(key: string) {
    return globalThis.localStorage?.getItem(key) ?? null;
  }
  async remove(key: string) {
    globalThis.localStorage?.removeItem(key);
  }
  async set(key: string, value: string) {
    globalThis.localStorage?.setItem(key, value);
  }
}

function checksum(value: string) {
  let hash = 2166136261;
  for (const char of value) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

export class RuntimeConfigClient {
  private readonly cacheKey: string;

  constructor(
    private readonly options: {
      baseUrl: string;
      cache: RuntimeConfigCache;
      getAccessToken: () => Promise<string>;
      fetch?: typeof fetch;
      product: string;
      channel?: "development" | "preview" | "beta" | "stable";
      version?: string;
    },
  ) {
    this.cacheKey = `nexact:runtime-config:${options.product}`;
  }

  async getCached(allowExpired = false) {
    const raw = await this.options.cache.get(this.cacheKey);
    if (!raw) return null;
    try {
      const envelope = JSON.parse(raw) as CacheEnvelope;
      const serialized = JSON.stringify(envelope.snapshot);
      if (checksum(serialized) !== envelope.checksum)
        throw new Error("integrity");
      if (!allowExpired && Date.now() > envelope.expiresAt) return null;
      return envelope.snapshot;
    } catch {
      await this.options.cache.remove(this.cacheKey);
      return null;
    }
  }

  async refresh() {
    const token = await this.options.getAccessToken();
    const url = new URL("/api/v1/runtime-config", this.options.baseUrl);
    url.searchParams.set("product", this.options.product);
    url.searchParams.set("channel", this.options.channel ?? "stable");
    url.searchParams.set("version", this.options.version ?? "0.0.0");
    const previous = await this.getCached(true);
    try {
      const response = await (this.options.fetch ?? globalThis.fetch)(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          ...(previous?.etag
            ? { "If-None-Match": `\"${previous.etag}\"` }
            : {}),
        },
      });
      if (response.status === 304 && previous)
        return { snapshot: previous, source: "cache" as const };
      if (!response.ok) throw new Error(`runtime-config:${response.status}`);
      const body = (await response.json()) as {
        data: RuntimeConfigurationSnapshot;
      };
      const serialized = JSON.stringify(body.data);
      const envelope: CacheEnvelope = {
        checksum: checksum(serialized),
        expiresAt: Date.now() + body.data.ttlSeconds * 1000,
        snapshot: body.data,
      };
      await this.options.cache.set(this.cacheKey, JSON.stringify(envelope));
      return { snapshot: body.data, source: "network" as const };
    } catch (error) {
      if (previous)
        return { snapshot: previous, source: "stale-cache" as const };
      throw error;
    }
  }

  async get() {
    const cached = await this.getCached();
    return cached
      ? { snapshot: cached, source: "cache" as const }
      : this.refresh();
  }
}

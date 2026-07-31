import { afterEach, describe, expect, it, vi } from "vitest";

import {
  RuntimeConfigClient,
  type RuntimeConfigCache,
} from "@/platform/remote-config-client";
import { isInRollout, matchesTargetingRules } from "@/server/remote-config";

class MemoryCache implements RuntimeConfigCache {
  values = new Map<string, string>();
  async get(key: string) {
    return this.values.get(key) ?? null;
  }
  async remove(key: string) {
    this.values.delete(key);
  }
  async set(key: string, value: string) {
    this.values.set(key, value);
  }
}

const context = {
  channel: "stable" as const,
  groups: ["design"],
  licenseType: "PRO",
  organizationId: "org-1",
  product: "nexactcad",
  region: "BR",
  userId: "user-1",
  version: "2.4.0",
};

describe("targeting de Feature Flags", () => {
  it("combina canal, versão, licença, organização, usuário, grupo e região", () => {
    expect(
      matchesTargetingRules(
        {
          channels: ["stable"],
          groups: ["design"],
          licenseTypes: ["PRO"],
          organizations: ["org-1"],
          regions: ["BR"],
          users: ["user-1"],
          version: { min: "2.0.0", max: "3.0.0" },
        },
        context,
      ),
    ).toBe(true);
    expect(matchesTargetingRules({ channels: ["beta"] }, context)).toBe(false);
  });

  it("mantém rollout determinístico por sujeito", () => {
    expect(isInRollout("feature-a", "user-1", 35)).toBe(
      isInRollout("feature-a", "user-1", 35),
    );
    expect(isInRollout("feature-a", "user-1", 0)).toBe(false);
    expect(isInRollout("feature-a", "user-1", 100)).toBe(true);
  });
});

describe("RuntimeConfigClient", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("persiste snapshot válido e o reutiliza sem nova chamada", async () => {
    const cache = new MemoryCache();
    const snapshot = {
      configurations: { timeout: 30 },
      etag: "v1",
      flags: { beta: true },
      generatedAt: new Date().toISOString(),
      product: "nexactcad",
      ttlSeconds: 300,
      version: 1,
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ data: snapshot }), { status: 200 }),
      );
    vi.stubGlobal("fetch", fetchMock);
    const client = new RuntimeConfigClient({
      baseUrl: "https://nexact.test",
      cache,
      getAccessToken: async () => "token",
      product: "nexactcad",
    });
    expect((await client.get()).source).toBe("network");
    expect((await client.get()).source).toBe("cache");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("usa a última configuração válida quando a API fica indisponível", async () => {
    const cache = new MemoryCache();
    const snapshot = {
      configurations: {},
      etag: "v1",
      flags: { offline: true },
      generatedAt: new Date().toISOString(),
      product: "nexactcad",
      ttlSeconds: 300,
      version: 1,
    };
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ data: snapshot }), { status: 200 }),
        )
        .mockRejectedValueOnce(new Error("offline")),
    );
    const client = new RuntimeConfigClient({
      baseUrl: "https://nexact.test",
      cache,
      getAccessToken: async () => "token",
      product: "nexactcad",
    });
    await client.refresh();
    expect((await client.refresh()).source).toBe("stale-cache");
  });
});

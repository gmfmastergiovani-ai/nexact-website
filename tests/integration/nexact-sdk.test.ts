import { describe, expect, it, vi } from "vitest";

import { type KeyValueStorage } from "@/platform/sync";
import { NexactSdk, NexactSdkError } from "@/sdk";

class MemoryStorage implements KeyValueStorage {
  values = new Map<string, string>();
  async getItem(key: string) {
    return this.values.get(key) ?? null;
  }
  async removeItem(key: string) {
    this.values.delete(key);
  }
  async setItem(key: string, value: string) {
    this.values.set(key, value);
  }
}

const authResponse = (accessToken: string) => ({
  accessToken,
  expiresInSeconds: 3600,
  refreshToken: `${accessToken}-refresh-token-with-at-least-32-characters`,
  session: { expiresAt: "2026-08-31T00:00:00.000Z", id: "session-1" },
  tokenType: "Bearer",
  user: {
    email: "sdk@nexact.test",
    emailVerified: true,
    fullName: "SDK Test",
    id: "user-1",
    nexactId: "nexact-sdk-test",
    role: "CLIENT",
  },
});
const ok = (data: unknown, status = 200) =>
  new Response(JSON.stringify({ data, ok: true }), {
    headers: { "Content-Type": "application/json" },
    status,
  });

function createSdk(fetcher: typeof fetch, storage = new MemoryStorage()) {
  return {
    sdk: new NexactSdk({
      baseUrl: "https://nexact.test",
      channel: "preview",
      fetch: fetcher,
      getEncryptionSecret: async () => "sdk-test-secret",
      product: "nexactcad",
      storage,
      version: "1.0.0",
    }),
    storage,
  };
}

describe("NexactSdk", () => {
  it("disponibiliza todos os módulos oficiais", () => {
    const { sdk } = createSdk(vi.fn() as unknown as typeof fetch);
    expect(Object.keys(sdk)).toEqual(
      expect.arrayContaining([
        "api",
        "auth",
        "cache",
        "configurations",
        "devices",
        "downloads",
        "featureFlags",
        "feedback",
        "licensing",
        "sync",
        "telemetry",
        "updates",
      ]),
    );
  });

  it("autentica e mantém tokens somente no armazenamento criptografado", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValue(
        ok(authResponse("access-1")),
      ) as unknown as typeof fetch;
    const { sdk, storage } = createSdk(fetcher);
    const login = await sdk.auth.login({
      email: "sdk@nexact.test",
      password: "Password1",
    });
    expect(login.user.id).toBe("user-1");
    expect(Array.from(storage.values.values()).join(" ")).not.toContain(
      "access-1",
    );
  });

  it("renova a sessão uma vez após 401 e repete a chamada original", async () => {
    let devicesCalls = 0;
    const fetcher = vi.fn(async (input: string | URL | Request) => {
      const path = new URL(
        input instanceof Request ? input.url : input.toString(),
      ).pathname;
      if (path.endsWith("/login")) return ok(authResponse("access-old"));
      if (path.endsWith("/session/refresh"))
        return ok(authResponse("access-new"));
      if (path.endsWith("/devices")) {
        devicesCalls += 1;
        return devicesCalls === 1
          ? new Response(
              JSON.stringify({
                error: { code: "UNAUTHORIZED", message: "Expirado" },
                ok: false,
              }),
              { status: 401 },
            )
          : ok([]);
      }
      return ok({});
    }) as typeof fetch;
    const { sdk } = createSdk(fetcher);
    await sdk.auth.login({ email: "sdk@nexact.test", password: "Password1" });
    expect(await sdk.devices.list()).toEqual([]);
    expect(devicesCalls).toBe(2);
  });

  it("consulta flags e parâmetros por uma interface simples", async () => {
    const fetcher = vi.fn(async (input: string | URL | Request) => {
      const path = new URL(
        input instanceof Request ? input.url : input.toString(),
      ).pathname;
      if (path.endsWith("/login")) return ok(authResponse("access-1"));
      return ok({
        configurations: { "canvas.maxLayers": 50 },
        etag: "snapshot-1",
        flags: { "sync.incremental": true },
        generatedAt: "2026-07-31T00:00:00.000Z",
        product: "nexactcad",
        ttlSeconds: 300,
        version: 1,
      });
    }) as typeof fetch;
    const { sdk } = createSdk(fetcher);
    await sdk.auth.login({ email: "sdk@nexact.test", password: "Password1" });
    expect(await sdk.featureFlags.isEnabled("sync.incremental")).toBe(true);
    expect(await sdk.configurations.value("canvas.maxLayers", 10)).toBe(50);
  });

  it("bloqueia telemetria sem consentimento e transporte inseguro", async () => {
    const { sdk } = createSdk(vi.fn() as unknown as typeof fetch);
    await expect(
      sdk.telemetry.send({ eventType: "startup" }),
    ).rejects.toMatchObject({ code: "MISUSE" });
    expect(
      () =>
        new NexactSdk({
          baseUrl: "http://example.com",
          getEncryptionSecret: async () => "secret",
          product: "nexactcad",
          storage: new MemoryStorage(),
        }),
    ).toThrow(NexactSdkError);
  });
});

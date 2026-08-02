import { describe, expect, it, vi } from "vitest";

import {
  EncryptedCache,
  IntelligentSyncEngine,
  type KeyValueStorage,
  type PendingMutation,
  type SyncRecord,
  type SyncStore,
  type SyncTransport,
} from "@/platform/sync";

class MemoryKeyValue implements KeyValueStorage {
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

class MemorySyncStore implements SyncStore {
  cursor: string | null = null;
  pending: PendingMutation[] = [];
  records: SyncRecord[] = [];
  async clearExpired() {
    return 0;
  }
  async getCursor() {
    return this.cursor;
  }
  async listPending() {
    return this.pending;
  }
  async removePending(id: string) {
    this.pending = this.pending.filter((item) => item.clientMutationId !== id);
  }
  async savePending(mutation: PendingMutation) {
    this.pending.push(mutation);
  }
  async setCursor(cursor: string) {
    this.cursor = cursor;
  }
  async upsertRecords(records: SyncRecord[]) {
    this.records.push(...records);
  }
}

const mutation: PendingMutation = {
  baseVersion: 0,
  clientMutationId: "mutation-001",
  collection: "preferences",
  data: { theme: "dark" },
  id: "pref-1",
  updatedAt: "2026-07-31T10:00:00.000Z",
  version: 0,
};
const serverRecord: SyncRecord = {
  collection: "preferences",
  data: { theme: "system" },
  id: "pref-1",
  updatedAt: "2026-07-31T11:00:00.000Z",
  version: 1,
};

function setup(transport: SyncTransport, store = new MemorySyncStore()) {
  const calls: string[] = [];
  const engine = new IntelligentSyncEngine({
    recovery: {
      cleanup: async () => {
        calls.push("cleanup");
      },
      revalidateLicense: async () => {
        calls.push("license");
      },
      refreshDevice: async () => {
        calls.push("device");
      },
      refreshRuntimeConfig: async () => {
        calls.push("config");
      },
      renewSession: async () => {
        calls.push("session");
      },
    },
    store,
    transport,
  });
  return { calls, engine, store };
}

describe("cache local seguro", () => {
  it("criptografa conteúdo e valida integridade com AES-GCM", async () => {
    const storage = new MemoryKeyValue();
    const cache = new EncryptedCache(
      storage,
      "nexact",
      async () => "segredo-do-keystore",
    );
    await cache.set("session", { accessToken: "token-secreto" }, 300);
    const raw = storage.values.get("nexact:session") ?? "";
    expect(raw).not.toContain("token-secreto");
    expect(await cache.get("session")).toEqual({
      accessToken: "token-secreto",
    });
    storage.values.set(
      "nexact:session",
      raw.replace(
        /ciphertext":"(.)/,
        (_match, firstCharacter: string) =>
          `ciphertext":"${firstCharacter === "A" ? "B" : "A"}`,
      ),
    );
    expect(await cache.get("session")).toBeNull();
  });
});

describe("sincronização inteligente", () => {
  it("mantém a fila intacta durante operação offline", async () => {
    const transport = {
      pull: vi.fn(),
      push: vi.fn(),
    } as unknown as SyncTransport;
    const { engine, store } = setup(transport);
    await engine.enqueue(mutation);
    engine.setConnectivity("offline");
    await engine.sync();
    expect(store.pending).toHaveLength(1);
    expect(transport.push).not.toHaveBeenCalled();
    expect(engine.currentState.phase).toBe("offline");
  });

  it("recupera sessão, licença, configurações, dispositivo e dados na ordem correta", async () => {
    const transport: SyncTransport = {
      pull: vi.fn().mockResolvedValue({
        cursor: "2026-07-31T11:00:00.000Z",
        hasMore: false,
        records: [],
      }),
      push: vi.fn().mockResolvedValue({ accepted: [], conflicts: [] }),
    };
    const { calls, engine } = setup(transport);
    await engine.recoverAndSync();
    expect(calls).toEqual([
      "session",
      "license",
      "config",
      "device",
      "cleanup",
    ]);
    expect(engine.currentState.phase).toBe("idle");
  });

  it("envia alterações pendentes e busca somente lotes incrementais", async () => {
    const transport: SyncTransport = {
      pull: vi
        .fn()
        .mockResolvedValueOnce({
          cursor: "cursor-1",
          hasMore: true,
          records: [serverRecord],
        })
        .mockResolvedValueOnce({
          cursor: "cursor-2",
          hasMore: false,
          records: [],
        }),
      push: vi.fn().mockResolvedValue({
        accepted: [
          {
            clientMutationId: mutation.clientMutationId,
            record: serverRecord,
          },
        ],
        conflicts: [],
      }),
    };
    const { engine, store } = setup(transport);
    await engine.enqueue(mutation);
    await engine.sync();
    expect(store.pending).toHaveLength(0);
    expect(store.cursor).toBe("cursor-2");
    expect(transport.pull).toHaveBeenCalledTimes(2);
  });

  it("resolve conflito por versão e data sem descartar dados silenciosamente", async () => {
    const transport: SyncTransport = {
      pull: vi
        .fn()
        .mockResolvedValue({ cursor: "cursor-1", hasMore: false, records: [] }),
      push: vi.fn().mockResolvedValue({
        accepted: [],
        conflicts: [{ local: mutation, server: serverRecord }],
      }),
    };
    const { engine, store } = setup(transport);
    await engine.enqueue(mutation);
    await engine.sync();
    expect(store.pending).toHaveLength(0);
    expect(store.records).toContainEqual(serverRecord);
  });
});

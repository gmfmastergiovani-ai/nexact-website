import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { ToolCatalog } from "@/modules/tools/catalog/ToolCatalog";
import { tools } from "@/modules/tools/catalog/registry";
import {
  defaultNxtLocalState,
  NxtLocalStateStore,
  nxtLocalStateStorageKey,
  nxtRecentToolsLimit,
} from "@/modules/tools/framework";

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    removeItem: (key: string) => values.delete(key),
    setItem: (key: string, value: string) => void values.set(key, value),
    values,
  };
}

describe("NXT-04 workspace local", () => {
  it("renderiza catálogo útil no SSR com snapshot neutro e sem localStorage", () => {
    const html = renderToString(createElement(ToolCatalog, { tools }));

    expect(html).toContain("Workspace local");
    expect(html).toContain("Conversor de unidades de engenharia");
    expect(html).toContain("Favoritas (");
    expect(html).toContain('aria-pressed="false"');
    expect(html).not.toContain("Usadas recentemente");
    expect(html).not.toContain("localStorage");
  });

  it("persiste favoritos, recarrega e remove sem duplicar", () => {
    const storage = memoryStorage();
    const first = new NxtLocalStateStore(storage);

    first.toggleFavorite("inspetor-dxf");
    expect(new NxtLocalStateStore(storage).load().favorites).toEqual([
      "inspetor-dxf",
    ]);

    first.toggleFavorite("inspetor-dxf");
    expect(new NxtLocalStateStore(storage).load().favorites).toEqual([]);
  });

  it("sincroniza remoção externa da chave sem conservar estado obsoleto", () => {
    const storage = memoryStorage();
    const store = new NxtLocalStateStore(storage);
    const listener = vi.fn();
    store.subscribe(listener);
    store.toggleFavorite("inspetor-dxf");

    storage.values.delete(nxtLocalStateStorageKey);
    expect(store.refresh()).toEqual(defaultNxtLocalState);
    expect(listener).toHaveBeenCalled();
  });

  it("limpa somente as chaves NXT conhecidas e preserva outros produtos", () => {
    const storage = memoryStorage();
    storage.values.set("nxt:local-state:v1", "legacy");
    storage.values.set("outro-produto:state", "preservar");
    const store = new NxtLocalStateStore(storage);
    store.toggleFavorite("inspetor-dxf");

    store.clearAll();

    expect(storage.values.has("nxt:local-state:v1")).toBe(false);
    expect(storage.values.has(nxtLocalStateStorageKey)).toBe(false);
    expect(storage.values.get("outro-produto:state")).toBe("preservar");
  });

  it("ordena recentes por uso válido, deduplica, limita e limpa", () => {
    const storage = memoryStorage();
    let tick = 0;
    const store = new NxtLocalStateStore(
      storage,
      () => new Date(Date.UTC(2026, 8, 28, 12, 0, tick++)),
    );

    for (let index = 0; index < nxtRecentToolsLimit + 2; index += 1) {
      store.recordRecent(`tool-${index}`);
    }
    expect(store.load().recent).toHaveLength(nxtRecentToolsLimit);
    expect(store.load().recent[0].toolSlug).toBe("tool-11");

    store.recordRecent("tool-5");
    expect(store.load().recent[0].toolSlug).toBe("tool-5");
    expect(
      store.load().recent.filter((item) => item.toolSlug === "tool-5"),
    ).toHaveLength(1);
    expect(store.clearHistory().recent).toEqual([]);
  });

  it("mantém somente a preferência visual aprovada e permite redefini-la", () => {
    const storage = memoryStorage();
    const store = new NxtLocalStateStore(storage);

    expect(
      store.updatePreferences({ catalogDensity: "compact" }).preferences,
    ).toEqual({ catalogDensity: "compact" });
    expect(store.clearPreferences().preferences).toEqual(
      defaultNxtLocalState.preferences,
    );
  });

  it("ignora campos fora da allowlist sem regravar silenciosamente", () => {
    const storage = memoryStorage();
    const raw = JSON.stringify({
      coordinate: "123,456",
      favorites: ["cogo-direta-inversa"],
      filename: "levantamento.csv",
      preferences: {
        catalogDensity: "compact",
        precision: 8,
      },
      recent: [
        {
          result: "sensitive",
          toolSlug: "cogo-direta-inversa",
          usedAt: "2026-09-28T12:00:00.000Z",
        },
      ],
      version: defaultNxtLocalState.version,
    });
    storage.values.set(nxtLocalStateStorageKey, raw);

    const loaded = new NxtLocalStateStore(storage).load();
    expect(loaded).toEqual({
      favorites: ["cogo-direta-inversa"],
      preferences: { catalogDensity: "compact" },
      recent: [
        {
          toolSlug: "cogo-direta-inversa",
          usedAt: "2026-09-28T12:00:00.000Z",
        },
      ],
      version: defaultNxtLocalState.version,
    });
    expect(storage.values.get(nxtLocalStateStorageKey)).toBe(raw);
  });

  it("recupera JSON corrompido e versão incompatível sem apagar o original", () => {
    const corruptStorage = memoryStorage();
    corruptStorage.values.set(nxtLocalStateStorageKey, "{invalid-json");
    expect(new NxtLocalStateStore(corruptStorage).load()).toEqual(
      defaultNxtLocalState,
    );
    expect(corruptStorage.values.get(nxtLocalStateStorageKey)).toBe(
      "{invalid-json",
    );

    const oldStorage = memoryStorage();
    oldStorage.values.set(
      nxtLocalStateStorageKey,
      JSON.stringify({ ...defaultNxtLocalState, version: 1 }),
    );
    expect(new NxtLocalStateStore(oldStorage).load()).toEqual(
      defaultNxtLocalState,
    );
    expect(oldStorage.values.has(nxtLocalStateStorageKey)).toBe(true);
  });

  it("continua funcional em memória quando localStorage está bloqueado", () => {
    const blocked = {
      getItem: vi.fn(() => {
        throw new Error("blocked");
      }),
      removeItem: vi.fn(() => {
        throw new Error("blocked");
      }),
      setItem: vi.fn(() => {
        throw new Error("blocked");
      }),
    };
    const store = new NxtLocalStateStore(blocked);

    expect(store.toggleFavorite("inspetor-dxf").favorites).toEqual([
      "inspetor-dxf",
    ]);
    expect(store.recordRecent("inspetor-dxf").recent[0].toolSlug).toBe(
      "inspetor-dxf",
    );
    expect(
      store.updatePreferences({ catalogDensity: "compact" }).preferences,
    ).toEqual({ catalogDensity: "compact" });
  });

  it("conecta recentes somente aos cinco caminhos de sucesso produtivos", () => {
    const files = [
      ["con-01/Con01Tool.tsx", "conversor-unidades-engenharia"],
      ["cal-01/Cal01Tool.tsx", "inclinacao-rampa-desnivel"],
      ["top-01/Top01Tool.tsx", "cogo-direta-inversa"],
      ["top-04/Top04Tool.tsx", "normalizador-pontos-csv-txt"],
      ["cad-01/Cad01Tool.tsx", "inspetor-dxf"],
    ] as const;

    for (const [path, slug] of files) {
      const source = readFileSync(
        resolve(process.cwd(), "src/modules/tools/tools", path),
        "utf8",
      );
      expect(source).toContain(`recordRecent("${slug}")`);
      expect(source).not.toMatch(
        /recordRecent\([^)]*(coordinate|file|result)/i,
      );
    }
  });

  it("mantém o catálogo independente de engines e expõe controles acessíveis", () => {
    const catalog = readFileSync(
      resolve(process.cwd(), "src/modules/tools/catalog/ToolCatalog.tsx"),
      "utf8",
    );
    const favorite = readFileSync(
      resolve(
        process.cwd(),
        "src/modules/tools/catalog/ToolFavoriteButton.tsx",
      ),
      "utf8",
    );

    expect(catalog).not.toMatch(
      /tools\/(con-01|cal-01|top-01|top-04|cad-01)\/load/,
    );
    expect(catalog).toContain("Usadas recentemente");
    expect(catalog).toContain('aria-pressed={scope === "favorites"}');
    expect(favorite).toContain("aria-pressed={favorite}");
  });
});

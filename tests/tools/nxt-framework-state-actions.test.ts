import { describe, expect, it, vi } from "vitest";

import {
  NXT_SHARE_STATE_VERSION,
  NxtLocalStateStore,
  clearValues,
  copyText,
  createExportArtifact,
  createShareUrl,
  exportWithAdapter,
  nxtLocalStateStorageKey,
  nxtRecentToolsLimit,
  parseShareUrl,
  resetValues,
  shareOrCopy,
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

describe("estado local anônimo e versionado", () => {
  it("persiste somente favoritos, recentes e preferências", () => {
    const storage = memoryStorage();
    const store = new NxtLocalStateStore(
      storage,
      () => new Date("2026-09-27T12:00:00Z"),
    );
    store.toggleFavorite("conversor-unidades");
    store.recordRecent("conversor-unidades");
    store.updatePreferences({ catalogDensity: "compact" });

    const state = store.load();
    expect(state.favorites).toEqual(["conversor-unidades"]);
    expect(state.recent).toEqual([
      { toolSlug: "conversor-unidades", usedAt: "2026-09-27T12:00:00.000Z" },
    ]);
    expect(state.preferences.catalogDensity).toBe("compact");
    expect(storage.values.get(nxtLocalStateStorageKey)).not.toMatch(
      /coordinate|filename|input|output|result/i,
    );
  });

  it("limita recentes, limpa dados e degrada para memória quando storage falha", () => {
    const unavailable = {
      getItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    const store = new NxtLocalStateStore(unavailable);
    for (let index = 0; index < nxtRecentToolsLimit + 3; index += 1) {
      store.recordRecent(`tool-${index}`);
    }
    expect(store.load().recent).toHaveLength(nxtRecentToolsLimit);
    expect(store.toggleFavorite("tool-a").favorites).toContain("tool-a");
    expect(store.clearHistory().recent).toEqual([]);
    expect(store.toggleFavorite("coordenada=123,456").favorites).toEqual([
      "tool-a",
    ]);
    expect(store.clearAll()).toMatchObject({ favorites: [], recent: [] });
  });
});

describe("ações, compartilhamento e exportação", () => {
  const contract = {
    fields: [
      { id: "mode", sensitive: false, type: "string" },
      { id: "precision", sensitive: false, type: "number" },
    ],
    maximumUrlLength: 300,
    version: NXT_SHARE_STATE_VERSION,
  } as const;

  it("compartilha somente allowlist versionada e rejeita dados técnicos", () => {
    const created = createShareUrl(
      "https://nexact.com.br/tools/fixture?old=discard",
      { mode: "simple", precision: 2 },
      contract,
    );
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    expect(created.value).toContain("nxt_v=1");
    expect(parseShareUrl(created.value, contract)).toMatchObject({
      ok: true,
      value: { mode: "simple", precision: 2 },
    });
    expect(
      createShareUrl(
        "https://nexact.com.br/tools/fixture",
        { coordinate: "123,456" },
        contract,
      ),
    ).toMatchObject({ ok: false });
    expect(
      parseShareUrl(created.value.replace("nxt_v=1", "nxt_v=2"), contract),
    ).toMatchObject({ ok: false });
    expect(
      parseShareUrl(`${created.value}&precision=3`, contract),
    ).toMatchObject({ ok: false });
    expect(
      createShareUrl("javascript:alert(1)", { mode: "simple" }, contract),
    ).toMatchObject({ ok: false });
  });

  it("usa Web Share quando presente e clipboard como fallback", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const writeClipboard = vi.fn().mockResolvedValue(undefined);
    expect(
      await shareOrCopy(
        { share, writeClipboard },
        { title: "Fixture", url: "https://nexact.com.br/tools/fixture" },
      ),
    ).toMatchObject({ method: "share", ok: true });
    expect(share).toHaveBeenCalledOnce();

    expect(
      await shareOrCopy(
        { writeClipboard },
        { url: "https://nexact.com.br/tools/fixture" },
      ),
    ).toMatchObject({ method: "clipboard", ok: true });
    expect(
      await shareOrCopy(
        {
          share: vi.fn().mockRejectedValue(new Error("unavailable")),
          writeClipboard,
        },
        { url: "https://nexact.com.br/tools/fixture" },
      ),
    ).toMatchObject({ method: "clipboard", ok: true });
    expect(await copyText({ writeText: writeClipboard }, "42")).toMatchObject({
      ok: true,
    });
    expect(await copyText({ writeText: writeClipboard }, " ")).toMatchObject({
      ok: false,
    });
  });

  it("limpa, reinicia e exporta CSV/JSON/TXT com contrato explícito", () => {
    const defaults = { enabled: true, rows: ["A"], value: "12" };
    expect(clearValues(defaults)).toEqual({
      enabled: false,
      rows: [],
      value: "",
    });
    const reset = resetValues(defaults);
    expect(reset).toEqual(defaults);
    expect(reset).not.toBe(defaults);

    const dataset = {
      columns: [
        { id: "point", label: "Ponto" },
        { id: "distance", label: "Distância", unit: "m" },
      ],
      rows: [{ distance: 12.5, point: "P;1" }],
    };
    const csv = createExportArtifact("Resultado teste", dataset, {
      delimiter: ";",
      encoding: "utf-8",
      extension: "csv",
      format: "csv",
      includeUnits: true,
    });
    expect(csv).toMatchObject({
      filename: "resultado-teste.csv",
      encoding: "utf-8",
    });
    expect(csv.content).toContain("Distância (m)");
    expect(csv.content).toContain('"P;1";12.5');
    expect(
      createExportArtifact("Resultado", dataset, {
        encoding: "utf-8",
        extension: "json",
        format: "json",
        includeUnits: true,
      }).content,
    ).toContain('"unit": "m"');
    expect(
      createExportArtifact("Resultado", dataset, {
        encoding: "utf-8",
        extension: "txt",
        format: "txt",
        includeUnits: false,
      }).content,
    ).toContain("Ponto\tDistância");
  });

  it("isola sucesso e falha do adapter de download", async () => {
    const artifact = createExportArtifact(
      "fixture",
      { columns: [{ id: "value", label: "Valor" }], rows: [{ value: 1 }] },
      {
        encoding: "utf-8",
        extension: "csv",
        format: "csv",
        includeUnits: false,
      },
    );
    const download = vi.fn().mockResolvedValue(undefined);
    expect(await exportWithAdapter(artifact, { download })).toEqual({
      ok: true,
    });
    expect(download).toHaveBeenCalledWith(artifact);
    expect(
      await exportWithAdapter(artifact, {
        download: () => {
          throw new Error("internal");
        },
      }),
    ).toMatchObject({ ok: false });
  });
});

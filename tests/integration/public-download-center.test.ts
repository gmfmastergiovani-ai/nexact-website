import { describe, expect, it } from "vitest";

import { downloadProducts, nexactCadDownload } from "@/data/downloads";
import { formatDownloadCount } from "@/server/downloads/public-download-stats";

describe("Central pública de Downloads", () => {
  it("publica metadados oficiais do Beta sem versionar binários grandes", () => {
    expect(nexactCadDownload.size).toBe("99,27 MiB");
    expect(nexactCadDownload.sha256).toBe(
      "6B2037795B4D9BA5616EEE933DE2769A704B6DCC7EB08B38DF0B5779EA6FB3CD",
    );
    expect(nexactCadDownload.fileName).toBe(
      "NexactCAD-Beta-Setup-0.3.0-build64-x64.exe",
    );
    expect(nexactCadDownload.artifacts).toHaveLength(4);
  });

  it("mantém o endereço oficial centralizado e substituível por ambiente", () => {
    expect(nexactCadDownload.href).toBe("/downloads/nexactcad/windows");
    expect(typeof nexactCadDownload.downloadAvailable).toBe("boolean");
  });

  it("prepara contador público e histórico de downloads por versão", () => {
    expect(nexactCadDownload.downloadStats.tag).toBe(
      "nexactcad-v0.3.0-beta-build64",
    );
    expect(nexactCadDownload.downloadStats.installerExtensions).toEqual([
      ".exe",
      ".msi",
      ".zip",
    ]);
    expect(nexactCadDownload.downloadHistoryHref).toBe(
      "/downloads/nexactcad#historico-downloads",
    );
    expect(formatDownloadCount(1234)).toBe("1.234");
  });

  it("preserva o Desktop e adiciona o download específico do Vectorizer", () => {
    const available = downloadProducts.filter((product) =>
      Boolean(product.href),
    );

    expect(available).toHaveLength(2);
    expect(available[0]?.name).toBe("NexactCAD");
    expect(available[1]?.name).toBe("NexactCAD Vectorizer");
    expect(downloadProducts).toHaveLength(9);
  });
});

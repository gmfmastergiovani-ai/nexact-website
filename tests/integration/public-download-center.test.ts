import { describe, expect, it } from "vitest";

import { downloadProducts, nexactCadDownload } from "@/data/downloads";
import { formatDownloadCount } from "@/server/downloads/public-download-stats";

describe("Central pública de Downloads", () => {
  it("publica metadados oficiais do Beta sem versionar binários grandes", () => {
    expect(nexactCadDownload.size).toBe("98,30 MiB");
    expect(nexactCadDownload.sha256).toBe(
      "E0BC70F86B7A6F7EB3B24138174B6180DD394DC459600E2081866D2156475101",
    );
    expect(nexactCadDownload.fileName).toBe(
      "NexactCAD-Beta-Setup-0.2.0-build61-x64.exe",
    );
  });

  it("mantém o endereço oficial centralizado e substituível por ambiente", () => {
    expect(nexactCadDownload.href).toBe("/downloads/nexactcad/windows");
    expect(typeof nexactCadDownload.downloadAvailable).toBe("boolean");
  });

  it("prepara contador público e histórico de downloads por versão", () => {
    expect(nexactCadDownload.downloadStats.tag).toBe(
      "nexactcad-v0.2.0-beta-build61",
    );
    expect(nexactCadDownload.downloadStats.installerExtensions).toEqual([
      ".exe",
      ".msi",
    ]);
    expect(nexactCadDownload.downloadHistoryHref).toBe(
      "/downloads/nexactcad#historico-downloads",
    );
    expect(formatDownloadCount(1234)).toBe("1.234");
  });

  it("expõe somente o NexactCAD como download disponível nesta versão", () => {
    const available = downloadProducts.filter(
      (product) => product.status === "🟢 Teste Beta",
    );

    expect(available).toHaveLength(1);
    expect(available[0]?.name).toBe("NexactCAD");
    expect(downloadProducts).toHaveLength(8);
  });
});

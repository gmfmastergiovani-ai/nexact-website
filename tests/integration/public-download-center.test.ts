import { describe, expect, it } from "vitest";

import { downloadProducts, nexactCadDownload } from "@/data/downloads";
import { formatDownloadCount } from "@/server/downloads/public-download-stats";

describe("Central pública de Downloads", () => {
  it("publica metadados oficiais do Early Access sem versionar binários grandes", () => {
    expect(nexactCadDownload.size).toBe("99,42 MiB");
    expect(nexactCadDownload.sha256).toBe(
      "8BB9C68930A2CE21A89147EFA459CC91C66A929EDE495141BAADFB7D3A430FD4",
    );
    expect(nexactCadDownload.fileName).toBe(
      "NexactCAD-Setup-0.4.0-Build72-x64.exe",
    );
    expect(nexactCadDownload.artifacts).toHaveLength(1);
  });

  it("mantém o endereço oficial centralizado e substituível por ambiente", () => {
    expect(nexactCadDownload.href).toBe("/downloads/nexactcad/windows");
    expect(typeof nexactCadDownload.downloadAvailable).toBe("boolean");
  });

  it("prepara contador público e histórico de downloads por versão", () => {
    expect(nexactCadDownload.downloadStats.tag).toBe(
      "nexactcad-v0.4.0-early-access-build72",
    );
    expect(nexactCadDownload.downloadStats.installerExtensions).toEqual([
      ".exe",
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

import { describe, expect, it } from "vitest";

import { downloadProducts, nexactCadDownload } from "@/data/downloads";
import { formatDownloadCount } from "@/server/downloads/public-download-stats";

describe("Central pública de Downloads", () => {
  it("publica metadados oficiais do Early Access sem versionar binários grandes", () => {
    expect(nexactCadDownload.size).toBe("99,63 MiB");
    expect(nexactCadDownload.sha256).toBe(
      "1A28ABB871099D6A70FF73DCDA6C3F1FD54E9C6D57D89A53CFC1DCD8EA9042B5",
    );
    expect(nexactCadDownload.fileName).toBe(
      "NexactCAD-Pro-Early-Access-Setup-0.4.0-build71-x64.exe",
    );
    expect(nexactCadDownload.artifacts).toHaveLength(4);
  });

  it("mantém o endereço oficial centralizado e substituível por ambiente", () => {
    expect(nexactCadDownload.href).toBe("/downloads/nexactcad/windows");
    expect(typeof nexactCadDownload.downloadAvailable).toBe("boolean");
  });

  it("prepara contador público e histórico de downloads por versão", () => {
    expect(nexactCadDownload.downloadStats.tag).toBe(
      "nexactcad-v0.4.0-early-access-build71",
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

  it("expõe somente o NexactCAD como download disponível nesta versão", () => {
    const available = downloadProducts.filter(
      (product) => product.status === "🟣 Early Access",
    );

    expect(available).toHaveLength(1);
    expect(available[0]?.name).toBe("NexactCAD");
    expect(downloadProducts).toHaveLength(8);
  });
});

import { describe, expect, it } from "vitest";

import { GET as getNexactCadWindowsDownload } from "@/app/downloads/nexactcad/windows/route";
import { downloadProducts, nexactCadDownload } from "@/data/downloads";
import { formatDownloadCount } from "@/server/downloads/public-download-stats";

describe("Central pública de Downloads", () => {
  it("publica metadados oficiais do Early Access sem versionar binários grandes", () => {
    expect(nexactCadDownload.size).toBe("113,58 MiB");
    expect(nexactCadDownload.sha256).toBe(
      "14EB648B1F3A8476FB05E8AA0B645E724A172080C024062A9181CEAEA96F2AF4",
    );
    expect(nexactCadDownload.fileName).toBe(
      "NexactCAD-Pro-Early-Access-Setup-0.4.0-build73-x64.exe",
    );
    expect(nexactCadDownload.artifacts).toHaveLength(3);
  });

  it("mantém o endereço oficial centralizado e substituível por ambiente", () => {
    expect(nexactCadDownload.href).toBe("/downloads/nexactcad/windows");
    expect(typeof nexactCadDownload.downloadAvailable).toBe("boolean");
  });

  it("redireciona o CTA principal ao Setup canônico do Build 73", () => {
    const response = getNexactCadWindowsDownload();

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe(
      "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.4.0-3d-early-access-build73/NexactCAD-Pro-Early-Access-Setup-0.4.0-build73-x64.exe",
    );
  });

  it("prepara contador público e histórico de downloads por versão", () => {
    expect(nexactCadDownload.downloadStats.tag).toBe(
      "nexactcad-v0.4.0-3d-early-access-build73",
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

  it("preserva PDF e Desktop e publica Storage e Vectorizer", () => {
    const available = downloadProducts.filter((product) =>
      Boolean(product.href),
    );

    expect(available).toHaveLength(4);
    expect(available[0]?.name).toBe("NEXACT PDF");
    expect(available[1]?.name).toBe("NexactCAD");
    expect(available[2]?.name).toBe("NEXACT Storage");
    expect(available[3]?.name).toBe("NexactCAD Vectorizer");
    expect(downloadProducts).toHaveLength(11);
  });
});

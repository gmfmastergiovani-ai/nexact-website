import { describe, expect, it } from "vitest";

import { GET as getNexactCadWindowsDownload } from "@/app/downloads/nexactcad/windows/route";
import { downloadProducts, nexactCadDownload } from "@/data/downloads";
import { formatDownloadCount } from "@/server/downloads/public-download-stats";

describe("Central pública de Downloads", () => {
  it("publica metadados oficiais do Early Access sem versionar binários grandes", () => {
    expect(nexactCadDownload.size).toBe("100,64 MiB");
    expect(nexactCadDownload.sha256).toBe(
      "0E80F7E3D01F4647C6BD583437BE930DB8C256148D95F5C33D3EC0BC641975A1",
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
      "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.4.0-early-access-build73/NexactCAD-Pro-Early-Access-Setup-0.4.0-build73-x64.exe",
    );
  });

  it("prepara contador público e histórico de downloads por versão", () => {
    expect(nexactCadDownload.downloadStats.tag).toBe(
      "nexactcad-v0.4.0-early-access-build73",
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

import { describe, expect, it } from "vitest";

import { GET as getNexactCadWindowsDownload } from "@/app/downloads/nexactcad/windows/route";
import {
  downloadProducts,
  nexactCadDownload,
  nexactStorageDownload,
} from "@/data/downloads";
import { formatDownloadCount } from "@/server/downloads/public-download-stats";

describe("Central pública de Downloads", () => {
  it("publica metadados oficiais do Early Access sem versionar binários grandes", () => {
    expect(nexactCadDownload.size).toBe("136,48 MiB");
    expect(nexactCadDownload.sha256).toBe(
      "5C7CF11D75D5C93B9A901C3177067442D5EA9D7BFB26EF65AEB11F510C3BCEB2",
    );
    expect(nexactCadDownload.fileName).toBe(
      "NexactCAD-Setup-0.4.0-Build81-x64.exe",
    );
    expect(nexactCadDownload.artifacts).toHaveLength(3);
  });

  it("mantém o endereço oficial centralizado e substituível por ambiente", () => {
    expect(nexactCadDownload.href).toBe("/downloads/nexactcad/windows");
    expect(typeof nexactCadDownload.downloadAvailable).toBe("boolean");
  });

  it("redireciona o CTA principal ao Setup canônico do Build 81", () => {
    const response = getNexactCadWindowsDownload();

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe(
      "https://github.com/gmfmastergiovani-ai/nexact-releases/releases/download/nexactcad-v0.4.0-integrated-early-access-build81/NexactCAD-Setup-0.4.0-Build81-x64.exe",
    );
  });

  it("prepara contador público e histórico de downloads por versão", () => {
    expect(nexactCadDownload.downloadStats.tag).toBe(
      "nexactcad-v0.4.0-integrated-early-access-build81",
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
    expect(downloadProducts).toHaveLength(10);
  });

  it("consolida Rotina Fácil como módulo do Agenda Fácil sem download independente", () => {
    const agendaFacil = downloadProducts.find(
      (product) => product.name === "Agenda Fácil",
    );

    expect(
      downloadProducts.some((product) => product.name === "Rotina Fácil"),
    ).toBe(false);
    expect(agendaFacil).toMatchObject({
      distribution: { packageName: "com.nexact.facilapps" },
      name: "Agenda Fácil",
      platform: "Android · com.nexact.facilapps",
      version: null,
    });
    expect(agendaFacil?.href).toBeUndefined();
    expect(agendaFacil?.downloadHref).toBeUndefined();
    expect(agendaFacil?.description).toContain("organização de rotinas");
    expect(agendaFacil?.description).toContain("Assistente Fácil");
    expect(agendaFacil?.distribution?.googlePlayHref).toBeUndefined();
    expect(agendaFacil?.distribution?.apkHref).toBeUndefined();
  });

  it("mantém o CTA do Storage no domínio oficial", () => {
    const storage = downloadProducts.find(
      (product) => product.name === "NEXACT Storage",
    );

    expect(storage?.downloadHref).toBe(
      `/downloads/nexact-storage/${nexactStorageDownload.fileName}`,
    );
    expect(storage?.downloadHref).not.toMatch(/^https?:\/\//);
  });
});

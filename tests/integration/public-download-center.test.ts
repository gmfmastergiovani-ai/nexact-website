import { describe, expect, it } from "vitest";

import { downloadProducts, nexactCadDownload } from "@/data/downloads";

describe("Central pública de Downloads", () => {
  it("publica metadados oficiais do Beta sem versionar binários grandes", () => {
    expect(nexactCadDownload.size).toBe("99,24 MiB");
    expect(nexactCadDownload.sha256).toBe(
      "F900C90498140C8898B948DCEFCCA0499EDAEAC1AF7CA23D4C3BECCCCB0D5A5D",
    );
    expect(nexactCadDownload.fileName).toBe(
      "nexactcad-beta-v0-1-0-build50-windows-x64.exe",
    );
  });

  it("mantém o endereço oficial centralizado e substituível por ambiente", () => {
    expect(nexactCadDownload.href).toMatch(/^(https?:\/\/|mailto:)/i);
    expect(typeof nexactCadDownload.downloadAvailable).toBe("boolean");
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

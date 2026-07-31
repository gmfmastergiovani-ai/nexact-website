import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { downloadProducts, nexactCadDownload } from "@/data/downloads";

const installerPath = resolve(
  process.cwd(),
  "public/assets/downloads/nexactcad/nexactcad-beta-v0-1-0-build50-windows-x64.exe",
);

const sha256 = (path: string) =>
  new Promise<string>((resolveHash, reject) => {
    const hash = createHash("sha256");
    const stream = createReadStream(path);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("error", reject);
    stream.on("end", () => resolveHash(hash.digest("hex").toUpperCase()));
  });

describe("Central pública de Downloads", () => {
  it("publica o instalador Beta íntegro com tamanho e checksum documentados", async () => {
    const installer = await stat(installerPath);

    expect(installer.size).toBe(104_057_022);
    await expect(sha256(installerPath)).resolves.toBe(nexactCadDownload.sha256);
  });

  it("mantém o endereço oficial centralizado e substituível por ambiente", () => {
    expect(nexactCadDownload.href).toMatch(
      /^(https?:\/\/|\/assets\/downloads\/nexactcad\/)/i,
    );
    expect(nexactCadDownload.fileName).toBe(
      "nexactcad-beta-v0-1-0-build50-windows-x64.exe",
    );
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

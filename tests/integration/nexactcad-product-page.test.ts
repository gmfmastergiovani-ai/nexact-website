import { access, stat } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { nexactCadDownload } from "@/data/downloads";
import { nexactCadProduct } from "@/data/nexactcad";

describe("Página oficial do NexactCAD", () => {
  it("publica uma galeria completa usando evidências reais existentes", async () => {
    expect(nexactCadProduct.gallery).toHaveLength(4);

    await Promise.all(
      nexactCadProduct.gallery.map(async (image) => {
        const file = resolve(process.cwd(), "public", image.src.slice(1));
        await access(file);
        await expect(stat(file)).resolves.toMatchObject({
          isFile: expect.any(Function),
        });
      }),
    );
  });

  it("descreve somente grupos funcionais existentes no Beta", () => {
    expect(nexactCadProduct.featureGroups.map((group) => group.title)).toEqual([
      "Desenho 2D",
      "Edição e organização",
      "Precisão",
      "Arquivos e saída",
    ]);
    expect(JSON.stringify(nexactCadProduct.featureGroups)).not.toMatch(
      /\bBIM\b|Premium|em breve/i,
    );
  });

  it("reutiliza a versão oficial definida pela Central de Downloads", () => {
    expect(nexactCadDownload.version).toBe("0.1.0 Beta");
    expect(nexactCadDownload.build).toBe("50");
    expect(nexactCadDownload.href).toMatch(
      /^(https?:\/\/|\/assets\/downloads\/nexactcad\/)/i,
    );
  });
});

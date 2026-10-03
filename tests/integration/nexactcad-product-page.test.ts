import { access, stat } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { nexactCadDownload } from "@/data/downloads";
import { nexactCadPaidEarlyAccess, nexactCadProduct } from "@/data/nexactcad";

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

  it("descreve somente grupos funcionais existentes no Early Access", () => {
    expect(nexactCadProduct.featureGroups.map((group) => group.title)).toEqual([
      "Desenho 2D",
      "Edição e organização",
      "Precisão",
      "Arquivos e saída",
      "Architecture Early Access",
      "Topography/Terrain Early Access",
      "Workspace 3D Early Access",
      "Inspeção espacial",
    ]);
    expect(JSON.stringify(nexactCadProduct.featureGroups)).not.toMatch(
      /\bBIM\b|Premium|em breve/i,
    );
  });

  it("reutiliza a versão oficial definida pela Central de Downloads", () => {
    expect(nexactCadDownload.version).toBe("0.4.0 Integrated Early Access");
    expect(nexactCadDownload.build).toBe("81");
    expect(nexactCadDownload.href).toBe("/downloads/nexactcad/windows");
  });

  it("preserva a oferta PRO existente e promove o Build 81", () => {
    expect(nexactCadPaidEarlyAccess.offers).toMatchObject([
      { label: "Mensal", price: "R$ 49,90", period: "por mês" },
      { label: "Anual", price: "R$ 499,00", period: "por ano" },
    ]);
    expect(nexactCadPaidEarlyAccess.cta.href).toMatch(/^mailto:/);
    expect(nexactCadPaidEarlyAccess.capabilities).toHaveLength(8);
    expect(nexactCadDownload.build).toBe("81");
  });
});

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("Página pública de compatibilidade DWG", () => {
  it("explica o fluxo assistido sem prometer suporte nativo ou automático", async () => {
    const source = await readFile(
      resolve(process.cwd(), "src/app/compatibilidade/dwg/page.tsx"),
      "utf8",
    );

    expect(source).toContain("DWG → conversor → DXF → NexactCAD");
    expect(source).toContain("NexactCAD → DXF → conversor → DWG");
    expect(source).toContain("Compatibility Pack em planejamento");
    expect(source).not.toMatch(
      /suporte DWG nativo disponível|conversão DWG automática disponível/i,
    );
  });

  it("documenta limites do perfil certificado e a responsabilidade de terceiros", async () => {
    const source = await readFile(
      resolve(process.cwd(), "src/app/compatibilidade/dwg/page.tsx"),
      "utf8",
    );

    for (const limitation of [
      "INSERT",
      "HATCH",
      "SPLINE",
      "3DSOLID",
      "tubulação de processo",
      "anotações especializadas",
    ]) {
      expect(source).toContain(limitation);
    }
    expect(source).toContain("não redistribui");
    expect(source).toContain("não declara parceria");
  });
});

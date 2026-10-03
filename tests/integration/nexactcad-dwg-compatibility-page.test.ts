import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("Página pública de compatibilidade DWG", () => {
  it("explica o fluxo direto sem prometer compatibilidade universal", async () => {
    const source = await readFile(
      resolve(process.cwd(), "src/app/compatibilidade/dwg/page.tsx"),
      "utf8",
    );

    expect(source).toContain("DWG → worker offline → NexactCAD");
    expect(source).toContain("NexactCAD → preflight → DWG AC1032");
    expect(source).toContain("Perfil homologado em evolução");
    expect(source).toContain(
      "não promete round-trip perfeito para todo objeto DWG",
    );
    expect(source).not.toMatch(
      /round-trip perfeito garantido|compatibilidade universal garantida/i,
    );
  });

  it("documenta limites do perfil certificado e o fail-safe", async () => {
    const source = await readFile(
      resolve(process.cwd(), "src/app/compatibilidade/dwg/page.tsx"),
      "utf8",
    );

    for (const limitation of [
      "sólidos 3D",
      "tubulação de processo",
      "anotações especializadas",
      "AC1032",
    ]) {
      expect(source).toContain(limitation);
    }
    expect(source).toContain("nunca sobrescreve silenciosamente");
    expect(source).toContain("sem corromper o documento de origem");
  });
});

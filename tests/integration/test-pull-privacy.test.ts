import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

async function source(path: string) {
  return readFile(resolve(root, path), "utf8");
}

describe("NTP-09P — política pública do NEXACT Test Pull", () => {
  it("publica rota, metadata canônica, schema e data específica", async () => {
    const page = await source("src/app/privacy-test-pull/page.tsx");

    expect(page).toContain('const path = "/privacy-test-pull"');
    expect(page).toContain("Privacidade do NEXACT Test Pull");
    expect(page).toContain("<PageSchema");
    expect(page).toContain('lastUpdated="13 de outubro de 2026"');
  });

  it("descreve somente os tratamentos efetivos da versão Beta", async () => {
    const page = await source("src/app/privacy-test-pull/page.tsx");

    expect(page).toContain("banco SQLite no dispositivo");
    expect(page).toContain("não possui sincronização automática");
    expect(page).toContain("Compartilhamento voluntário");
    expect(page).toContain("feedback@nexact.com.br");
    expect(page).toContain("não configura analytics");
    expect(page).not.toMatch(/assinatura digital|ICP-Brasil/i);
  });

  it("inclui a política específica no sitemap", async () => {
    const sitemap = await source("src/app/sitemap.ts");

    expect(sitemap).toContain('"/privacy-test-pull"');
  });
});

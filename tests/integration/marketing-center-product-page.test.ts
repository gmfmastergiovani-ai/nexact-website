import { readFile, stat } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import {
  marketingCenterCapabilities,
  marketingCenterFaqs,
  marketingCenterJourney,
  nmcApplicationUrl,
} from "@/data/marketing-center";

const root = process.cwd();

async function source(path: string) {
  return readFile(resolve(root, path), "utf8");
}

describe("NMC-CP03 — página pública do Marketing Center", () => {
  it("publica a rota com metadata, canonical e headings semânticos", async () => {
    const page = await source("src/app/marketing-center/page.tsx");

    expect(page).toContain(
      "NEXACT Marketing Center | Marketing em um só lugar",
    );
    expect(page).toContain('canonical: "/marketing-center"');
    expect(page).toContain('as="h1"');
    expect(page).toContain("Commercial Preview");
    expect(page).toContain("<PageSchema");
  });

  it("mantém o CTA externo no destino oficial sem transportar token", async () => {
    const page = await source("src/app/marketing-center/page.tsx");

    expect(nmcApplicationUrl).toBe(
      "https://nexact-marketing-center.giovani-mf.chatgpt.site/",
    );
    expect(page).toContain('rel="noopener noreferrer"');
    expect(page).toContain('target="_blank"');
    expect(nmcApplicationUrl).not.toMatch(/[?&#](token|key|secret)=/i);
  });

  it("explica as capacidades sem oferta pública ou pricing definitivo", async () => {
    const page = await source("src/app/marketing-center/page.tsx");
    const content = `${page}\n${JSON.stringify(marketingCenterFaqs)}`;

    expect(marketingCenterCapabilities).toHaveLength(8);
    expect(marketingCenterJourney).toHaveLength(9);
    expect(marketingCenterFaqs).toHaveLength(5);
    expect(content).not.toMatch(
      /Criar conta|Começar grátis|Comprar agora|Checkout|R\$\s*\d/i,
    );
    expect(content).toContain(
      "Planos e condições comerciais estão em definição para o piloto",
    );
  });

  it("integra a rota à descoberta de produtos e ao sitemap", async () => {
    const [productsPage, navigation, sitemap] = await Promise.all([
      source("src/app/produtos/page.tsx"),
      source("src/data/navigation.ts"),
      source("src/app/sitemap.ts"),
    ]);

    expect(productsPage).toContain('href="/marketing-center"');
    expect(navigation).toContain(
      '{ href: "/marketing-center", label: "Marketing Center" }',
    );
    expect(sitemap).toContain('"/marketing-center"');
  });

  it("usa uma arte social própria e válida", async () => {
    const assetPath = resolve(
      root,
      "public/assets/social/opengraph/og-marketing-center.png",
    );
    const file = await readFile(assetPath);
    const details = await stat(assetPath);

    expect(details.size).toBeGreaterThan(100_000);
    expect(file.subarray(1, 4).toString("ascii")).toBe("PNG");
    expect(file.readUInt32BE(16)).toBe(1536);
    expect(file.readUInt32BE(20)).toBe(1024);
  });

  it("mantém FAQ nativo e representação visual corretamente identificada", async () => {
    const page = await source("src/app/marketing-center/page.tsx");

    expect(page).toContain("<details");
    expect(page).toContain("<summary");
    expect(page).toContain(
      "Representação conceitual baseada na Commercial Preview atual.",
    );
    expect(page).not.toContain("dangerouslySetInnerHTML");
  });

  it("mantém migrations fora do build da Vercel", async () => {
    const prebuild = await source("scripts/vercel-prebuild.mjs");

    expect(prebuild).toContain('process.env.VERCEL?.trim() === "1"');
    expect(prebuild).toContain('runPrisma(["migrate", "deploy"])');
  });
});

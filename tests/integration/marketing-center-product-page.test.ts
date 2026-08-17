import { readFile, stat } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import {
  commercialPreviewCapabilities,
  marketingCenterCapabilities,
  marketingCenterCtas,
  marketingCenterFaqs,
  marketingCenterJourney,
  nmcAccessPath,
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

  it("mantém o CTA em uma rota institucional sem expor a origem técnica", async () => {
    const [page, route] = await Promise.all([
      source("src/app/marketing-center/page.tsx"),
      source("src/app/marketing-center/acessar/route.ts"),
    ]);

    expect(nmcAccessPath).toBe("/marketing-center/acessar");
    expect(page).not.toContain("chatgpt.site");
    expect(page).not.toContain("=chatgpt.com");
    expect(route).toContain("process.env.NMC_APPLICATION_URL");
    expect(route).toContain('destination.protocol !== "https:"');
    expect(route).toContain('new URL("/contato", request.url)');
    expect(route).toContain("NextResponse.redirect(destination, 307)");
    expect(page).toContain('rel="noopener noreferrer"');
    expect(page).toContain('target="_blank"');
    expect(nmcAccessPath).not.toMatch(/[?&#](token|key|secret)=/i);
  });

  it("classifica e valida todos os CTAs da página", () => {
    expect(marketingCenterCtas).toEqual({
      internal: "#proposta",
      application: "/marketing-center/acessar",
      contact: "/contato",
    });
    expect(marketingCenterCtas.internal).toMatch(/^#[a-z-]+$/);
    expect(marketingCenterCtas.contact).toMatch(/^\/[a-z-]+$/);
  });

  it("explica a experiência navegável e os efeitos externos bloqueados", async () => {
    const page = await source("src/app/marketing-center/page.tsx");

    expect(commercialPreviewCapabilities).toHaveLength(3);
    expect(commercialPreviewCapabilities.map((item) => item.title)).toEqual([
      "Explore e configure",
      "Crie e edite",
      "Simule com segurança",
    ]);
    expect(page).toContain("commercialPreviewCapabilities.map");
    expect(page).toContain("efeitos externos");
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

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import sitemap from "@/app/sitemap";
import { generateMetadata as generateToolMetadata } from "@/app/tools/[toolSlug]/page";
import { generateMetadata as generateCategoryMetadata } from "@/app/tools/categoria/[categoria]/page";
import { publishedTools, tools } from "@/modules/tools/catalog/registry";
import { Flu01Tool } from "@/modules/tools/tools/flu-01/Flu01Tool";
import { freshDefaultFlu01State } from "@/modules/tools/tools/flu-01/model";
import {
  createFlu01ShareUrl,
  parseFlu01ShareUrl,
} from "@/modules/tools/tools/flu-01/share";

afterEach(() => vi.unstubAllEnvs());

describe("FLU-01 catálogo, descoberta e UX", () => {
  it("preserva FLU-01 no catálogo 39/16 e na categoria de fluidos", async () => {
    expect(tools).toHaveLength(39);
    expect(publishedTools).toHaveLength(16);
    expect(tools.find((tool) => tool.id === "FLU-01")).toMatchObject({
      category: "hidraulica-fluidos",
      executionMode: "client",
      seo: { indexable: true },
      slug: "vazao-velocidade-pressao",
      status: "available",
    });
    vi.stubEnv("NXT_ENABLED", "true");
    const metadata = await generateToolMetadata({
      params: Promise.resolve({ toolSlug: "vazao-velocidade-pressao" }),
    });
    expect(metadata.alternates?.canonical).toBe(
      "/tools/vazao-velocidade-pressao",
    );
    expect(metadata.robots).toMatchObject({ follow: true, index: true });
    const category = await generateCategoryMetadata({
      params: Promise.resolve({ categoria: "hidraulica-fluidos" }),
    });
    expect(category.robots).toMatchObject({ follow: true, index: true });
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(
      "https://nexact.com.br/tools/vazao-velocidade-pressao",
    );
    expect(urls).toContain(
      "https://nexact.com.br/tools/categoria/hidraulica-fluidos",
    );
  });

  it("renderiza os três módulos, segurança, referências e acessibilidade", () => {
    const html = renderToStaticMarkup(createElement(Flu01Tool));
    expect(html).toContain("Vazão e velocidade");
    expect(html).toContain("Vazão mássica");
    expect(html).toContain("Pressão e carga");
    expect(html).toContain("diâmetro interno/hidráulico");
    expect(html).toContain("não entra em nenhuma fórmula");
    expect(html).toContain("não são perda de pressão");
    expect(html).toContain("Reynolds");
    expect(html).toContain("BIPM");
    expect(html).toContain("EPANET 2.2");
    expect(html).toContain("Rugosidade de referência");
    expect(html.match(/<tr/g)).toHaveLength(12);
    expect(html).toContain("0,001524 mm");
    expect(html).toContain("Definir conforme produto e condição");
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("sm:grid-cols-2");
  });

  it("compartilha apenas estado escalar por ação explícita", () => {
    const shared = createFlu01ShareUrl(
      "https://nexact.com.br/tools/vazao-velocidade-pressao",
      freshDefaultFlu01State(),
    );
    expect(shared.ok).toBe(true);
    if (!shared.ok) return;
    expect(shared.value).not.toMatch(/file|filename|raw|result|token/i);
    expect(parseFlu01ShareUrl(shared.value)).toMatchObject({
      ok: true,
      value: { mode: "continuity", fluidPreset: "water" },
    });
  });
});

describe("FLU-01 arquitetura, bundle e privacidade", () => {
  it("mantém engine lazy e catálogos desacoplados do bundle global", async () => {
    const [engine, loader, component, registry, shell] = await Promise.all([
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/flu-01/engine.ts"),
        "utf8",
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/flu-01/load.ts"),
        "utf8",
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/flu-01/Flu01Tool.tsx"),
        "utf8",
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/catalog/registry.ts"),
        "utf8",
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/catalog/ToolShell.tsx"),
        "utf8",
      ),
    ]);
    expect(loader).toContain('import("./engine")');
    expect(component).toContain('from "./load"');
    expect(component).not.toContain('from "./engine"');
    expect(engine).not.toMatch(/roughness|Reynolds|Darcy|friction/i);
    expect(registry).not.toMatch(/flu-01\/(?:engine|units)/);
    expect(shell).not.toMatch(/flu-01\/(?:engine|units)/);
  });

  it("não envia, persiste nem registra dados técnicos", async () => {
    const directory = resolve(process.cwd(), "src/modules/tools/tools/flu-01");
    const sources = await Promise.all(
      ["Flu01Tool.tsx", "engine.ts", "share.ts"].map((file) =>
        readFile(resolve(directory, file), "utf8"),
      ),
    );
    expect(sources.join("\n")).not.toMatch(
      /fetch\(|XMLHttpRequest|FormData|sendBeacon|localStorage|sessionStorage|console\.(?:log|info|warn|error)/,
    );
  });
});

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { generateMetadata as generateToolMetadata } from "@/app/tools/[toolSlug]/page";
import { generateMetadata as generateCategoryMetadata } from "@/app/tools/categoria/[categoria]/page";
import { generateMetadata as generateCatalogMetadata } from "@/app/tools/page";
import { getMainNavigation } from "@/data/navigation";
import {
  firstWaveTools,
  publishedTools,
  toolCategories,
  tools,
  validateToolRegistry,
} from "@/modules/tools/catalog";
import {
  isSafeNxtAnalyticsEvent,
  nxtAnalyticsPolicy,
} from "@/modules/tools/framework";
import {
  getRuntimeFeatureFlags,
  isNexactToolsEnabled,
} from "@/server/config/feature-flags";

afterEach(() => vi.unstubAllEnvs());

describe("NXT runtime feature flag", () => {
  it("é opt-in e usa uma fonte server-side tipada", () => {
    expect(isNexactToolsEnabled({})).toBe(false);
    expect(isNexactToolsEnabled({ NXT_ENABLED: "true" })).toBe(true);
    expect(getRuntimeFeatureFlags({ NXT_ENABLED: "1" }).nexactTools).toBe(true);
    expect(getRuntimeFeatureFlags({ NXT_ENABLED: "off" }).nexactTools).toBe(
      false,
    );
  });

  it("não altera a navegação quando desligado e adiciona uma única entrada quando ligado", () => {
    expect(
      getMainNavigation(false).some((item) => item.href === "/tools"),
    ).toBe(false);
    expect(
      getMainNavigation(true).filter((item) => item.href === "/tools"),
    ).toHaveLength(1);
  });
});

describe("catálogo tipado do NEXACT Tools", () => {
  it("registra 39 ferramentas, onze categorias e preserva os cinco shells da primeira onda", () => {
    expect(tools).toHaveLength(39);
    expect(toolCategories).toHaveLength(11);
    expect(firstWaveTools.map((tool) => tool.id).sort()).toEqual(
      ["CAD-01", "CAL-01", "CON-01", "TOP-01", "TOP-04"].sort(),
    );
  });

  it("mantém ids e slugs únicos e contratos válidos", () => {
    expect(new Set(tools.map((tool) => tool.id)).size).toBe(tools.length);
    expect(new Set(tools.map((tool) => tool.slug)).size).toBe(tools.length);
    expect(validateToolRegistry(tools)).toHaveLength(39);
  });

  it("rejeita duplicidade de id e slug", () => {
    expect(() => validateToolRegistry([tools[0], tools[0]])).toThrow(
      /Duplicate NXT tool id/,
    );
  });

  it("preserva a primeira onda e publica onze expansões pós-v1", () => {
    expect(publishedTools.map((tool) => tool.id)).toEqual([
      "CAL-01",
      "CALC-01",
      "CALC-02",
      "CON-01",
      "CAD-01",
      "TOP-01",
      "TOP-04",
      "STR-01",
      "ELE-01",
      "ELE-02",
      "ELE-03",
      "ELE-04",
      "FLU-01",
      "FLU-02",
      "FLU-03",
      "FLU-04",
    ]);
    expect(
      tools
        .filter(
          (tool) =>
            ![
              "CAD-01",
              "CAL-01",
              "CON-01",
              "TOP-01",
              "TOP-04",
              "STR-01",
              "ELE-01",
              "ELE-02",
              "ELE-03",
              "ELE-04",
              "CALC-01",
              "CALC-02",
              "FLU-01",
              "FLU-02",
              "FLU-03",
              "FLU-04",
            ].includes(tool.id),
        )
        .every(
          (tool) => tool.status !== "available" && tool.seo.indexable === false,
        ),
    ).toBe(true);
  });
});

describe("SEO e descoberta protegidos por flag", () => {
  it("indexa somente catálogo, categorias publicadas e ferramentas disponíveis", async () => {
    vi.stubEnv("NXT_ENABLED", "true");
    const catalogMetadata = generateCatalogMetadata();
    const converterCategoryMetadata = await generateCategoryMetadata({
      params: Promise.resolve({ categoria: "conversores" }),
    });
    const calculatorCategoryMetadata = await generateCategoryMetadata({
      params: Promise.resolve({ categoria: "calculadoras" }),
    });
    const surveyCategoryMetadata = await generateCategoryMetadata({
      params: Promise.resolve({ categoria: "topografia-geodesia" }),
    });
    const cadCategoryMetadata = await generateCategoryMetadata({
      params: Promise.resolve({ categoria: "cad" }),
    });
    const structuresCategoryMetadata = await generateCategoryMetadata({
      params: Promise.resolve({ categoria: "estruturas" }),
    });
    const electricalCategoryMetadata = await generateCategoryMetadata({
      params: Promise.resolve({ categoria: "eletrica" }),
    });
    const fluidsCategoryMetadata = await generateCategoryMetadata({
      params: Promise.resolve({ categoria: "hidraulica-fluidos" }),
    });
    const con01Metadata = await generateToolMetadata({
      params: Promise.resolve({
        toolSlug: "conversor-unidades-engenharia",
      }),
    });
    const cal01Metadata = await generateToolMetadata({
      params: Promise.resolve({ toolSlug: "inclinacao-rampa-desnivel" }),
    });
    const top01Metadata = await generateToolMetadata({
      params: Promise.resolve({ toolSlug: "cogo-direta-inversa" }),
    });
    const top04Metadata = await generateToolMetadata({
      params: Promise.resolve({ toolSlug: "normalizador-pontos-csv-txt" }),
    });
    const dxfMetadata = await generateToolMetadata({
      params: Promise.resolve({ toolSlug: "inspetor-dxf" }),
    });
    const str01Metadata = await generateToolMetadata({
      params: Promise.resolve({
        toolSlug: "diagramas-esforco-cortante-momento-fletor",
      }),
    });
    const ele01Metadata = await generateToolMetadata({
      params: Promise.resolve({
        toolSlug: "calculadora-grandezas-eletricas",
      }),
    });
    const ele04Metadata = await generateToolMetadata({
      params: Promise.resolve({
        toolSlug: "selecao-secao-condutores",
      }),
    });
    const flu01Metadata = await generateToolMetadata({
      params: Promise.resolve({ toolSlug: "vazao-velocidade-pressao" }),
    });
    const flu02Metadata = await generateToolMetadata({
      params: Promise.resolve({ toolSlug: "perda-de-carga-reynolds" }),
    });

    expect(catalogMetadata.alternates?.canonical).toBe("/tools");
    expect(catalogMetadata.robots).toMatchObject({ index: true });
    expect(converterCategoryMetadata.robots).toMatchObject({ index: true });
    expect(calculatorCategoryMetadata.robots).toMatchObject({ index: true });
    expect(surveyCategoryMetadata.robots).toMatchObject({ index: true });
    expect(cadCategoryMetadata.robots).toMatchObject({ index: true });
    expect(structuresCategoryMetadata.robots).toMatchObject({ index: true });
    expect(electricalCategoryMetadata.robots).toMatchObject({ index: true });
    expect(fluidsCategoryMetadata.robots).toMatchObject({ index: true });
    expect(con01Metadata.alternates?.canonical).toBe(
      "/tools/conversor-unidades-engenharia",
    );
    expect(con01Metadata.robots).toMatchObject({ follow: true, index: true });
    expect(cal01Metadata.alternates?.canonical).toBe(
      "/tools/inclinacao-rampa-desnivel",
    );
    expect(cal01Metadata.robots).toMatchObject({ follow: true, index: true });
    expect(top01Metadata.alternates?.canonical).toBe(
      "/tools/cogo-direta-inversa",
    );
    expect(top01Metadata.robots).toMatchObject({ follow: true, index: true });
    expect(top04Metadata.alternates?.canonical).toBe(
      "/tools/normalizador-pontos-csv-txt",
    );
    expect(top04Metadata.robots).toMatchObject({ follow: true, index: true });
    expect(dxfMetadata.alternates?.canonical).toBe("/tools/inspetor-dxf");
    expect(dxfMetadata.robots).toMatchObject({ follow: true, index: true });
    expect(str01Metadata.alternates?.canonical).toBe(
      "/tools/diagramas-esforco-cortante-momento-fletor",
    );
    expect(str01Metadata.robots).toMatchObject({ follow: true, index: true });
    expect(ele01Metadata.alternates?.canonical).toBe(
      "/tools/calculadora-grandezas-eletricas",
    );
    expect(ele01Metadata.robots).toMatchObject({ follow: true, index: true });
    expect(ele04Metadata.alternates?.canonical).toBe(
      "/tools/selecao-secao-condutores",
    );
    expect(ele04Metadata.robots).toMatchObject({ follow: true, index: true });
    expect(flu01Metadata.alternates?.canonical).toBe(
      "/tools/vazao-velocidade-pressao",
    );
    expect(flu01Metadata.robots).toMatchObject({ follow: true, index: true });
    expect(flu02Metadata.alternates?.canonical).toBe(
      "/tools/perda-de-carga-reynolds",
    );
    expect(flu02Metadata.robots).toMatchObject({ follow: true, index: true });
  });

  it("inclui somente rotas publicadas no sitemap e abre crawling com a flag ligada", () => {
    vi.stubEnv("NXT_ENABLED", "true");
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain("https://nexact.com.br/tools");
    expect(urls).toContain("https://nexact.com.br/tools/categoria/conversores");
    expect(urls).toContain(
      "https://nexact.com.br/tools/categoria/calculadoras",
    );
    expect(urls).toContain(
      "https://nexact.com.br/tools/categoria/topografia-geodesia",
    );
    expect(urls).toContain("https://nexact.com.br/tools/categoria/cad");
    expect(urls).toContain("https://nexact.com.br/tools/categoria/estruturas");
    expect(urls).toContain("https://nexact.com.br/tools/categoria/eletrica");
    expect(urls).toContain(
      "https://nexact.com.br/tools/categoria/hidraulica-fluidos",
    );
    expect(urls).toContain(
      "https://nexact.com.br/tools/calculadora-grandezas-eletricas",
    );
    expect(urls).toContain(
      "https://nexact.com.br/tools/conversor-unidades-engenharia",
    );
    expect(urls).toContain(
      "https://nexact.com.br/tools/inclinacao-rampa-desnivel",
    );
    expect(urls).toContain("https://nexact.com.br/tools/cogo-direta-inversa");
    expect(urls).toContain(
      "https://nexact.com.br/tools/normalizador-pontos-csv-txt",
    );
    expect(urls).toContain("https://nexact.com.br/tools/inspetor-dxf");
    expect(urls).toContain(
      "https://nexact.com.br/tools/diagramas-esforco-cortante-momento-fletor",
    );
    expect(urls).toContain(
      "https://nexact.com.br/tools/selecao-secao-condutores",
    );
    expect(urls).toContain(
      "https://nexact.com.br/tools/vazao-velocidade-pressao",
    );
    expect(urls).toContain(
      "https://nexact.com.br/tools/perda-de-carga-reynolds",
    );
    const rules = robots().rules;
    expect(JSON.stringify(rules)).not.toContain('"/tools"');
  });

  it("mantém todo o NXT fora de descoberta quando a flag está desligada", () => {
    vi.stubEnv("NXT_ENABLED", "false");
    expect(generateCatalogMetadata().robots).toMatchObject({ index: false });
    expect(sitemap().some((entry) => entry.url.includes("/tools"))).toBe(false);
    expect(JSON.stringify(robots().rules)).toContain("/tools");
  });
});

describe("analytics e budgets da fundação", () => {
  it("mantém coleta desligada e rejeita chaves de payload técnico", () => {
    expect(nxtAnalyticsPolicy.collectionEnabled).toBe(false);
    expect(
      isSafeNxtAnalyticsEvent({
        event: "nxt.tool_viewed",
        toolId: "CAD-01",
      }),
    ).toBe(true);
    expect(
      isSafeNxtAnalyticsEvent({
        event: "nxt.tool_viewed",
        coordinate: "sensitive",
      }),
    ).toBe(false);
  });

  it("não contém engines, parsers ou imports pesados nas rotas NXT", async () => {
    const routeFiles = [
      "src/app/tools/page.tsx",
      "src/app/tools/categoria/[categoria]/page.tsx",
      "src/app/tools/[toolSlug]/page.tsx",
      "src/modules/tools/catalog/ToolCatalog.tsx",
      "src/modules/tools/catalog/ToolShell.tsx",
    ];
    const sources = await Promise.all(
      routeFiles.map((file) => readFile(resolve(process.cwd(), file), "utf8")),
    );
    const joined = sources.join("\n");
    expect(joined).not.toMatch(
      /dxf-parser|three|proj4|papaparse|engine\.calculate/i,
    );
    expect(joined).toContain("Nenhum cálculo, conversão, parsing ou");
  });

  it("mantém rótulos, regiões vivas e foco visível na interação do catálogo", async () => {
    const source = await readFile(
      resolve(process.cwd(), "src/modules/tools/catalog/ToolCatalog.tsx"),
      "utf8",
    );
    expect(source).toContain("<label");
    expect(source).toContain('aria-live="polite"');
    expect(source).toContain("focus-visible:outline");
  });
});

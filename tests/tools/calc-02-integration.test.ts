import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import sitemap from "@/app/sitemap";
import { generateMetadata } from "@/app/tools/[toolSlug]/page";
import {
  getToolBySlug,
  publishedTools,
  tools,
} from "@/modules/tools/catalog/registry";
import { Calc02Tool } from "@/modules/tools/tools/calc-02/Calc02Tool";

afterEach(() => vi.unstubAllEnvs());

describe("CALC-02 catálogo, noindex e UI", () => {
  it("reserva slug em Matemática sem publicar a ferramenta", async () => {
    const tool = getToolBySlug("calculadora-grafica");
    expect(tools).toHaveLength(32);
    expect(publishedTools).toHaveLength(8);
    expect(tool).toMatchObject({
      access: "free-anonymous",
      category: "matematica",
      executionMode: "client",
      id: "CALC-02",
      seo: { indexable: false },
      status: "coming-soon",
    });

    vi.stubEnv("NXT_ENABLED", "true");
    const metadata = await generateMetadata({
      params: Promise.resolve({ toolSlug: "calculadora-grafica" }),
    });
    expect(metadata.alternates?.canonical).toBe("/tools/calculadora-grafica");
    expect(metadata.robots).toMatchObject({ follow: false, index: false });
    expect(sitemap().map((entry) => entry.url)).not.toContain(
      "https://nexact.com.br/tools/calculadora-grafica",
    );
  });

  it("renderiza seis funções, modos angulares e alternativas acessíveis", () => {
    const html = renderToStaticMarkup(createElement(Calc02Tool));
    expect(html.match(/id="f\d-expression"/g)).toHaveLength(6);
    expect(html).toContain('aria-label="Modo angular"');
    expect(html).toContain("DEG");
    expect(html).toContain("RAD");
    expect(html).toContain("GRAD");
    expect(html).toContain("Limpar dados locais");
    expect(html).toContain("mesmo núcleo");
    expect(html).toContain("nunca é executada como JavaScript");
  });
});

describe("CALC-02 arquitetura, bundle e privacidade", () => {
  it("carrega compiler/sampler apenas pela fronteira dinâmica", async () => {
    const [loader, component, catalog, shell] = await Promise.all([
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/calc-02/load.ts"),
        "utf8",
      ),
      readFile(
        resolve(
          process.cwd(),
          "src/modules/tools/tools/calc-02/Calc02Tool.tsx",
        ),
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
    expect(component).not.toContain('from "./compiler"');
    expect(component).not.toContain('from "./sampler"');
    expect(catalog).not.toMatch(/calc-02\/(?:engine|compiler|sampler)/);
    expect(shell).not.toMatch(/calc-02\/(?:engine|compiler|sampler)/);
  });

  it("reutiliza parser/evaluator CALC-01 sem eval, rede ou analytics", async () => {
    const directory = resolve(process.cwd(), "src/modules/tools/tools/calc-02");
    const sources = await Promise.all(
      [
        "compiler.ts",
        "sampler.ts",
        "table.ts",
        "engine.ts",
        "persistence.ts",
        "Calc02Tool.tsx",
      ].map((file) => readFile(resolve(directory, file), "utf8")),
    );
    const joined = sources.join("\n");
    expect(joined).toContain("../calc-01/parser");
    expect(joined).toContain("../calc-01/evaluator");
    expect(joined).not.toMatch(/\beval\s*\(|\bFunction\s*\(/);
    expect(joined).not.toMatch(/fetch\(|XMLHttpRequest|sendBeacon|console\./);
    expect(joined).toContain("nexact.tools.calc-02.preferences.v1");
  });
});

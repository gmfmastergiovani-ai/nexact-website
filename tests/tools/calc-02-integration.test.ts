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
import { AnalysisPanel } from "@/modules/tools/tools/calc-02/AnalysisPanel";
import { CalculusPanel } from "@/modules/tools/tools/calc-02/CalculusPanel";
import { compileGraphExpression } from "@/modules/tools/tools/calc-02/compiler";
import { calc02Engine } from "@/modules/tools/tools/calc-02/engine";
import { GraphPlot } from "@/modules/tools/tools/calc-02/GraphPlot";

afterEach(() => vi.unstubAllEnvs());

describe("CALC-02 catálogo, SEO e UI", () => {
  it("publica slug em Matemática com indexação controlada pela flag", async () => {
    const tool = getToolBySlug("calculadora-grafica");
    expect(tools).toHaveLength(34);
    expect(publishedTools).toHaveLength(10);
    expect(tool).toMatchObject({
      access: "free-anonymous",
      category: "matematica",
      executionMode: "client",
      id: "CALC-02",
      seo: { indexable: true },
      status: "available",
    });

    vi.stubEnv("NXT_ENABLED", "true");
    const metadata = await generateMetadata({
      params: Promise.resolve({ toolSlug: "calculadora-grafica" }),
    });
    expect(metadata.alternates?.canonical).toBe("/tools/calculadora-grafica");
    expect(metadata.robots).toMatchObject({ follow: true, index: true });
    expect(sitemap().map((entry) => entry.url)).toContain(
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

  it("expõe análise por teclado/lista e marcadores textuais no SVG", () => {
    const compiled = compileGraphExpression("x^2-4");
    expect(compiled.ok).toBe(true);
    if (!compiled.ok) throw new Error(compiled.error.message);
    const point = {
      functionIds: ["f1"],
      id: "zero-f1-1",
      kind: "zero" as const,
      x: 2,
      y: 0,
    };
    const panel = renderToStaticMarkup(
      createElement(AnalysisPanel, {
        angleMode: "rad",
        engine: calc02Engine,
        functions: [{ compiled: compiled.compiled, id: "f1", label: "F1" }],
        onMarkersChange: () => undefined,
        onPointSelect: () => undefined,
        onSelectedMarkerChange: () => undefined,
        selectedMarkerId: "",
        viewport: { xMax: 10, xMin: -10, yMax: 10, yMin: -10 },
      }),
    );
    expect(panel).toContain("Zero");
    expect(panel).toContain("Interseção");
    expect(panel).toContain("Mínimo");
    expect(panel).toContain("Máximo");
    expect(panel).toContain("Analisar");
    expect(panel).toContain("Nenhuma análise executada");

    const graph = renderToStaticMarkup(
      createElement(GraphPlot, {
        cursorX: 0,
        markers: [point],
        onCursorXChange: () => undefined,
        onPan: () => undefined,
        onZoom: () => undefined,
        selectedMarkerId: point.id,
        series: [],
        viewport: { xMax: 10, xMin: -10, yMax: 10, yMin: -10 },
      }),
    );
    expect(graph).toContain(">Z1<");
    expect(graph).toContain('fill="#fef3c7"');
  });

  it("expõe as quatro ações de cálculo e overlays acessíveis", () => {
    const compiled = compileGraphExpression("x^2");
    expect(compiled.ok).toBe(true);
    if (!compiled.ok) throw new Error(compiled.error.message);
    const panel = renderToStaticMarkup(
      createElement(CalculusPanel, {
        angleMode: "rad",
        engine: calc02Engine,
        functions: [{ compiled: compiled.compiled, id: "f1", label: "F1" }],
        onDisplayChange: () => undefined,
        onPointSelect: () => undefined,
      }),
    );
    expect(panel).toContain("Derivada");
    expect(panel).toContain("Tangente");
    expect(panel).toContain("Integral");
    expect(panel).toContain("Área");
    expect(panel).toContain("Calcular");

    const graph = renderToStaticMarkup(
      createElement(GraphPlot, {
        calculusPoint: { x: 1, y: 1 },
        cursorX: 0,
        integralRegions: [
          {
            points: [
              { x: 0, y: 0 },
              { x: 1, y: 1 },
            ],
            sign: "positive",
          },
          {
            points: [
              { x: -1, y: -1 },
              { x: 0, y: 0 },
            ],
            sign: "negative",
          },
        ],
        onCursorXChange: () => undefined,
        onPan: () => undefined,
        onZoom: () => undefined,
        series: [],
        tangent: {
          functionId: "f1",
          intercept: -1,
          point: { x: 1, y: 1 },
          slope: 2,
        },
        viewport: { xMax: 10, xMin: -10, yMax: 10, yMin: -10 },
      }),
    );
    expect(graph).toContain('aria-label="Reta tangente"');
    expect(graph).toContain("Região de contribuição positiva");
    expect(graph).toContain("Região de contribuição negativa");
    expect(graph).toContain(">D<");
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
    expect(component).toContain('aria-label="Tabela de valores rolável"');
    expect(component).toContain('role="region"');
    expect(component).toContain("tabIndex={0}");
    expect(catalog).not.toMatch(/calc-02\/(?:engine|compiler|sampler)/);
    expect(shell).not.toMatch(/calc-02\/(?:engine|compiler|sampler)/);
  });

  it("reutiliza parser/evaluator CALC-01 sem eval, rede ou analytics", async () => {
    const directory = resolve(process.cwd(), "src/modules/tools/tools/calc-02");
    const sources = await Promise.all(
      [
        "compiler.ts",
        "analysis.ts",
        "sampler.ts",
        "table.ts",
        "engine.ts",
        "persistence.ts",
        "Calc02Tool.tsx",
        "AnalysisPanel.tsx",
        "CalculusPanel.tsx",
        "calculus.ts",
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

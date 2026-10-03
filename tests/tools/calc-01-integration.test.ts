import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import sitemap from "@/app/sitemap";
import { generateMetadata as generateToolMetadata } from "@/app/tools/[toolSlug]/page";
import { generateMetadata as generateCategoryMetadata } from "@/app/tools/categoria/[categoria]/page";
import { ToolSchema } from "@/components/seo/ToolSchema";
import { getToolBySlug, tools } from "@/modules/tools/catalog/registry";
import { Calc01Tool } from "@/modules/tools/tools/calc-01/Calc01Tool";

afterEach(() => vi.unstubAllEnvs());

describe("CALC-01 catálogo, SEO e UI", () => {
  it("publica CALC-01 em Matemática com canonical e indexação", async () => {
    const tool = getToolBySlug("calculadora-cientifica");
    expect(tools).toHaveLength(39);
    expect(tool).toMatchObject({
      access: "free-anonymous",
      category: "matematica",
      executionMode: "client",
      id: "CALC-01",
      seo: { indexable: true },
      status: "available",
    });

    vi.stubEnv("NXT_ENABLED", "true");
    const metadata = await generateToolMetadata({
      params: Promise.resolve({ toolSlug: "calculadora-cientifica" }),
    });
    const categoryMetadata = await generateCategoryMetadata({
      params: Promise.resolve({ categoria: "matematica" }),
    });
    expect(metadata.alternates?.canonical).toBe(
      "/tools/calculadora-cientifica",
    );
    expect(metadata.robots).toMatchObject({ follow: true, index: true });
    expect(categoryMetadata.robots).toMatchObject({
      follow: true,
      index: true,
    });
    expect(sitemap().map((entry) => entry.url)).toEqual(
      expect.arrayContaining([
        "https://nexact.com.br/tools/calculadora-cientifica",
        "https://nexact.com.br/tools/categoria/matematica",
      ]),
    );
  });

  it("renderiza ALG/RPN, memória, histórico, teclado e ajuda acessíveis", () => {
    const html = renderToStaticMarkup(createElement(Calc01Tool));
    expect(html).toContain('aria-label="Calculadora científica"');
    expect(html).toContain('id="calc01-expression"');
    expect(html).toContain('aria-label="Unidade angular"');
    expect(html).toContain('aria-label="Modo de apresentação"');
    expect(html).toContain('aria-label="Modo de cálculo"');
    expect(html).toContain("DEG");
    expect(html).toContain("RAD");
    expect(html).toContain("GRAD");
    expect(html).toContain("SCI");
    expect(html).toContain("ENG");
    expect(html).toContain("ANS");
    expect(html).toContain("RPN");
    expect(html).toContain("STO");
    expect(html).toContain("RCL");
    expect(html).toContain("Histórico local");
    expect(html).toContain("Limpar dados locais");
    expect(html).toContain("IEEE 754");
    expect(html).toContain("nunca como JavaScript");
    expect(html).toContain("RPN reutiliza exatamente");
    expect(html).toContain("2nd");
    expect(html).toContain("x²");
    expect(html).toContain("root(3;27)");
  });

  it("gera JSON-LD próprio como aplicação web gratuita", () => {
    const tool = getToolBySlug("calculadora-cientifica")!;
    const html = renderToStaticMarkup(
      createElement(ToolSchema, {
        description: tool.summary,
        features: [
          "Modos algébrico e RPN com engine matemática compartilhada",
          "Trigonometria, logaritmos, potências, raízes e combinatória",
        ],
        name: tool.name,
        path: `/tools/${tool.slug}`,
      }),
    );
    expect(html).toContain('"@type":"WebApplication"');
    expect(html).toContain('"isAccessibleForFree":true');
    expect(html).toContain(
      "https://nexact.com.br/tools/calculadora-cientifica",
    );
  });
});

describe("CALC-01 bundle, arquitetura e privacidade", () => {
  it("mantém engine atrás de import dinâmico e fora do catálogo/shell", async () => {
    const [loader, component, catalog, shell] = await Promise.all([
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/calc-01/load.ts"),
        "utf8",
      ),
      readFile(
        resolve(
          process.cwd(),
          "src/modules/tools/tools/calc-01/Calc01Tool.tsx",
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
    expect(loader).toContain('import("./rpn")');
    expect(component).toContain('from "./load"');
    expect(component).not.toContain('from "./engine"');
    expect(component).not.toContain('from "./rpn"');
    expect(catalog).not.toMatch(/calc-01\/(?:engine|parser|evaluator|rpn)/);
    expect(shell).not.toMatch(/calc-01\/(?:engine|parser|evaluator|rpn)/);
  });

  it("separa tokenização, parsing, AST, avaliação, formatação e UI", async () => {
    await Promise.all(
      [
        "tokens.ts",
        "parser.ts",
        "types.ts",
        "evaluator.ts",
        "formatter.ts",
        "rpn.ts",
        "memory-history.ts",
        "persistence.ts",
        "Calc01Tool.tsx",
      ].map((file) => accessFile(`src/modules/tools/tools/calc-01/${file}`)),
    );
  });

  it("não executa JavaScript nem envia/registra dados técnicos", async () => {
    const directory = resolve(process.cwd(), "src/modules/tools/tools/calc-01");
    const sources = await Promise.all(
      [
        "tokens.ts",
        "parser.ts",
        "evaluator.ts",
        "engine.ts",
        "rpn.ts",
        "memory-history.ts",
        "persistence.ts",
        "Calc01Tool.tsx",
      ].map((file) => readFile(resolve(directory, file), "utf8")),
    );
    const joined = sources.join("\n");
    expect(joined).not.toMatch(/\beval\s*\(|\bFunction\s*\(/);
    expect(joined).not.toMatch(
      /fetch\(|XMLHttpRequest|FormData|sendBeacon|sessionStorage|console\.(?:log|info|warn|error)/,
    );
    expect(joined.match(/localStorage/g)).toHaveLength(1);
    expect(joined).toContain("nexact.tools.calc-01.preferences.v1");
    expect(joined).not.toMatch(/history\.pushState|location\.|URLSearchParams/);
  });
});

async function accessFile(path: string) {
  await readFile(resolve(process.cwd(), path), "utf8");
}

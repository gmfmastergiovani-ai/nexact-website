import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ToolSchema } from "@/components/seo/ToolSchema";
import {
  TOP04_LIMITS,
  pointFormatFields,
} from "@/modules/tools/tools/top-04/constants";
import { normalizePointDocument } from "@/modules/tools/tools/top-04/engine";
import {
  createTop04ShareUrl,
  parseTop04ShareUrl,
} from "@/modules/tools/tools/top-04/share";
import { Top04Tool } from "@/modules/tools/tools/top-04/Top04Tool";

describe("TOP-04 interface e privacidade", () => {
  it("renderiza entrada, arquivo, fluxo de conferência e conteúdo sem carregar a engine", () => {
    const html = renderToStaticMarkup(createElement(Top04Tool));
    expect(html).toContain('id="top04-input"');
    expect(html).toContain('id="top04-file"');
    expect(html).toContain('accept=".csv,.txt,text/csv,text/plain"');
    expect(html).toContain("Analisar estrutura");
    expect(html).toContain("Formatos de pontos");
    expect(html).toContain("Segurança e privacidade");
    expect(html).toContain("1 MiB");
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("Exportar");
    expect(html).not.toContain("localStorage");
  });

  it("compartilha somente configuração genérica de saída", () => {
    const url = createTop04ShareUrl(
      "https://nexact.com.br/tools/normalizador-pontos-csv-txt?arquivo=segredo.csv&n=7400000",
      {
        decimal: ",",
        delimiter: ";",
        extension: "txt",
        format: "PENZD",
        includeHeader: false,
        precision: 4,
      },
    );
    expect(url).not.toMatch(/segredo|7400000|arquivo|coordinate|point/i);
    expect(parseTop04ShareUrl(url)).toEqual({
      decimal: ",",
      delimiter: ";",
      extension: "txt",
      format: "PENZD",
      includeHeader: false,
      precision: 4,
    });
  });

  it("recusa configuração compartilhada adulterada", () => {
    expect(
      parseTop04ShareUrl(
        "https://nexact.com.br/tools/x?nxt_v=1&out=RAW&del=%3B&dec=.&head=1&prec=3&ext=csv",
      ),
    ).toBeUndefined();
    expect(
      parseTop04ShareUrl(
        "https://nexact.com.br/tools/x?nxt_v=1&out=PNEZD&del=%3B&dec=.&head=1&prec=99&ext=csv",
      ),
    ).toBeUndefined();
  });

  it("não contém upload, fetch, persistência ou analytics de conteúdo", async () => {
    const [source, browserAdapters] = await Promise.all([
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/top-04/Top04Tool.tsx"),
        "utf8",
      ),
      readFile(
        resolve(
          process.cwd(),
          "src/modules/tools/framework/browser-adapters.ts",
        ),
        "utf8",
      ),
    ]);
    expect(source).not.toMatch(
      /fetch\(|XMLHttpRequest|localStorage|sessionStorage|FormData|analytics/i,
    );
    expect(source).toContain("file.arrayBuffer()");
    expect(source).toContain('TextDecoder("utf-8", { fatal: true })');
    expect(browserAdapters).toContain('new Blob(["\\uFEFF", artifact.content]');
  });

  it("orienta a confirmação manual de colunas sem sugerir Norte/Leste", async () => {
    const source = await readFile(
      resolve(process.cwd(), "src/modules/tools/tools/top-04/Top04Tool.tsx"),
      "utf8",
    );
    expect(source).toContain('detection.confidence === "ambiguous"');
    expect(source).toContain("Confirme as colunas");
    expect(source).toContain(
      "O arquivo não possui informações suficientes para distinguir",
    );
    expect(source).toContain("como Norte (N) e Leste (E)");
    expect(source).toContain("Confirmar e normalizar");
  });
});

describe("TOP-04 isolamento, SEO e performance", () => {
  it("mantém parser atrás de import dinâmico e fora do catálogo/UI", async () => {
    const [loader, component, catalog] = await Promise.all([
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/top-04/load.ts"),
        "utf8",
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/top-04/Top04Tool.tsx"),
        "utf8",
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/catalog/registry.ts"),
        "utf8",
      ),
    ]);
    expect(loader).toContain('import("./engine")');
    expect(component).toContain('from "./load"');
    expect(component).not.toContain('from "./engine"');
    expect(catalog).not.toMatch(/top-04\/engine|top04Engine/);
  });

  it("processa arquivo próximo do limite de linhas dentro do budget síncrono", () => {
    const rows = Array.from(
      { length: TOP04_LIMITS.maxLines - 1 },
      (_, index) =>
        `${index + 1};${7400000 + index};${500000 + index};100;P${index + 1}`,
    );
    const text = ["P;N;E;Z;D", ...rows].join("\n");
    const start = performance.now();
    const result = normalizePointDocument(text, {
      decimal: ".",
      delimiter: ";",
      hasHeader: true,
      mapping: pointFormatFields.PNEZD,
    });
    const elapsed = performance.now() - start;
    expect(result.points).toHaveLength(TOP04_LIMITS.maxLines - 1);
    expect(
      result.issues.some((issue) => issue.code === "processing-limit"),
    ).toBe(false);
    expect(elapsed).toBeLessThan(TOP04_LIMITS.maxProcessingMs);
  });

  it("publica structured data coerente com processamento local gratuito", () => {
    const html = renderToStaticMarkup(
      createElement(ToolSchema, {
        description: "Normaliza pontos CSV e TXT localmente.",
        features: ["PNEZD, PENZD, NEZ e ENZ"],
        name: "Normalizador de pontos CSV/TXT",
        path: "/tools/normalizador-pontos-csv-txt",
      }),
    );
    expect(html).toContain("WebApplication");
    expect(html).toContain("EngineeringApplication");
    expect(html).toContain("isAccessibleForFree");
  });
});

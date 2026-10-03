import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ToolSchema } from "@/components/seo/ToolSchema";
import { publishedTools } from "@/modules/tools/catalog/registry";
import { Str01Tool } from "@/modules/tools/tools/str-01/Str01Tool";
import { defaultStr01State } from "@/modules/tools/tools/str-01/model";
import {
  createStr01ShareUrl,
  parseStr01ShareUrl,
} from "@/modules/tools/tools/str-01/share";

describe("STR-01 integração, conteúdo e compartilhamento", () => {
  it("publica o STR-01 grátis, local e indexável", () => {
    expect(publishedTools.find((tool) => tool.id === "STR-01")).toMatchObject({
      access: "free-anonymous",
      category: "estruturas",
      executionMode: "client",
      seo: { indexable: true },
      status: "available",
    });
  });

  it("cria e restaura URL de parâmetros escalares validada", () => {
    const shared = createStr01ShareUrl(
      "https://nexact.com.br/tools/diagramas-esforco-cortante-momento-fletor",
      { ...defaultStr01State, loadType: "uniform-partial" },
    );
    expect(shared.ok).toBe(true);
    if (!shared.ok) return;
    expect(shared.value).not.toMatch(/result|output|coordinate|file/i);
    expect(parseStr01ShareUrl(shared.value)).toMatchObject({
      ok: true,
      value: { loadType: "uniform-partial", supportType: "simply-supported" },
    });
  });

  it("renderiza controles, convenções, limites e regiões acessíveis", () => {
    const html = renderToStaticMarkup(createElement(Str01Tool));
    expect(html).toContain('id="str01-support-type"');
    expect(html).toContain('id="str01-load-type"');
    expect(html).toContain('id="str01-span"');
    expect(html).toContain('id="str01-point-magnitude"');
    expect(html).toContain("Convenções de sinais e eixos");
    expect(html).toContain("análise estática simplificada");
    expect(html).toContain("não verifica resistência");
    expect(html).toContain("não substitui projeto estrutural");
    expect(html).toContain("responsabilidade técnica");
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("sm:grid-cols-2");
  });

  it("publica structured data coerente com a ferramenta gratuita", () => {
    const html = renderToStaticMarkup(
      createElement(ToolSchema, {
        description: "Reações e diagramas V/M de vigas isostáticas.",
        features: ["Vigas biapoiadas e em balanço"],
        name: "Diagramas de esforço cortante e momento fletor",
        path: "/tools/diagramas-esforco-cortante-momento-fletor",
      }),
    );
    expect(html).toContain("WebApplication");
    expect(html).toContain("EngineeringApplication");
    expect(html).toContain("isAccessibleForFree");
  });
});

describe("STR-01 isolamento de bundle e privacidade", () => {
  it("mantém engine atrás de import dinâmico e fora do catálogo", async () => {
    const [loader, component, catalog, shell] = await Promise.all([
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/str-01/load.ts"),
        "utf8",
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/str-01/Str01Tool.tsx"),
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
    expect(catalog).not.toMatch(/str-01\/engine|str01Engine/);
    expect(shell).not.toMatch(/str-01\/(?:engine|analysis)/);
  });

  it("não envia, persiste nem registra parâmetros técnicos", async () => {
    const source = await readFile(
      resolve(process.cwd(), "src/modules/tools/tools/str-01/Str01Tool.tsx"),
      "utf8",
    );
    expect(source).not.toMatch(
      /fetch\(|XMLHttpRequest|FormData|sendBeacon|localStorage|sessionStorage|console\.(?:log|info|warn|error)/,
    );
  });
});

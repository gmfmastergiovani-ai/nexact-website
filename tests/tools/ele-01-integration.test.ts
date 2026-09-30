import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ToolSchema } from "@/components/seo/ToolSchema";
import { tools } from "@/modules/tools/catalog/registry";
import { Ele01Tool } from "@/modules/tools/tools/ele-01/Ele01Tool";
import { defaultEle01State } from "@/modules/tools/tools/ele-01/model";
import {
  createEle01ShareUrl,
  parseEle01ShareUrl,
} from "@/modules/tools/tools/ele-01/share";

describe("ELE-01 integração, conteúdo e compartilhamento", () => {
  it("registra ELE-01 grátis, local e ainda não indexável durante o desenvolvimento", () => {
    expect(tools.find((tool) => tool.id === "ELE-01")).toMatchObject({
      access: "free-anonymous",
      category: "eletrica",
      executionMode: "client",
      seo: { indexable: false },
      status: "coming-soon",
    });
  });

  it("cria e restaura URL somente por ação explícita com valores escalares", () => {
    const shared = createEle01ShareUrl(
      "https://nexact.com.br/tools/calculadora-grandezas-eletricas",
      { ...defaultEle01State, mode: "calculator" },
    );
    expect(shared.ok).toBe(true);
    if (!shared.ok) return;
    expect(shared.value).not.toMatch(
      /coordinate|file|filename|raw|result|token/i,
    );
    expect(parseEle01ShareUrl(shared.value)).toMatchObject({
      ok: true,
      value: { mode: "calculator", modelId: "power-voltage-current" },
    });
  });

  it("renderiza os dois modos, premissas, segurança e regiões acessíveis", () => {
    const html = renderToStaticMarkup(createElement(Ele01Tool));
    expect(html).toContain('aria-label="Modo da ferramenta"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('id="ele01-quantity"');
    expect(html).toContain("W, VA e var não são intercambiáveis");
    expect(html).toContain("Não dimensiona condutores");
    expect(html).toContain("Não substitui projeto");
    expect(html).toContain("responsabilidade de profissional habilitado");
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("sm:grid-cols-2");
  });

  it("prepara structured data coerente para ativação futura", () => {
    const html = renderToStaticMarkup(
      createElement(ToolSchema, {
        description: "Conversões e relações elétricas fundamentais.",
        features: ["Conversões dimensionais", "Lei de Ohm"],
        name: "Calculadora de grandezas elétricas",
        path: "/tools/calculadora-grandezas-eletricas",
      }),
    );
    expect(html).toContain("WebApplication");
    expect(html).toContain("EngineeringApplication");
    expect(html).toContain("isAccessibleForFree");
  });
});

describe("ELE-01 isolamento de bundle e privacidade", () => {
  it("mantém as duas engines atrás de imports dinâmicos e fora do catálogo", async () => {
    const [loader, component, catalog, shell] = await Promise.all([
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/ele-01/load.ts"),
        "utf8",
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/ele-01/Ele01Tool.tsx"),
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
    expect(loader).toContain('import("./conversion-engine")');
    expect(loader).toContain('import("./calculation-engine")');
    expect(component).toContain('from "./load"');
    expect(component).not.toMatch(
      /from "\.\/(?:conversion|calculation)-engine"/,
    );
    expect(catalog).not.toMatch(/ele-01\/(?:conversion|calculation)-engine/);
    expect(shell).not.toMatch(/ele-01\/(?:conversion|calculation)-engine/);
  });

  it("não envia, persiste nem registra valores ou resultados técnicos", async () => {
    const source = await readFile(
      resolve(process.cwd(), "src/modules/tools/tools/ele-01/Ele01Tool.tsx"),
      "utf8",
    );
    expect(source).not.toMatch(
      /fetch\(|XMLHttpRequest|FormData|sendBeacon|localStorage|sessionStorage|console\.(?:log|info|warn|error)/,
    );
  });
});

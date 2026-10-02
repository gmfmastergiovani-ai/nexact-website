import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import sitemap from "@/app/sitemap";
import { generateMetadata } from "@/app/tools/[toolSlug]/page";
import { ToolSchema } from "@/components/seo/ToolSchema";
import { publishedTools, tools } from "@/modules/tools/catalog/registry";
import { Ele04Tool } from "@/modules/tools/tools/ele-04/Ele04Tool";
import { freshDefaultEle04State } from "@/modules/tools/tools/ele-04/model";
import {
  createEle04ShareUrl,
  parseEle04ShareUrl,
} from "@/modules/tools/tools/ele-04/share";

afterEach(() => vi.unstubAllEnvs());

describe("ELE-04 catálogo, descoberta e UX", () => {
  it("preserva ELE-04 no catálogo 36/13 com descoberta protegida pela flag", async () => {
    expect(tools).toHaveLength(36);
    expect(publishedTools).toHaveLength(13);
    expect(tools.find((tool) => tool.id === "ELE-04")).toMatchObject({
      access: "free-anonymous",
      category: "eletrica",
      executionMode: "client",
      seo: { indexable: true },
      slug: "selecao-secao-condutores",
      status: "available",
    });

    vi.stubEnv("NXT_ENABLED", "true");
    const metadata = await generateMetadata({
      params: Promise.resolve({ toolSlug: "selecao-secao-condutores" }),
    });
    expect(metadata.alternates?.canonical).toBe(
      "/tools/selecao-secao-condutores",
    );
    expect(metadata.robots).toMatchObject({ follow: true, index: true });
    expect(sitemap().map((entry) => entry.url)).toContain(
      "https://nexact.com.br/tools/selecao-secao-condutores",
    );
  });

  it("explicita critérios, NOT_CHECKED, segurança e fontes", () => {
    const html = renderToStaticMarkup(createElement(Ele04Tool));
    expect(html).toContain("Corrente contínua (CC)");
    expect(html).toContain("CA trifásica equilibrada");
    expect(html).toContain("limite percentual é uma escolha explícita");
    expect(html).toContain(
      "Capacidade de condução de corrente: não verificada",
    );
    expect(html).toContain("Método de instalação");
    expect(html).toContain("agrupamento");
    expect(html).toContain(
      "Suportabilidade térmica ao curto-circuito: não verificada",
    );
    expect(html).toContain(
      "Coordenação com dispositivo de proteção: não verificada",
    );
    expect(html).toContain(
      "Não representa, por si só, dimensionamento completo",
    );
    expect(html).toContain("IEC 60228:2023");
    expect(html).toContain("NIST Handbook 100");
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("sm:grid-cols-2");
  });

  it("expõe JSON-LD de aplicação gratuita com a URL canônica", () => {
    const html = renderToStaticMarkup(
      createElement(ToolSchema, {
        description:
          "Seleção assistida e comparação de seções por critérios explícitos.",
        features: ["Queda de tensão", "Matriz PASS, FAIL, N/A e NOT_CHECKED"],
        name: "Seleção assistida de seção de condutores",
        path: "/tools/selecao-secao-condutores",
      }),
    );
    expect(html).toContain('type="application/ld+json"');
    expect(html).toContain('"@type":"WebApplication"');
    expect(html).toContain(
      "https://nexact.com.br/tools/selecao-secao-condutores",
    );
    expect(html).toContain('"isAccessibleForFree":true');
  });

  it("compartilha somente estado escalar por ação explícita", () => {
    const shared = createEle04ShareUrl(
      "https://nexact.com.br/tools/selecao-secao-condutores",
      freshDefaultEle04State(),
    );
    expect(shared.ok).toBe(true);
    if (!shared.ok) return;
    expect(shared.value).not.toMatch(/file|filename|raw|result|token/i);
    expect(parseEle04ShareUrl(shared.value)).toMatchObject({
      ok: true,
      value: { material: "copper", system: "single-phase" },
    });
  });
});

describe("ELE-04 arquitetura, bundle e privacidade", () => {
  it("reutiliza ELE-02/ELE-03 e mantém engine lazy", async () => {
    const [engine, loader, component, catalog, shell] = await Promise.all([
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/ele-04/engine.ts"),
        "utf8",
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/ele-04/load.ts"),
        "utf8",
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/ele-04/Ele04Tool.tsx"),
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
    expect(engine).toContain("calculateCurrentFromActivePower");
    expect(engine).toContain("calculateResistiveVoltageDrop");
    expect(engine).not.toMatch(/resistivityAtTemperature|circuitFactor\s*=/);
    expect(loader).toContain('import("./engine")');
    expect(component).toContain('from "./load"');
    expect(component).not.toContain('from "./engine"');
    expect(component).toContain(
      "NOT_CHECKED significa não verificado e nunca deve ser",
    );
    expect(catalog).not.toMatch(/ele-04\/(?:engine|physics)/);
    expect(shell).not.toMatch(/ele-04\/(?:engine|physics)/);
  });

  it("não envia, persiste nem registra dados técnicos", async () => {
    const directory = resolve(process.cwd(), "src/modules/tools/tools/ele-04");
    const sources = await Promise.all(
      ["Ele04Tool.tsx", "engine.ts", "share.ts"].map((file) =>
        readFile(resolve(directory, file), "utf8"),
      ),
    );
    expect(sources.join("\n")).not.toMatch(
      /fetch\(|XMLHttpRequest|FormData|sendBeacon|localStorage|sessionStorage|console\.(?:log|info|warn|error)/,
    );
  });
});

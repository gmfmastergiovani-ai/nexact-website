import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import sitemap from "@/app/sitemap";
import { generateMetadata } from "@/app/tools/[toolSlug]/page";
import { publishedTools, tools } from "@/modules/tools/catalog/registry";
import { Flu03Tool } from "@/modules/tools/tools/flu-03/Flu03Tool";

afterEach(() => vi.unstubAllEnvs());

describe("FLU-03 catálogo, descoberta e UX", () => {
  it("registra FLU-03 como coming-soon/noindex no catálogo 38/14", async () => {
    expect(tools).toHaveLength(38);
    expect(publishedTools).toHaveLength(14);
    expect(tools.find((tool) => tool.id === "FLU-03")).toMatchObject({
      access: "free-anonymous",
      category: "hidraulica-fluidos",
      executionMode: "client",
      seo: { indexable: false },
      slug: "tubulacoes-diametros-acessorios",
      status: "coming-soon",
    });

    vi.stubEnv("NXT_ENABLED", "true");
    const metadata = await generateMetadata({
      params: Promise.resolve({
        toolSlug: "tubulacoes-diametros-acessorios",
      }),
    });
    expect(metadata.alternates?.canonical).toBe(
      "/tools/tubulacoes-diametros-acessorios",
    );
    expect(metadata.robots).toMatchObject({ follow: false, index: false });
    expect(sitemap().map((entry) => entry.url)).not.toContain(
      "https://nexact.com.br/tools/tubulacoes-diametros-acessorios",
    );
  });

  it("renderiza o fluxo guiado, fontes, limites e acessibilidade", () => {
    const html = renderToStaticMarkup(createElement(Flu03Tool));
    expect(html).toContain("1. Tubulação e dimensões");
    expect(html).toContain("2. Fluido e escoamento");
    expect(html).toContain("3. Acessórios e perdas localizadas");
    expect(html).toContain("DN e NPS são designações nominais");
    expect(html).toContain("Comparar até 3 alternativas");
    expect(html).toContain("Charlotte Pipe");
    expect(html).toContain("Wheatland Tube");
    expect(html).toContain("Performance Pipe");
    expect(html).toContain("EPANET 2.2");
    expect(html).toContain("não certificam pressão admissível");
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('role="img"');
    expect(html).toContain("sm:grid-cols-2");
  });
});

describe("FLU-03 arquitetura, bundle e privacidade", () => {
  it("reutiliza FLU-01/02 e mantém a engine lazy", async () => {
    const [engine, loader, component, registry, shell] = await Promise.all([
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/flu-03/engine.ts"),
        "utf8",
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/flu-03/load.ts"),
        "utf8",
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/flu-03/Flu03Tool.tsx"),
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
    expect(engine).toContain('from "../flu-01/units"');
    expect(engine).toContain('from "../flu-02/engine"');
    expect(loader).toContain('import("./engine")');
    expect(component).toContain('from "./load"');
    expect(component).not.toContain('from "./engine"');
    expect(registry).not.toMatch(/flu-03\/(?:engine|units)/);
    expect(shell).not.toMatch(/flu-03\/(?:engine|units)/);
  });

  it("não envia, persiste nem registra dados técnicos", async () => {
    const directory = resolve(process.cwd(), "src/modules/tools/tools/flu-03");
    const sources = await Promise.all(
      ["Flu03Tool.tsx", "engine.ts"].map((file) =>
        readFile(resolve(directory, file), "utf8"),
      ),
    );
    expect(sources.join("\n")).not.toMatch(
      /fetch\(|XMLHttpRequest|FormData|sendBeacon|localStorage|sessionStorage|console\.(?:log|info|warn|error)/,
    );
  });
});

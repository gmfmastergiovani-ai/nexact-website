import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import sitemap from "@/app/sitemap";
import { generateMetadata } from "@/app/tools/[toolSlug]/page";
import { publishedTools, tools } from "@/modules/tools/catalog/registry";
import { Flu04Tool } from "@/modules/tools/tools/flu-04/Flu04Tool";

afterEach(() => vi.unstubAllEnvs());

describe("FLU-04 catálogo, UX e segurança conceitual", () => {
  it("publica 39/16 com index/follow e sitemap", async () => {
    expect(tools).toHaveLength(39);
    expect(publishedTools).toHaveLength(16);
    expect(tools.find((tool) => tool.id === "FLU-04")).toMatchObject({
      access: "free-anonymous",
      category: "hidraulica-fluidos",
      executionMode: "client",
      seo: { indexable: true },
      slug: "bombas-ponto-operacao",
      status: "available",
    });

    vi.stubEnv("NXT_ENABLED", "true");
    const metadata = await generateMetadata({
      params: Promise.resolve({ toolSlug: "bombas-ponto-operacao" }),
    });
    expect(metadata.alternates?.canonical).toBe("/tools/bombas-ponto-operacao");
    expect(metadata.robots).toMatchObject({ follow: true, index: true });
    expect(sitemap().map((entry) => entry.url)).toContain(
      "https://nexact.com.br/tools/bombas-ponto-operacao",
    );
    expect(
      await readFile(
        resolve(process.cwd(), "src/app/tools/[toolSlug]/page.tsx"),
        "utf8",
      ),
    ).toContain('tool.id === "FLU-04"');
  });

  it("renderiza fluxo, gráfico acessível, limites e avisos obrigatórios", () => {
    const html = renderToStaticMarkup(createElement(Flu04Tool));
    const repeatedRender = renderToStaticMarkup(createElement(Flu04Tool));
    expect(repeatedRender).toBe(html);
    expect(html).toContain('id="flu04-pump-q-pump-1"');
    expect(html).toContain("1. Fluido");
    expect(html).toContain("2. Tubulação e sistema");
    expect(html).toContain("3. Carga estática");
    expect(html).toContain("4. Curva da bomba");
    expect(html).toContain("não extrapola");
    expect(html).toContain("não verifica NPSH/cavitação");
    expect(html).toContain("não verifica NPSH/cavitação");
    expect(html).toContain("DN/NPS não são convertidos automaticamente");
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("sm:grid-cols-2");
  });
});

describe("FLU-04 arquitetura, lazy loading e privacidade", () => {
  it("reutiliza FLU-03/02/01 sem engine no shell global", async () => {
    const [engine, loader, component, registry, shell] = await Promise.all([
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/flu-04/engine.ts"),
        "utf8",
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/flu-04/load.ts"),
        "utf8",
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/flu-04/Flu04Tool.tsx"),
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
    expect(engine).toContain('from "../flu-03/engine"');
    expect(engine).not.toMatch(/Colebrook|64\s*\/\s*Re/);
    expect(loader).toContain('import("./engine")');
    expect(component).toContain('from "./load"');
    expect(component).not.toContain('from "./engine"');
    expect(registry).not.toMatch(/flu-04\/(?:engine|load)/);
    expect(shell).not.toMatch(/flu-04\/(?:engine|load)/);
  });

  it("não envia, persiste ou registra curvas e resultados", async () => {
    const directory = resolve(process.cwd(), "src/modules/tools/tools/flu-04");
    const sources = await Promise.all(
      ["Flu04Tool.tsx", "engine.ts", "PumpSystemChart.tsx"].map((file) =>
        readFile(resolve(directory, file), "utf8"),
      ),
    );
    expect(sources.join("\n")).not.toMatch(
      /fetch\(|XMLHttpRequest|FormData|sendBeacon|localStorage|sessionStorage|console\.(?:log|info|warn|error)/,
    );
  });
});

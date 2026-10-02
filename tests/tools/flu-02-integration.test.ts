import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import sitemap from "@/app/sitemap";
import { generateMetadata } from "@/app/tools/[toolSlug]/page";
import { publishedTools, tools } from "@/modules/tools/catalog/registry";
import { Flu02Tool } from "@/modules/tools/tools/flu-02/Flu02Tool";
import { freshDefaultFlu02State } from "@/modules/tools/tools/flu-02/model";
import {
  createFlu02ShareUrl,
  parseFlu02ShareUrl,
} from "@/modules/tools/tools/flu-02/share";

afterEach(() => vi.unstubAllEnvs());

describe("FLU-02 catálogo, descoberta e UX", () => {
  it("registra 37/13 e mantém FLU-02 coming-soon/noindex", async () => {
    expect(tools).toHaveLength(37);
    expect(publishedTools).toHaveLength(13);
    expect(tools.find((tool) => tool.id === "FLU-02")).toMatchObject({
      access: "free-anonymous",
      category: "hidraulica-fluidos",
      executionMode: "client",
      seo: { indexable: false },
      slug: "perda-de-carga-reynolds",
      status: "coming-soon",
    });

    vi.stubEnv("NXT_ENABLED", "true");
    const metadata = await generateMetadata({
      params: Promise.resolve({ toolSlug: "perda-de-carga-reynolds" }),
    });
    expect(metadata.alternates?.canonical).toBe(
      "/tools/perda-de-carga-reynolds",
    );
    expect(metadata.robots).toMatchObject({ follow: false, index: false });
    expect(sitemap().map((entry) => entry.url)).not.toContain(
      "https://nexact.com.br/tools/perda-de-carga-reynolds",
    );
  });

  it("renderiza fluxo guiado, regimes, fontes, limites e acessibilidade", () => {
    const html = renderToStaticMarkup(createElement(Flu02Tool));
    expect(html).toContain("1. Fluido e propriedades");
    expect(html).toContain("2. Vazão, velocidade e tubo");
    expect(html).toContain("3. Material e rugosidade");
    expect(html).toContain("4. Perdas localizadas e apresentação");
    expect(html).toContain("Re &lt; 2.000");
    expect(html).toContain("Colebrook-White");
    expect(html).toContain("Hazen-Williams foi avaliado e adiado");
    expect(html).toContain("não representa linha piezométrica");
    expect(html).toContain("Ferramenta educacional e de pré-dimensionamento");
    expect(html).toContain("EPANET 2.2");
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("sm:grid-cols-2");
  });

  it("compartilha somente estado escalar por ação explícita", () => {
    const shared = createFlu02ShareUrl(
      "https://nexact.com.br/tools/perda-de-carga-reynolds",
      freshDefaultFlu02State(),
    );
    expect(shared.ok).toBe(true);
    if (!shared.ok) return;
    expect(shared.value).not.toMatch(/file|filename|raw|result|token/i);
    expect(parseFlu02ShareUrl(shared.value)).toMatchObject({
      ok: true,
      value: {
        flowInput: "flow",
        fluidPreset: "water",
        material: "pvc",
      },
    });
  });
});

describe("FLU-02 arquitetura, bundle e privacidade", () => {
  it("reutiliza contratos FLU-01, mantém engine lazy e não altera seu solver", async () => {
    const [engine, loader, component, flu01Engine, registry, shell] =
      await Promise.all([
        readFile(
          resolve(process.cwd(), "src/modules/tools/tools/flu-02/engine.ts"),
          "utf8",
        ),
        readFile(
          resolve(process.cwd(), "src/modules/tools/tools/flu-02/load.ts"),
          "utf8",
        ),
        readFile(
          resolve(
            process.cwd(),
            "src/modules/tools/tools/flu-02/Flu02Tool.tsx",
          ),
          "utf8",
        ),
        readFile(
          resolve(process.cwd(), "src/modules/tools/tools/flu-01/engine.ts"),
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
    expect(engine).toContain("getFluidProperties");
    expect(loader).toContain('import("./engine")');
    expect(component).toContain('from "./load"');
    expect(component).not.toContain('from "./engine"');
    expect(flu01Engine).not.toMatch(/Colebrook|Darcy|roughness|Reynolds/i);
    expect(registry).not.toMatch(/flu-02\/(?:engine|units)/);
    expect(shell).not.toMatch(/flu-02\/(?:engine|units)/);
  });

  it("não envia, persiste nem registra dados técnicos", async () => {
    const directory = resolve(process.cwd(), "src/modules/tools/tools/flu-02");
    const sources = await Promise.all(
      ["Flu02Tool.tsx", "engine.ts", "share.ts"].map((file) =>
        readFile(resolve(directory, file), "utf8"),
      ),
    );
    expect(sources.join("\n")).not.toMatch(
      /fetch\(|XMLHttpRequest|FormData|sendBeacon|localStorage|sessionStorage|console\.(?:log|info|warn|error)/,
    );
  });
});

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import sitemap from "@/app/sitemap";
import { generateMetadata } from "@/app/tools/[toolSlug]/page";
import { tools } from "@/modules/tools/catalog/registry";
import { Ele02Tool } from "@/modules/tools/tools/ele-02/Ele02Tool";
import { defaultEle02State } from "@/modules/tools/tools/ele-02/model";
import { PowerTriangle } from "@/modules/tools/tools/ele-02/PowerTriangle";
import {
  createEle02ShareUrl,
  parseEle02ShareUrl,
} from "@/modules/tools/tools/ele-02/share";

afterEach(() => vi.unstubAllEnvs());

describe("ELE-02 integração, UI e catálogo", () => {
  it("registra 37/14 e preserva ELE-02 local, anônima e indexável", () => {
    expect(tools).toHaveLength(37);
    expect(tools.filter((tool) => tool.status === "available")).toHaveLength(
      14,
    );
    expect(tools.find((tool) => tool.id === "ELE-02")).toMatchObject({
      access: "free-anonymous",
      category: "eletrica",
      executionMode: "client",
      seo: { indexable: true },
      slug: "potencia-corrente-monofasica-trifasica",
      status: "available",
    });
  });

  it("publica canonical, index/follow e rota no sitemap", async () => {
    vi.stubEnv("NXT_ENABLED", "true");
    const path = "/tools/potencia-corrente-monofasica-trifasica";
    const metadata = await generateMetadata({
      params: Promise.resolve({
        toolSlug: "potencia-corrente-monofasica-trifasica",
      }),
    });
    expect(metadata.alternates?.canonical).toBe(path);
    expect(metadata.robots).toMatchObject({ follow: true, index: true });
    expect(sitemap().map((entry) => entry.url)).toContain(
      `https://nexact.com.br${path}`,
    );
  });

  it("publica JSON-LD específico somente para a ferramenta disponível", async () => {
    const source = await readFile(
      resolve(process.cwd(), "src/app/tools/[toolSlug]/page.tsx"),
      "utf8",
    );
    expect(source).toContain('tool.id === "ELE-02"');
    expect(source).toContain("Potência CA monofásica e trifásica equilibrada");
    expect(source).toContain('tool.status === "available"');
  });

  it("explicita trifásico equilibrado, grandezas de linha e segurança", () => {
    const html = renderToStaticMarkup(createElement(Ele02Tool));
    expect(html).toContain("Trifásico equilibrado");
    expect(html).toContain("Tensão de linha");
    expect(html).toContain("(fase-fase)");
    expect(html).toContain("Q positivo");
    expect(html).toContain("estrela/triângulo não são inferidas");
    expect(html).toContain("Não dimensiona");
    expect(html).toContain("Não substitui projeto");
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("sm:grid-cols-2");
  });

  it("gera triângulo matemático com alternativa textual e Q assinado", () => {
    const base = {
      activePowerWatts: 1760,
      apparentPowerVoltAmperes: 2200,
      formula: "S = V × I",
      knownSet: "voltage-current-pf" as const,
      loadNature: "inductive" as const,
      phaseAngleDegrees: 36.8698976458,
      phaseFactor: 1,
      powerFactor: 0.8,
      powerScale: "kilo" as const,
      precision: 3,
      system: "single-phase" as const,
    };
    const positive = renderToStaticMarkup(
      createElement(PowerTriangle, {
        result: { ...base, reactivePowerVars: 1320 },
      }),
    );
    const negative = renderToStaticMarkup(
      createElement(PowerTriangle, {
        result: {
          ...base,
          loadNature: "capacitive",
          phaseAngleDegrees: -36.8698976458,
          reactivePowerVars: -1320,
        },
      }),
    );
    expect(positive).toContain('role="img"');
    expect(positive).toContain("Q acima do eixo");
    expect(negative).toContain("Q abaixo do eixo");
    expect(positive).toContain("O desenho preserva o sinal");
  });

  it("compartilha somente estado escalar por ação explícita", () => {
    const shared = createEle02ShareUrl(
      "https://nexact.com.br/tools/potencia-corrente-monofasica-trifasica",
      defaultEle02State,
    );
    expect(shared.ok).toBe(true);
    if (!shared.ok) return;
    expect(shared.value).not.toMatch(/file|filename|raw|result|token/i);
    expect(parseEle02ShareUrl(shared.value)).toMatchObject({
      ok: true,
      value: {
        knownSet: "voltage-current-pf",
        system: "single-phase",
      },
    });
  });
});

describe("ELE-02 bundle e privacidade", () => {
  it("mantém engine atrás de import dinâmico e fora de catálogo/shell", async () => {
    const [loader, component, catalog, shell] = await Promise.all([
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/ele-02/load.ts"),
        "utf8",
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/ele-02/Ele02Tool.tsx"),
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
    expect(catalog).not.toMatch(/ele-02\/engine/);
    expect(shell).not.toMatch(/ele-02\/engine/);
  });

  it("não envia, persiste nem registra entradas ou resultados", async () => {
    const source = await readFile(
      resolve(process.cwd(), "src/modules/tools/tools/ele-02/Ele02Tool.tsx"),
      "utf8",
    );
    expect(source).not.toMatch(
      /fetch\(|XMLHttpRequest|FormData|sendBeacon|localStorage|sessionStorage|console\.(?:log|info|warn|error)/,
    );
  });
});

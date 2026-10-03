import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import sitemap from "@/app/sitemap";
import { generateMetadata } from "@/app/tools/[toolSlug]/page";
import { tools } from "@/modules/tools/catalog/registry";
import { Ele03Tool } from "@/modules/tools/tools/ele-03/Ele03Tool";
import { freshDefaultEle03State } from "@/modules/tools/tools/ele-03/model";
import {
  createEle03ShareUrl,
  parseEle03ShareUrl,
} from "@/modules/tools/tools/ele-03/share";

afterEach(() => vi.unstubAllEnvs());

describe("ELE-03 catálogo, SEO e UI", () => {
  it("registra 39/15 e preserva ELE-03 anônima e indexável", async () => {
    expect(tools).toHaveLength(39);
    expect(tools.filter((tool) => tool.status === "available")).toHaveLength(
      15,
    );
    expect(tools.find((tool) => tool.id === "ELE-03")).toMatchObject({
      access: "free-anonymous",
      category: "eletrica",
      executionMode: "client",
      seo: { indexable: true },
      slug: "queda-de-tensao",
      status: "available",
    });

    vi.stubEnv("NXT_ENABLED", "true");
    const metadata = await generateMetadata({
      params: Promise.resolve({ toolSlug: "queda-de-tensao" }),
    });
    expect(metadata.alternates?.canonical).toBe("/tools/queda-de-tensao");
    expect(metadata.robots).toMatchObject({ follow: true, index: true });
    expect(sitemap().map((entry) => entry.url)).toContain(
      "https://nexact.com.br/tools/queda-de-tensao",
    );
  });

  it("publica JSON-LD específico somente quando ELE-03 está disponível", async () => {
    const source = await readFile(
      resolve(process.cwd(), "src/app/tools/[toolSlug]/page.tsx"),
      "utf8",
    );
    expect(source).toContain('tool.id === "ELE-03"');
    expect(source).toContain("Queda de tensão resistiva em CC");
    expect(source).toContain('tool.status === "available"');
  });

  it("explicita modelos, comprimento, materiais, reatância e segurança", () => {
    const html = renderToStaticMarkup(createElement(Ele03Tool));
    expect(html).toContain("Corrente contínua (CC)");
    expect(html).toContain("CA monofásica");
    expect(html).toContain("CA trifásica equilibrada");
    expect(html).toContain("tensão fase-fase e corrente de linha");
    expect(html).toContain("comprimento físico do trecho em um sentido");
    expect(html).toContain("Cobre recozido");
    expect(html).toContain("Alumínio 1350");
    expect(html).toContain("Reatância adiada");
    expect(html).toContain("Não seleciona automaticamente a seção");
    expect(html).toContain("não substitui projeto");
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("sm:grid-cols-2");
  });

  it("compartilha somente estado escalar por ação explícita", () => {
    const shared = createEle03ShareUrl(
      "https://nexact.com.br/tools/queda-de-tensao",
      freshDefaultEle03State(),
    );
    expect(shared.ok).toBe(true);
    if (!shared.ok) return;
    expect(shared.value).not.toMatch(/file|filename|raw|result|token/i);
    expect(parseEle03ShareUrl(shared.value)).toMatchObject({
      ok: true,
      value: { material: "copper", system: "single-phase" },
    });
  });
});

describe("ELE-03 bundle, arquitetura e privacidade", () => {
  it("mantém engine atrás de import dinâmico e fora de catálogo/shell", async () => {
    const [loader, component, catalog, shell] = await Promise.all([
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/ele-03/load.ts"),
        "utf8",
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/ele-03/Ele03Tool.tsx"),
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
    expect(catalog).not.toMatch(/ele-03\/(?:engine|physics)/);
    expect(shell).not.toMatch(/ele-03\/(?:engine|physics)/);
  });

  it("não envia, persiste nem registra entradas ou resultados", async () => {
    const directory = resolve(process.cwd(), "src/modules/tools/tools/ele-03");
    const sources = await Promise.all(
      ["Ele03Tool.tsx", "engine.ts", "physics.ts", "share.ts"].map((file) =>
        readFile(resolve(directory, file), "utf8"),
      ),
    );
    expect(sources.join("\n")).not.toMatch(
      /fetch\(|XMLHttpRequest|FormData|sendBeacon|localStorage|sessionStorage|console\.(?:log|info|warn|error)/,
    );
  });
});

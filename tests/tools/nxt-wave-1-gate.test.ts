import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import sitemap from "@/app/sitemap";
import { ToolCard } from "@/modules/tools/catalog/ToolCard";
import { publishedTools, tools } from "@/modules/tools/catalog/registry";

const waveOneIds = ["CAL-01", "CON-01", "CAD-01", "TOP-01", "TOP-04"];
const toolDirectories = ["cal-01", "con-01", "cad-01", "top-01", "top-04"];

afterEach(() => vi.unstubAllEnvs());

describe("NXT-03G catálogo e descoberta da primeira onda", () => {
  it("mantém as cinco ferramentas v1 e publica as expansões aprovadas", () => {
    expect(
      publishedTools.filter((tool) => tool.firstWave).map((tool) => tool.id),
    ).toEqual(waveOneIds);
    expect(tools.filter((tool) => tool.status === "available")).toHaveLength(
      16,
    );
    expect(
      tools.filter(
        (tool) => tool.status !== "available" && !tool.seo.indexable,
      ),
    ).toHaveLength(23);
  });

  it("distingue a ação de cards disponíveis e planejados", () => {
    const available = tools.find((tool) => tool.id === "CON-01")!;
    const planned = tools.find((tool) => tool.id === "CON-02")!;
    expect(
      renderToStaticMarkup(createElement(ToolCard, { tool: available })),
    ).toContain("Abrir ferramenta");
    expect(
      renderToStaticMarkup(createElement(ToolCard, { tool: planned })),
    ).toContain("Ver escopo e preparação");
  });

  it("publica catálogo, oito categorias e dezesseis ferramentas", () => {
    vi.stubEnv("NXT_ENABLED", "true");
    const urls = sitemap()
      .map((entry) => entry.url)
      .filter((url) => url.includes("/tools"));
    expect(urls).toHaveLength(25);
    expect(urls.filter((url) => url.includes("/categoria/"))).toHaveLength(8);
    expect(urls.some((url) => /fixture|test|internal/i.test(url))).toBe(false);
    expect(urls.filter((url) => /\/tools\/[^/]+$/.test(url))).toHaveLength(16);
  });
});

describe("NXT-03G privacidade e isolamento de bundle", () => {
  it("não transporta, persiste ou registra dados técnicos nas cinco UIs", async () => {
    const sources = await Promise.all(
      toolDirectories.map(async (directory) => {
        const file = `${directory[0].toUpperCase()}${directory.slice(1).replace("-", "")}Tool.tsx`;
        return readFile(
          resolve(process.cwd(), "src/modules/tools/tools", directory, file),
          "utf8",
        );
      }),
    );
    const joined = sources.join("\n");
    expect(joined).not.toMatch(
      /fetch\(|XMLHttpRequest|FormData|sendBeacon|localStorage|sessionStorage|console\.(?:log|info|warn|error)/,
    );
  });

  it("mantém as cinco engines/parsers atrás de loaders dinâmicos", async () => {
    const [loaders, shell] = await Promise.all([
      Promise.all(
        toolDirectories.map((directory) =>
          readFile(
            resolve(
              process.cwd(),
              "src/modules/tools/tools",
              directory,
              "load.ts",
            ),
            "utf8",
          ),
        ),
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/catalog/ToolShell.tsx"),
        "utf8",
      ),
    ]);
    for (const loader of loaders)
      expect(loader).toMatch(/import\("\.\/(?:engine|parser)"\)/);
    expect(shell).not.toMatch(/\/engine|\/parser/);
  });
});

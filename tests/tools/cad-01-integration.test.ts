import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ToolSchema } from "@/components/seo/ToolSchema";
import { CAD01_LIMITS } from "@/modules/tools/tools/cad-01/constants";
import { inspectDxfBytes } from "@/modules/tools/tools/cad-01/parser";
import { Cad01Tool } from "@/modules/tools/tools/cad-01/Cad01Tool";

function largeAsciiDxf(entityCount: number) {
  const entities = Array.from(
    { length: entityCount },
    (_, index) => `0\nPOINT\n8\n0\n10\n${index}\n20\n${index % 1000}`,
  ).join("\n");
  return new TextEncoder().encode(
    `0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1032\n9\n$INSUNITS\n70\n6\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n${entities}\n0\nENDSEC\n0\nEOF`,
  );
}

describe("CAD-01 interface e privacidade", () => {
  it("renderiza seleção local, limites, ajuda e integração futura", () => {
    const html = renderToStaticMarkup(createElement(Cad01Tool));
    expect(html).toContain('id="cad01-file"');
    expect(html).toContain('accept=".dxf,application/dxf,image/vnd.dxf"');
    expect(html).toContain("Selecione ou arraste um DXF ASCII");
    expect(html).toContain("2 MiB");
    expect(html).toContain("Subset interpretado");
    expect(html).toContain("Privacidade local");
    expect(html).toContain("Abrir no NexactCAD — integração futura");
    expect(html).toContain('aria-live="polite"');
  });

  it("não contém transporte, persistência ou telemetria de arquivo", async () => {
    const source = await readFile(
      resolve(process.cwd(), "src/modules/tools/tools/cad-01/Cad01Tool.tsx"),
      "utf8",
    );
    expect(source).not.toMatch(
      /fetch\(|XMLHttpRequest|localStorage|sessionStorage|FormData|sendBeacon|trackEvent|captureEvent/,
    );
    expect(source).toContain("file.arrayBuffer()");
    expect(source).not.toContain("setFileName");
    expect(source).toContain("window.location.origin");
    expect(source).toContain("window.location.pathname");
    expect(source).not.toContain("window.location.search");
  });

  it("mantém o parser atrás de import dinâmico e sem dependência DXF externa", async () => {
    const [loader, component, shell, catalog, packageJson] = await Promise.all([
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/cad-01/load.ts"),
        "utf8",
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/tools/cad-01/Cad01Tool.tsx"),
        "utf8",
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/catalog/ToolShell.tsx"),
        "utf8",
      ),
      readFile(
        resolve(process.cwd(), "src/modules/tools/catalog/registry.ts"),
        "utf8",
      ),
      readFile(resolve(process.cwd(), "package.json"), "utf8"),
    ]);
    expect(loader).toContain('import("./parser")');
    expect(component).toContain('from "./load"');
    expect(component).not.toContain('from "./parser"');
    expect(shell).not.toContain("cad-01/parser");
    expect(catalog).not.toContain("cad-01/parser");
    expect(packageJson).not.toMatch(/dxf-parser|@dxfjs\/parser/);
  });
});

describe("CAD-01 performance, acesso e SEO", () => {
  it("inspeciona 20 mil entidades/80 mil grupos dentro do budget síncrono", () => {
    const bytes = largeAsciiDxf(20_000);
    expect(bytes.byteLength).toBeLessThan(CAD01_LIMITS.maxBytes);
    const started = performance.now();
    const result = inspectDxfBytes(bytes);
    const elapsed = performance.now() - started;
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.report.counts.entities).toBe(20_000);
    expect(result.report.counts.groups).toBeLessThan(CAD01_LIMITS.maxGroups);
    expect(elapsed).toBeLessThan(CAD01_LIMITS.maxProcessingMs);
  });

  it("publica structured data coerente com inspeção local gratuita", () => {
    const html = renderToStaticMarkup(
      createElement(ToolSchema, {
        description: "Inspeciona DXF ASCII localmente.",
        features: ["Versão, unidades, layers, blocos e entidades"],
        name: "Inspetor DXF",
        path: "/tools/inspetor-dxf",
      }),
    );
    expect(html).toContain("WebApplication");
    expect(html).toContain("EngineeringApplication");
    expect(html).toContain("isAccessibleForFree");
  });
});

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ToolSchema } from "@/components/seo/ToolSchema";
import { Top01Tool } from "@/modules/tools/tools/top-01/Top01Tool";
import {
  defaultTop01State,
  stateForTop01Mode,
} from "@/modules/tools/tools/top-01/model";
import {
  createTop01ShareUrl,
  parseTop01ShareUrl,
} from "@/modules/tools/tools/top-01/share";

describe("TOP-01 interação e privacidade", () => {
  it("troca direta/inversa limpando valores técnicos", () => {
    expect(
      stateForTop01Mode("inverse", {
        ...defaultTop01State,
        azimuth: "45",
        distance: "100",
        precision: 4,
        startEast: "500000",
        startNorth: "7400000",
        unit: "cm",
      }),
    ).toEqual({
      ...defaultTop01State,
      mode: "inverse",
      precision: 4,
      unit: "cm",
    });
  });

  it("compartilha somente configuração e restaura campos técnicos vazios", () => {
    const shared = createTop01ShareUrl(
      "https://nexact.com.br/tools/cogo-direta-inversa",
      {
        angleFormat: "dms",
        azimuth: "45 30 0",
        distance: "123,45",
        endEast: "500100",
        endNorth: "7400100",
        mode: "inverse",
        precision: 4,
        startEast: "500000",
        startNorth: "7400000",
        unit: "m",
      },
    );
    expect(shared.ok).toBe(true);
    if (!shared.ok) return;
    expect(shared.value).not.toMatch(
      /500000|7400000|500100|7400100|123%2C45|45\+30|azimuth|distance|east|north/i,
    );
    expect(parseTop01ShareUrl(shared.value)).toMatchObject({
      ok: true,
      value: {
        angleFormat: "dms",
        azimuth: "",
        distance: "",
        endEast: "",
        endNorth: "",
        mode: "inverse",
        precision: 4,
        startEast: "",
        startNorth: "",
        unit: "m",
      },
    });
  });

  it("renderiza controles, conteúdo e aviso de privacidade sem carregar a engine", () => {
    const html = renderToStaticMarkup(createElement(Top01Tool));
    expect(html).toContain('id="top01-mode"');
    expect(html).toContain('id="top01-start-east"');
    expect(html).toContain('id="top01-start-north"');
    expect(html).toContain('id="top01-azimuth"');
    expect(html).toContain('id="top01-distance"');
    expect(html).toContain('type="submit"');
    expect(html).toContain("Convenções adotadas");
    expect(html).toContain("Geometria plana, não geodésia");
    expect(html).toContain("Coordenadas podem ser sensíveis");
    expect(html).toContain("sm:grid-cols-2");
    expect(html).toContain('aria-live="polite"');
    expect(html).not.toContain("Exportar");
  });

  it("publica structured data coerente com execução gratuita local", () => {
    const html = renderToStaticMarkup(
      createElement(ToolSchema, {
        description: "COGO direta e inversa em plano cartesiano local.",
        features: ["Azimute decimal e DMS"],
        name: "COGO direta e inversa",
        path: "/tools/cogo-direta-inversa",
      }),
    );
    expect(html).toContain("WebApplication");
    expect(html).toContain("EngineeringApplication");
    expect(html).toContain("isAccessibleForFree");
  });
});

describe("TOP-01 lazy loading e isolamento", () => {
  it("mantém o engine atrás de import dinâmico e fora do catálogo", async () => {
    const loader = await readFile(
      resolve(process.cwd(), "src/modules/tools/tools/top-01/load.ts"),
      "utf8",
    );
    const component = await readFile(
      resolve(process.cwd(), "src/modules/tools/tools/top-01/Top01Tool.tsx"),
      "utf8",
    );
    const catalog = await readFile(
      resolve(process.cwd(), "src/modules/tools/catalog/registry.ts"),
      "utf8",
    );
    expect(loader).toContain('import("./engine")');
    expect(component).toContain('from "./load"');
    expect(component).not.toContain('from "./engine"');
    expect(catalog).not.toMatch(/top-01\/engine|top01Engine/);
  });
});

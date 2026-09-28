import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ToolSchema } from "@/components/seo/ToolSchema";
import { Cal01Tool } from "@/modules/tools/tools/cal-01/Cal01Tool";
import {
  defaultCal01State,
  stateForCal01Mode,
} from "@/modules/tools/tools/cal-01/model";
import {
  createCal01ShareUrl,
  parseCal01ShareUrl,
} from "@/modules/tools/tools/cal-01/share";

describe("CAL-01 interação e compartilhamento", () => {
  it("troca o modo limpando valores e preservando preferências", () => {
    expect(
      stateForCal01Mode("inclined-angle", {
        ...defaultCal01State,
        firstValue: "12",
        precision: 4,
        secondValue: "5",
        unit: "cm",
      }),
    ).toEqual({
      direction: "up",
      firstValue: "",
      mode: "inclined-angle",
      precision: 4,
      secondValue: "",
      unit: "cm",
    });
  });

  it("cria e restaura URL escalar validada", () => {
    const shared = createCal01ShareUrl(
      "https://nexact.com.br/tools/inclinacao-rampa-desnivel",
      {
        direction: "down",
        firstValue: "25,5",
        mode: "horizontal-ratio",
        precision: 3,
        secondValue: "20",
        unit: "m",
      },
    );
    expect(shared.ok).toBe(true);
    if (!shared.ok) return;
    expect(shared.value).not.toMatch(/result|output|coordinate|file/i);
    expect(parseCal01ShareUrl(shared.value)).toMatchObject({
      ok: true,
      value: {
        direction: "down",
        firstValue: "25,5",
        mode: "horizontal-ratio",
        precision: 3,
        secondValue: "20",
        unit: "m",
      },
    });
    expect(
      parseCal01ShareUrl(
        shared.value.replace("mode=horizontal-ratio", "mode=x"),
      ),
    ).toMatchObject({ ok: false });
  });

  it("renderiza controles, conteúdo técnico e layout responsivo sem carregar a engine", () => {
    const html = renderToStaticMarkup(createElement(Cal01Tool));
    expect(html).toContain('id="cal01-mode"');
    expect(html).toContain('id="cal01-first-value"');
    expect(html).toContain('id="cal01-second-value"');
    expect(html).toContain('id="cal01-unit"');
    expect(html).toContain('type="submit"');
    expect(html).toContain("Convenções e metodologia");
    expect(html).toContain("Esta é uma calculadora geométrica");
    expect(html).toContain("sm:grid-cols-2");
    expect(html).toContain('aria-live="polite"');
    expect(html).not.toContain("Exportar");
  });

  it("publica structured data coerente com a ferramenta gratuita", () => {
    const html = renderToStaticMarkup(
      createElement(ToolSchema, {
        description: "Calculadora local de inclinação, rampa e desnível.",
        features: ["Seis modos geométricos"],
        name: "Inclinação, rampa e desnível",
        path: "/tools/inclinacao-rampa-desnivel",
      }),
    );
    expect(html).toContain("WebApplication");
    expect(html).toContain("EngineeringApplication");
    expect(html).toContain("isAccessibleForFree");
  });
});

describe("CAL-01 lazy loading e isolamento", () => {
  it("mantém o engine atrás de import dinâmico e fora do catálogo", async () => {
    const loader = await readFile(
      resolve(process.cwd(), "src/modules/tools/tools/cal-01/load.ts"),
      "utf8",
    );
    const component = await readFile(
      resolve(process.cwd(), "src/modules/tools/tools/cal-01/Cal01Tool.tsx"),
      "utf8",
    );
    const catalog = await readFile(
      resolve(process.cwd(), "src/modules/tools/catalog/registry.ts"),
      "utf8",
    );
    expect(loader).toContain('import("./engine")');
    expect(component).toContain('from "./load"');
    expect(component).not.toContain('from "./engine"');
    expect(catalog).not.toMatch(/cal-01\/engine|cal01Engine/);
  });
});

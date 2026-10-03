import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ToolSchema } from "@/components/seo/ToolSchema";
import { Con01Tool } from "@/modules/tools/tools/con-01/Con01Tool";
import {
  defaultCon01State,
  stateForDimension,
  swapConversionUnits,
} from "@/modules/tools/tools/con-01/model";
import {
  createCon01ShareUrl,
  parseCon01ShareUrl,
} from "@/modules/tools/tools/con-01/share";

describe("CON-01 interação e compartilhamento", () => {
  it("troca grandeza com defaults coerentes, inverte e reinicia", () => {
    const pressure = stateForDimension("pressure", {
      ...defaultCon01State,
      value: "12,5",
    });
    expect(pressure).toEqual({
      dimension: "pressure",
      fromUnit: "kpa",
      precision: 2,
      toUnit: "bar",
      value: "",
    });
    expect(swapConversionUnits(pressure)).toMatchObject({
      fromUnit: "bar",
      toUnit: "kpa",
    });
    expect(defaultCon01State).toEqual({
      dimension: "length",
      fromUnit: "m",
      precision: 2,
      toUnit: "cm",
      value: "",
    });
  });

  it("cria e restaura URL escalar validada e rejeita alterações inválidas", () => {
    const shared = createCon01ShareUrl(
      "https://nexact.com.br/tools/conversor-unidades-engenharia",
      {
        dimension: "pressure",
        fromUnit: "kpa",
        precision: 4,
        toUnit: "psi",
        value: "250,5",
      },
    );
    expect(shared.ok).toBe(true);
    if (!shared.ok) return;
    expect(shared.value).not.toMatch(/result|output|coordinate|file/i);
    expect(parseCon01ShareUrl(shared.value)).toMatchObject({
      ok: true,
      value: {
        dimension: "pressure",
        fromUnit: "kpa",
        precision: 4,
        toUnit: "psi",
        value: "250,5",
      },
    });
    expect(
      parseCon01ShareUrl(shared.value.replace("from=kpa", "from=kg")),
    ).toMatchObject({ ok: false });
    expect(
      parseCon01ShareUrl(shared.value.replace("nxt_v=1", "nxt_v=99")),
    ).toMatchObject({ ok: false });
  });

  it("renderiza controles nativos, conteúdo e layout responsivo sem depender do engine", () => {
    const html = renderToStaticMarkup(createElement(Con01Tool));
    expect(html).toContain('id="con01-dimension"');
    expect(html).toContain('id="con01-value"');
    expect(html).toContain('type="submit"');
    expect(html).toContain("Inverter");
    expect(html).toContain("Metodologia e referências");
    expect(html).toContain("Perguntas frequentes");
    expect(html).toContain("sm:grid-cols-[1fr_auto_1fr]");
    expect(html).toContain('aria-live="polite"');
    expect(html).not.toContain("Exportar");
  });

  it("publica structured data coerente com a ferramenta gratuita", () => {
    const html = renderToStaticMarkup(
      createElement(ToolSchema, {
        description: "Conversor local de unidades de engenharia.",
        features: ["Conversão local"],
        name: "Conversor de unidades de engenharia",
        path: "/tools/conversor-unidades-engenharia",
      }),
    );
    expect(html).toContain("WebApplication");
    expect(html).toContain("EngineeringApplication");
    expect(html).toContain("isAccessibleForFree");
    expect(html).toContain('"priceCurrency":"BRL"');
  });
});

describe("CON-01 lazy loading e isolamento", () => {
  it("mantém o engine atrás de import dinâmico e fora do catálogo", async () => {
    const loader = await readFile(
      resolve(process.cwd(), "src/modules/tools/tools/con-01/load.ts"),
      "utf8",
    );
    const component = await readFile(
      resolve(process.cwd(), "src/modules/tools/tools/con-01/Con01Tool.tsx"),
      "utf8",
    );
    const catalog = await readFile(
      resolve(process.cwd(), "src/modules/tools/catalog/registry.ts"),
      "utf8",
    );
    expect(loader).toContain('import("./engine")');
    expect(component).toContain('from "./load"');
    expect(component).not.toContain('from "./engine"');
    expect(catalog).not.toMatch(/con-01\/engine|con01Engine/);
  });
});

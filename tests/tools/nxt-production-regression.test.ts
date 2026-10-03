import { access } from "node:fs/promises";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import ToolsPage from "@/app/tools/page";
import { publishedTools } from "@/modules/tools/catalog/registry";
import { isNexactToolsEnabled } from "@/server/config/feature-flags";

const v1Tools = [
  ["CAL-01", "inclinacao-rampa-desnivel", "cal-01/Cal01Tool.tsx"],
  ["CON-01", "conversor-unidades-engenharia", "con-01/Con01Tool.tsx"],
  ["CAD-01", "inspetor-dxf", "cad-01/Cad01Tool.tsx"],
  ["TOP-01", "cogo-direta-inversa", "top-01/Top01Tool.tsx"],
  ["TOP-04", "normalizador-pontos-csv-txt", "top-04/Top04Tool.tsx"],
] as const;

const postV1Tools = [
  [
    "STR-01",
    "diagramas-esforco-cortante-momento-fletor",
    "str-01/Str01Tool.tsx",
  ],
  ["ELE-01", "calculadora-grandezas-eletricas", "ele-01/Ele01Tool.tsx"],
  ["ELE-02", "potencia-corrente-monofasica-trifasica", "ele-02/Ele02Tool.tsx"],
  ["ELE-03", "queda-de-tensao", "ele-03/Ele03Tool.tsx"],
  ["ELE-04", "selecao-secao-condutores", "ele-04/Ele04Tool.tsx"],
  ["CALC-01", "calculadora-cientifica", "calc-01/Calc01Tool.tsx"],
  ["CALC-02", "calculadora-grafica", "calc-02/Calc02Tool.tsx"],
  ["FLU-01", "vazao-velocidade-pressao", "flu-01/Flu01Tool.tsx"],
  ["FLU-02", "perda-de-carga-reynolds", "flu-02/Flu02Tool.tsx"],
  ["FLU-03", "tubulacoes-diametros-acessorios", "flu-03/Flu03Tool.tsx"],
  ["FLU-04", "bombas-ponto-operacao", "flu-04/Flu04Tool.tsx"],
] as const;

const protectedTools = [...v1Tools, ...postV1Tools] as const;

afterEach(() => vi.unstubAllEnvs());

describe("NXT production anti-regression gate", () => {
  it("mantém as cinco ferramentas v1 e onze expansões na origem canônica", async () => {
    expect(publishedTools).toHaveLength(16);
    expect(publishedTools.map(({ id, slug }) => [id, slug])).toEqual(
      expect.arrayContaining(protectedTools.map(([id, slug]) => [id, slug])),
    );

    await Promise.all(
      protectedTools.map(([, , component]) =>
        access(resolve(process.cwd(), "src/modules/tools/tools", component)),
      ),
    );
  });

  it("não resolve /tools como 404 quando NXT_ENABLED=true", () => {
    vi.stubEnv("NXT_ENABLED", "true");

    expect(isNexactToolsEnabled()).toBe(true);
    expect(() => ToolsPage()).not.toThrow();
    expect(ToolsPage()).toBeTruthy();
  });

  it("mantém catálogo, dezesseis ferramentas e categorias publicadas no sitemap", () => {
    vi.stubEnv("NXT_ENABLED", "true");

    const urls = sitemap().map(({ url }) => url);
    const expectedUrls = [
      "https://nexact.com.br/tools",
      "https://nexact.com.br/tools/categoria/estruturas",
      "https://nexact.com.br/tools/categoria/eletrica",
      "https://nexact.com.br/tools/categoria/matematica",
      "https://nexact.com.br/tools/categoria/hidraulica-fluidos",
      ...protectedTools.map(
        ([, slug]) => `https://nexact.com.br/tools/${slug}`,
      ),
    ];

    expect(urls).toEqual(expect.arrayContaining(expectedUrls));
    expect(JSON.stringify(robots().rules)).not.toContain("/tools");
  });
});

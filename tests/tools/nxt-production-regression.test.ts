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

afterEach(() => vi.unstubAllEnvs());

describe("NXT production anti-regression gate", () => {
  it("mantém o catálogo e as cinco ferramentas v1 na origem canônica", async () => {
    expect(publishedTools.map(({ id, slug }) => [id, slug])).toEqual(
      expect.arrayContaining(v1Tools.map(([id, slug]) => [id, slug])),
    );

    await Promise.all(
      v1Tools.map(([, , component]) =>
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

  it("mantém catálogo e cinco ferramentas no sitemap sem bloqueio no robots", () => {
    vi.stubEnv("NXT_ENABLED", "true");

    const urls = sitemap().map(({ url }) => url);
    const expectedUrls = [
      "https://nexact.com.br/tools",
      ...v1Tools.map(([, slug]) => `https://nexact.com.br/tools/${slug}`),
    ];

    expect(urls).toEqual(expect.arrayContaining(expectedUrls));
    expect(JSON.stringify(robots().rules)).not.toContain("/tools");
  });
});

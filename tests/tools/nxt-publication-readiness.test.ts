import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { publishedTools, tools } from "@/modules/tools/catalog/registry";
import { nxtAnalyticsPolicy } from "@/modules/tools/framework/analytics";
import { isNexactToolsEnabled } from "@/server/config/feature-flags";

const toolComponents = [
  "cal-01/Cal01Tool.tsx",
  "con-01/Con01Tool.tsx",
  "cad-01/Cad01Tool.tsx",
  "top-01/Top01Tool.tsx",
  "top-04/Top04Tool.tsx",
  "str-01/Str01Tool.tsx",
  "ele-01/Ele01Tool.tsx",
  "ele-02/Ele02Tool.tsx",
  "ele-03/Ele03Tool.tsx",
  "ele-04/Ele04Tool.tsx",
  "calc-01/Calc01Tool.tsx",
  "calc-02/Calc02Tool.tsx",
  "flu-01/Flu01Tool.tsx",
  "flu-02/Flu02Tool.tsx",
  "flu-03/Flu03Tool.tsx",
  "flu-04/Flu04Tool.tsx",
] as const;

describe("NXT-PUB-01 publicação fail-closed", () => {
  it("mantém NXT desligado para flag ausente, vazia ou inválida", () => {
    expect(isNexactToolsEnabled({})).toBe(false);
    expect(isNexactToolsEnabled({ NXT_ENABLED: "" })).toBe(false);
    expect(isNexactToolsEnabled({ NXT_ENABLED: "invalid" })).toBe(false);
    expect(isNexactToolsEnabled({ NXT_ENABLED: " false " })).toBe(false);
    expect(isNexactToolsEnabled({ NXT_ENABLED: " TRUE " })).toBe(true);
  });

  it("preserva a v1 e publica dezesseis ferramentas locais e anônimas", () => {
    expect(publishedTools).toHaveLength(16);
    expect(tools.filter((tool) => tool.status === "available")).toHaveLength(
      16,
    );
    expect(
      publishedTools.every(
        (tool) =>
          tool.access === "free-anonymous" && tool.executionMode === "client",
      ),
    ).toBe(true);
  });
});

describe("NXT-PUB-01 privacidade e isolamento", () => {
  it("mantém analytics desligado e sem retenção", () => {
    expect(nxtAnalyticsPolicy).toMatchObject({
      collectionEnabled: false,
      retentionDays: 0,
    });
  });

  it("não adiciona rede, upload, storage técnico ou logs às UIs publicadas", async () => {
    const sources = await Promise.all(
      toolComponents.map((file) =>
        readFile(
          resolve(process.cwd(), "src/modules/tools/tools", file),
          "utf8",
        ),
      ),
    );
    expect(sources.join("\n")).not.toMatch(
      /fetch\(|XMLHttpRequest|FormData|sendBeacon|sessionStorage|console\.(?:log|info|warn|error)/,
    );
  });

  it("mantém integrações futuras fora do runtime produtivo", async () => {
    const sources = await Promise.all(
      toolComponents.map((file) =>
        readFile(
          resolve(process.cwd(), "src/modules/tools/tools", file),
          "utf8",
        ),
      ),
    );
    expect(sources.join("\n")).not.toMatch(
      /nexactcad:\/\/|postMessage\(|websocket|WebSocket|integration-adapter/i,
    );
  });
});

describe("NXT-PUB-01 acessibilidade estrutural", () => {
  it("mantém skip link e destino principal programaticamente focável", async () => {
    const source = await readFile(
      resolve(process.cwd(), "src/app/layout.tsx"),
      "utf8",
    );
    expect(source).toContain('href="#conteudo-principal"');
    expect(source).toContain('id="conteudo-principal"');
    expect(source).toContain("tabIndex={-1}");
  });
});

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { CAD01_LIMITS } from "@/modules/tools/tools/cad-01/constants";
import { inspectDxfBytes } from "@/modules/tools/tools/cad-01/parser";
import {
  createCad01ReportArtifact,
  createCad01Summary,
} from "@/modules/tools/tools/cad-01/report";

const encoder = new TextEncoder();
const inspect = (text: string, now?: () => number) =>
  inspectDxfBytes(encoder.encode(text), now);
const fixture = (name: string) =>
  readFile(resolve(process.cwd(), "tests/fixtures/cad-01", name));

function wrapEntities(entities: string, header = "") {
  return `0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1009\n${header}0\nENDSEC\n0\nSECTION\n2\nENTITIES\n${entities}0\nENDSEC\n0\nEOF`;
}

describe("CAD-01 reconhecimento e metadados", () => {
  it("reconhece o DXF ASCII mínimo e distingue campos ausentes", async () => {
    const result = inspectDxfBytes(
      new Uint8Array(await fixture("minimal-r12.dxf")),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.report).toMatchObject({
      counts: { entities: 0, groups: 9 },
      format: "DXF ASCII",
      units: { status: "absent" },
      version: {
        code: "AC1009",
        label: "AutoCAD R12",
        status: "homologated",
      },
    });
    expect(result.report.extents.calculatedCompleteness).toBe("unavailable");
    expect(result.report.diagnostics.map((item) => item.code)).toEqual(
      expect.arrayContaining(["UNITS_UNDEFINED", "DECLARED_EXTENTS_ABSENT"]),
    );
  });

  it("extrai versão, unidades, layers, limites e extents golden", async () => {
    const result = inspectDxfBytes(
      new Uint8Array(await fixture("geometry-ac1027.dxf")),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.report.version).toMatchObject({
      code: "AC1027",
      status: "homologated",
    });
    expect(result.report.units).toEqual({
      code: 6,
      label: "Metros",
      status: "defined",
    });
    expect(result.report.counts).toMatchObject({
      entities: 4,
      layers: 2,
      unknownEntities: 0,
    });
    expect(result.report.extents).toMatchObject({
      calculated: { maxX: 22, maxY: 12, minX: -1, minY: -2 },
      calculatedCompleteness: "complete",
      declared: { maxX: 22, maxY: 12, minX: -1, minY: -2 },
      limits: { maxX: 420, maxY: 297, minX: 0, minY: 0 },
    });
    expect(result.report.entityTypes).toEqual([
      { count: 1, support: "interpreted", type: "ARC" },
      { count: 1, support: "interpreted", type: "CIRCLE" },
      { count: 1, support: "interpreted", type: "LINE" },
      { count: 1, support: "interpreted", type: "LWPOLYLINE" },
    ]);
    expect(
      result.report.diagnostics.some((item) => item.code === "EXTENTS_DIFFER"),
    ).toBe(false);
  });

  it("lê blocos, INSERT, estados de layer e marca extents parciais", async () => {
    const result = inspectDxfBytes(
      new Uint8Array(await fixture("blocks-ac1032.dxf")),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.report.blocks).toEqual([
      { definitionEntities: 1, insertions: 1, name: "DOOR" },
    ]);
    expect(
      result.report.layers.find((layer) => layer.name === "LOCKED"),
    ).toMatchObject({
      aci: 3,
      entityCount: 2,
      frozen: true,
      linetype: "DASHED",
      locked: true,
      off: true,
    });
    expect(result.report.entityTypes).toEqual(
      expect.arrayContaining([
        { count: 1, support: "partial", type: "INSERT" },
        { count: 1, support: "partial", type: "TEXT" },
        { count: 1, support: "interpreted", type: "POINT" },
      ]),
    );
    expect(result.report.extents.calculatedCompleteness).toBe("partial");
  });

  it("contabiliza entidade desconhecida sem executar/exibir o conteúdo", async () => {
    const result = inspectDxfBytes(
      new Uint8Array(await fixture("unknown-entity.dxf")),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.report.counts.unknownEntities).toBe(1);
    expect(result.report.entityTypes).toContainEqual({
      count: 1,
      support: "unknown",
      type: "NEXACT_UNKNOWN",
    });
    expect(JSON.stringify(result.report)).not.toContain("<script>");
    expect(result.report.diagnostics).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "UNSUPPORTED_ENTITIES" }),
      ]),
    );
  });

  it("distingue versão conhecida não homologada e desconhecida", () => {
    const known = inspect(wrapEntities("", "9\n$ACADVER\n1\nAC1021\n"));
    const unknown = inspect(wrapEntities("", "9\n$ACADVER\n1\nAC9999\n"));
    expect(known.ok && unknown.ok).toBe(true);
    if (!known.ok || !unknown.ok) return;
    expect(known.report.version.status).toBe("unvalidated");
    expect(unknown.report.version.status).toBe("unknown");
  });
});

describe("CAD-01 segurança e falhas estruturais", () => {
  it("recusa vazio, DXF Binary, NUL e encoding inválido", async () => {
    expect(inspectDxfBytes(new Uint8Array())).toMatchObject({
      diagnostics: [{ code: "EMPTY_FILE" }],
      ok: false,
    });
    expect(
      inspectDxfBytes(new Uint8Array(await fixture("binary-sentinel.dxf"))),
    ).toMatchObject({
      diagnostics: [{ code: "BINARY_UNSUPPORTED" }],
      ok: false,
    });
    expect(inspectDxfBytes(encoder.encode("0\0SECTION"))).toMatchObject({
      diagnostics: [{ code: "BINARY_UNSUPPORTED" }],
      ok: false,
    });
    expect(inspectDxfBytes(new Uint8Array([0xff, 0xfe, 0xfd]))).toMatchObject({
      diagnostics: [{ code: "ENCODING_UNSUPPORTED" }],
      ok: false,
    });
  });

  it("recusa group code inválido e truncamento", async () => {
    expect(
      inspectDxfBytes(new Uint8Array(await fixture("malformed-group.dxf"))),
    ).toMatchObject({
      diagnostics: [{ code: "INVALID_GROUP_CODE" }],
      ok: false,
    });
    expect(
      inspectDxfBytes(new Uint8Array(await fixture("truncated.dxf"))),
    ).toMatchObject({ diagnostics: [{ code: "TRUNCATED_GROUP" }], ok: false });
    expect(inspect("2000\nx\n0\nEOF")).toMatchObject({
      diagnostics: [{ code: "INVALID_GROUP_CODE" }],
      ok: false,
    });
  });

  it("recusa estrutura sem EOF, nesting e seção truncada", () => {
    expect(inspect("0\nSECTION\n2\nHEADER\n0\nENDSEC")).toMatchObject({
      diagnostics: [{ code: "INVALID_STRUCTURE" }],
      ok: false,
    });
    expect(
      inspect(
        "0\nSECTION\n2\nHEADER\n0\nSECTION\n2\nENTITIES\n0\nENDSEC\n0\nEOF",
      ),
    ).toMatchObject({
      diagnostics: [{ code: "MALFORMED_SECTION" }],
      ok: false,
    });
    expect(inspect("0\nSECTION\n2\nHEADER\n0\nEOF")).toMatchObject({
      diagnostics: [{ code: "TRUNCATED_SECTION" }],
      ok: false,
    });
  });

  it("recusa tamanho, linha, valor, grupos e tempo excessivos", () => {
    expect(
      inspectDxfBytes(new Uint8Array(CAD01_LIMITS.maxBytes + 1)),
    ).toMatchObject({ diagnostics: [{ code: "FILE_TOO_LARGE" }], ok: false });
    expect(
      inspect(`0\n${"x".repeat(CAD01_LIMITS.maxLineLength + 1)}`),
    ).toMatchObject({ diagnostics: [{ code: "LINE_LIMIT" }], ok: false });
    expect(
      inspect("999\nx\n".repeat(CAD01_LIMITS.maxGroups + 1)),
    ).toMatchObject({ diagnostics: [{ code: "GROUP_LIMIT" }], ok: false });
    let tick = 0;
    expect(
      inspect(wrapEntities("0\nPOINT\n10\n1\n20\n2\n"), () => {
        tick += CAD01_LIMITS.maxProcessingMs + 1;
        return tick;
      }),
    ).toMatchObject({ diagnostics: [{ code: "PROCESSING_LIMIT" }], ok: false });
  });

  it("recusa limites de entidades, layers e blocos", () => {
    const entities = "0\nNEXACT_UNKNOWN\n".repeat(CAD01_LIMITS.maxEntities + 1);
    expect(inspect(wrapEntities(entities))).toMatchObject({
      diagnostics: [{ code: "ENTITY_LIMIT" }],
      ok: false,
    });

    const layers = `0\nSECTION\n2\nTABLES\n0\nTABLE\n2\nLAYER\n${Array.from({ length: CAD01_LIMITS.maxLayers + 1 }, (_, index) => `0\nLAYER\n2\nL${index}\n`).join("")}0\nENDTAB\n0\nENDSEC\n0\nEOF`;
    expect(inspect(layers)).toMatchObject({
      diagnostics: [{ code: "LAYER_LIMIT" }],
      ok: false,
    });

    const blocks = `0\nSECTION\n2\nBLOCKS\n${Array.from({ length: CAD01_LIMITS.maxBlocks + 1 }, (_, index) => `0\nBLOCK\n2\nB${index}\n0\nENDBLK\n`).join("")}0\nENDSEC\n0\nEOF`;
    expect(inspect(blocks)).toMatchObject({
      diagnostics: [{ code: "BLOCK_LIMIT" }],
      ok: false,
    });
  });

  it("marca geometria inválida e referências inconsistentes sem inventar dados", () => {
    const result = inspect(
      wrapEntities(
        "0\nLINE\n8\nMISSING\n10\nNaN\n20\n0\n11\n1\n21\n1\n0\nINSERT\n8\nMISSING\n2\nNO_BLOCK\n",
      ),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.report.extents.calculatedCompleteness).toBe("unavailable");
    expect(result.report.diagnostics.map((item) => item.code)).toEqual(
      expect.arrayContaining([
        "ENTITY_GEOMETRY_INVALID",
        "BLOCK_REFERENCE_MISSING",
        "LAYER_REFERENCE_MISSING",
      ]),
    );
  });

  it("sinaliza seção desconhecida e extents divergentes quando comparáveis", () => {
    const header = "9\n$EXTMIN\n10\n0\n20\n0\n9\n$EXTMAX\n10\n100\n20\n100\n";
    const dxf = wrapEntities(
      "0\nLINE\n8\n0\n10\n0\n20\n0\n11\n1\n21\n1\n",
      header,
    ).replace(
      "0\nEOF",
      "0\nSECTION\n2\nNEXACT_CUSTOM\n1\nignored\n0\nENDSEC\n0\nEOF",
    );
    const result = inspect(dxf);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.report.diagnostics.map((item) => item.code)).toEqual(
      expect.arrayContaining(["EXTENTS_DIFFER", "UNKNOWN_SECTION"]),
    );
  });
});

describe("CAD-01 relatório derivado e privacidade", () => {
  it("copia resumo sem nomes ou coordenadas", async () => {
    const result = inspectDxfBytes(
      new Uint8Array(await fixture("blocks-ac1032.dxf")),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const summary = createCad01Summary(result.report);
    expect(summary).toContain("Entidades: 3");
    expect(summary).not.toMatch(/DOOR|LOCKED|100|200|CONTEUDO/);
  });

  it("exporta relatório técnico versionado sem nomes, textos ou coordenadas", async () => {
    const result = inspectDxfBytes(
      new Uint8Array(await fixture("blocks-ac1032.dxf")),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const artifact = createCad01ReportArtifact(result.report);
    expect(artifact).toMatchObject({
      encoding: "utf-8",
      filename: "relatorio-cad-01.txt",
      mimeType: "text/plain;charset=utf-8",
    });
    expect(artifact.content).toContain("CAD-01 1.0.0");
    expect(artifact.content).toContain("Extents calculados: parciais");
    expect(artifact.content).not.toMatch(
      /Extents calculados: (?:complete|partial|unavailable)/,
    );
    expect(artifact.content).toContain("Subset interpretado");
    expect(artifact.content).not.toMatch(/DOOR|LOCKED|100|200|CONTEUDO/);
  });
});

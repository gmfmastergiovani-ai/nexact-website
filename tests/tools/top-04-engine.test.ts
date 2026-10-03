import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import {
  TOP04_LIMITS,
  pointFormatFields,
} from "@/modules/tools/tools/top-04/constants";
import {
  detectPointDocument,
  exportPointDocument,
  normalizePointDocument,
} from "@/modules/tools/tools/top-04/engine";
import type { ParserConfiguration } from "@/modules/tools/tools/top-04/types";

const fixture = (name: string) =>
  readFile(resolve(process.cwd(), "tests/fixtures/top-04", name), "utf8");

const pnezd: ParserConfiguration = {
  decimal: ".",
  delimiter: ";",
  hasHeader: true,
  mapping: pointFormatFields.PNEZD,
};

describe("TOP-04 detecção", () => {
  it("detecta PNEZD, ponto e vírgula, cabeçalho e decimal vírgula", async () => {
    expect(
      detectPointDocument(await fixture("pnezd-semicolon-decimal-comma.csv")),
    ).toMatchObject({
      columnCount: 5,
      confidence: "high",
      decimal: ",",
      delimiter: ";",
      hasHeader: true,
      mapping: ["id", "north", "east", "elevation", "description"],
    });
  });

  it("detecta PENZD tabulado", async () => {
    expect(detectPointDocument(await fixture("penzd-tab.txt"))).toMatchObject({
      confidence: "high",
      delimiter: "\t",
      mapping: ["id", "east", "north", "elevation", "description"],
    });
  });

  it("detecta ENZ com cabeçalho e vírgula delimitadora", async () => {
    expect(detectPointDocument(await fixture("enz-header.csv"))).toMatchObject({
      confidence: "high",
      decimal: ".",
      delimiter: ",",
      mapping: ["east", "north", "elevation"],
    });
  });

  it("mantém NEZ/ENZ sem cabeçalho como ambíguo", async () => {
    const result = detectPointDocument(await fixture("nez-space.txt"));
    expect(result).toMatchObject({
      confidence: "ambiguous",
      delimiter: " ",
      formatCandidates: ["NEZ", "ENZ"],
      mapping: ["ignore", "ignore", "ignore"],
    });
    expect(result.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "ambiguous-format" }),
      ]),
    );
  });

  it("não resolve vírgula decimal e delimitadora silenciosamente", async () => {
    const result = detectPointDocument(await fixture("ambiguous.csv"));
    expect(result.confidence).toBe("ambiguous");
    expect(result.mapping.every((field) => field === "ignore")).toBe(true);
  });

  it("remove BOM e reconhece cabeçalho", async () => {
    const crlf = (await fixture("bom-crlf.csv")).replaceAll("\n", "\r\n");
    expect(detectPointDocument(crlf)).toMatchObject({
      confidence: "high",
      hasHeader: true,
      mapping: pointFormatFields.PNEZD,
    });
  });

  it("sinaliza coluna desconhecida em vez de descartá-la silenciosamente", async () => {
    const result = detectPointDocument(await fixture("extra-column.csv"));
    expect(result.mapping.at(-1)).toBe("ignore");
    expect(result.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "unknown-column" }),
      ]),
    );
  });

  it("recusa entrada vazia e acima dos limites", () => {
    expect(detectPointDocument("").issues[0].code).toBe("empty-input");
    expect(
      detectPointDocument("x".repeat(TOP04_LIMITS.maxBytes + 1)).issues,
    ).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: "too-large" })]),
    );
    expect(
      detectPointDocument(
        Array.from({ length: TOP04_LIMITS.maxLines + 1 }, () => "1;2;3").join(
          "\n",
        ),
      ).issues,
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "too-many-lines" }),
      ]),
    );
  });
});

describe("TOP-04 parsing e validação", () => {
  it("normaliza PNEZD com decimal vírgula", async () => {
    const result = normalizePointDocument(
      await fixture("pnezd-semicolon-decimal-comma.csv"),
      {
        ...pnezd,
        decimal: ",",
      },
    );
    expect(result.stats).toMatchObject({ invalid: 0, valid: 2 });
    expect(result.points[0]).toMatchObject({
      description: "BASE",
      east: 500000.25,
      elevation: 101.5,
      id: "1",
      north: 7400000.125,
    });
  });

  it("normaliza PENZD, NEZ e ENZ após confirmação manual", async () => {
    const penzdText = await fixture("penzd-tab.txt");
    expect(
      normalizePointDocument(penzdText, {
        decimal: ".",
        delimiter: "\t",
        hasHeader: true,
        mapping: pointFormatFields.PENZD,
      }).points[0],
    ).toMatchObject({ east: 500000.25, north: 7400000.125 });
    const nezText = await fixture("nez-space.txt");
    expect(
      normalizePointDocument(nezText, {
        decimal: ".",
        delimiter: " ",
        hasHeader: false,
        mapping: pointFormatFields.NEZ,
      }).points[0],
    ).toMatchObject({ east: 500000.25, north: 7400000.125 });
    const enzText = await fixture("enz-header.csv");
    expect(
      normalizePointDocument(enzText, {
        decimal: ".",
        delimiter: ",",
        hasHeader: true,
        mapping: pointFormatFields.ENZ,
      }).points[0],
    ).toMatchObject({ east: 500000.25, north: 7400000.125 });
  });

  it("aceita negativos, zeros e notação científica deliberadamente", () => {
    const result = normalizePointDocument(
      "P;N;E;Z;D\nA;-1.2e3;0;+4E-2;OK",
      pnezd,
    );
    expect(result.points[0]).toMatchObject({
      east: 0,
      elevation: 0.04,
      north: -1200,
    });
  });

  it("registra linhas vazias sem descartá-las silenciosamente", () => {
    const result = normalizePointDocument(
      "P;N;E;Z;D\n1;10;20;30;OK\n\n2;11;21;31;OK",
      pnezd,
    );
    expect(result.stats.empty).toBe(1);
    expect(result.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "ignored-line", line: 3 }),
      ]),
    );
  });

  it("rejeita coluna ausente, número inválido e quantidade incorreta", async () => {
    const result = normalizePointDocument(await fixture("invalid.csv"), pnezd);
    expect(result.stats).toMatchObject({ invalid: 3, valid: 1 });
    expect(result.rejected.map((line) => line.line)).toEqual([3, 4, 5]);
    expect(result.issues.map((issue) => issue.code)).toEqual(
      expect.arrayContaining([
        "missing-coordinate",
        "invalid-number",
        "invalid-column-count",
      ]),
    );
  });

  it("rejeita identificador duplicado e preserva a primeira linha", async () => {
    const result = normalizePointDocument(
      await fixture("duplicates.csv"),
      pnezd,
    );
    expect(result.points).toHaveLength(1);
    expect(result.rejected).toHaveLength(1);
    expect(result.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "duplicate-id", line: 3 }),
      ]),
    );
  });

  it("exige mapeamento E/N/Z exatamente uma vez", () => {
    const result = normalizePointDocument("1;2;3", {
      decimal: ".",
      delimiter: ";",
      hasHeader: false,
      mapping: ["east", "east", "elevation"],
    });
    expect(result.points).toHaveLength(0);
    expect(result.issues[0].code).toBe("ambiguous-format");
  });

  it("recusa NaN, Infinity e identificador de fórmula, mas mantém falha recuperável", async () => {
    const result = normalizePointDocument(
      await fixture("adversarial.csv"),
      pnezd,
    );
    expect(result.points).toHaveLength(1);
    expect(result.rejected).toHaveLength(3);
    expect(JSON.stringify(result)).not.toMatch(/"east":NaN|"north":Infinity/);
    expect(result.issues.map((issue) => issue.code)).toEqual(
      expect.arrayContaining(["formula-id", "invalid-number"]),
    );
  });

  it("aplica limites de linha, campo e tempo", () => {
    const longLine = `1;10;20;30;${"x".repeat(TOP04_LIMITS.maxLineLength)}`;
    expect(
      normalizePointDocument(`P;N;E;Z;D\n${longLine}`, pnezd).issues.map(
        (issue) => issue.code,
      ),
    ).toEqual(expect.arrayContaining(["line-too-long", "field-too-long"]));
    let tick = 0;
    const timed = normalizePointDocument(
      "P;N;E;Z;D\n1;10;20;30;A\n2;11;21;31;B",
      pnezd,
      () => {
        tick += TOP04_LIMITS.maxProcessingMs + 1;
        return tick;
      },
    );
    expect(timed.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "processing-limit" }),
      ]),
    );
  });
});

describe("TOP-04 exportação e segurança CSV", () => {
  it("gera golden PNEZD independente com CRLF", async () => {
    const normalized = normalizePointDocument(await fixture("penzd-tab.txt"), {
      decimal: ".",
      delimiter: "\t",
      hasHeader: true,
      mapping: pointFormatFields.PENZD,
    });
    const artifact = exportPointDocument(normalized, {
      decimal: ",",
      delimiter: ";",
      extension: "csv",
      format: "PNEZD",
      includeHeader: true,
      precision: 3,
    });
    expect(artifact.content.replaceAll("\r\n", "\n")).toBe(
      (await fixture("golden-pnezd.csv")).replaceAll("\r\n", "\n").trim(),
    );
    expect(artifact).toMatchObject({
      encoding: "utf-8",
      exported: 2,
      rejected: 0,
    });
  });

  it.each(["PNEZD", "PENZD", "NEZ", "ENZ"] as const)(
    "exporta %s na ordem documentada",
    (format) => {
      const normalized = normalizePointDocument(
        "P;N;E;Z;D\nA;10;20;30;BASE",
        pnezd,
      );
      const artifact = exportPointDocument(normalized, {
        decimal: ".",
        delimiter: ",",
        extension: "txt",
        format,
        includeHeader: true,
        precision: 1,
      });
      expect(artifact.content.split("\r\n")[0]).toBe(
        pointFormatFields[format]
          .map(
            (field) =>
              ({
                id: "P",
                north: "N",
                east: "E",
                elevation: "Z",
                description: "D",
                ignore: "",
              })[field],
          )
          .join(","),
      );
    },
  );

  it("neutraliza fórmula somente na descrição e rejeita identificador perigoso", () => {
    const normalized = normalizePointDocument(
      "P;N;E;Z;D\n1;10;20;30;=2+2\n=CMD();11;21;31;BAD",
      pnezd,
    );
    const artifact = exportPointDocument(normalized, {
      decimal: ".",
      delimiter: ";",
      extension: "csv",
      format: "PNEZD",
      includeHeader: true,
      precision: 2,
    });
    expect(artifact.content).toContain("'=2+2");
    expect(artifact.formulaCellsMitigated).toBe(1);
    expect(artifact.exported).toBe(1);
    expect(artifact.rejected).toBe(1);
    expect(artifact.content).not.toContain("CMD");
  });

  it("faz round-trip nos quatro formatos quando os campos existem", () => {
    const original = normalizePointDocument(
      "P;N;E;Z;D\nA;10.25;20.5;-3.75;BASE",
      pnezd,
    );
    for (const format of ["PNEZD", "PENZD", "NEZ", "ENZ"] as const) {
      const artifact = exportPointDocument(original, {
        decimal: ".",
        delimiter: ";",
        extension: "csv",
        format,
        includeHeader: true,
        precision: 6,
      });
      const roundTrip = normalizePointDocument(artifact.content, {
        decimal: ".",
        delimiter: ";",
        hasHeader: true,
        mapping: pointFormatFields[format],
      });
      expect(roundTrip.points[0]).toMatchObject({
        east: 20.5,
        elevation: -3.75,
        north: 10.25,
      });
    }
  });

  it("recusa precisão inválida", () => {
    const normalized = normalizePointDocument(
      "P;N;E;Z;D\nA;10;20;30;BASE",
      pnezd,
    );
    expect(() =>
      exportPointDocument(normalized, {
        ...{
          decimal: "." as const,
          delimiter: ";" as const,
          extension: "csv" as const,
          format: "PNEZD" as const,
          includeHeader: true,
        },
        precision: 9,
      }),
    ).toThrow(/Precisão/);
  });

  it("recusa vírgula simultaneamente como delimitador e decimal", () => {
    const normalized = normalizePointDocument(
      "P;N;E;Z;D\nA;10;20;30;BASE",
      pnezd,
    );
    expect(() =>
      exportPointDocument(normalized, {
        decimal: ",",
        delimiter: ",",
        extension: "csv",
        format: "PNEZD",
        includeHeader: true,
        precision: 3,
      }),
    ).toThrow(/simultaneamente/);
  });
});

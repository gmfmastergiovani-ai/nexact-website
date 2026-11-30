import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import {
  NXT_FRAMEWORK_VERSION,
  convertUnit,
  createToolEngine,
  formatNumber,
  frameworkLengthUnits,
  parsePtBrNumber,
  roundForPresentation,
  toolError,
} from "@/modules/tools/framework";
import { loadFixture } from "@/modules/tools/framework/fixtures/load";

describe("NXT Tool Framework: parsing, unidades e precisão", () => {
  it("aceita pt-BR explícito e rejeita separadores ambíguos", () => {
    expect(parsePtBrNumber("1.234,56")).toMatchObject({
      ok: true,
      value: { value: 1234.56 },
    });
    expect(parsePtBrNumber("12,5")).toMatchObject({
      ok: true,
      value: { value: 12.5 },
    });
    expect(parsePtBrNumber("1.234")).toMatchObject({
      ok: false,
      issues: [{ code: "INPUT_INVALID" }],
    });
    expect(parsePtBrNumber("1,234.56")).toMatchObject({ ok: false });
  });

  it("converte somente grandezas compatíveis e mantém o valor canônico íntegro", () => {
    const [metre, centimetre] = frameworkLengthUnits;
    expect(convertUnit(250, centimetre, metre)).toMatchObject({
      ok: true,
      value: 2.5,
    });
    expect(
      convertUnit(1, metre, {
        dimension: "area",
        factorToCanonical: 1,
        label: "metro quadrado",
        symbol: "m²",
      }),
    ).toMatchObject({ ok: false, issues: [{ code: "UNSUPPORTED" }] });

    const canonical = 1.23456;
    expect(formatNumber(canonical, { precision: 2 })).toBe("1,23");
    expect(canonical).toBe(1.23456);
    expect(roundForPresentation(-1.235, 2)).toBe(-1.24);
  });
});

describe("NXT Tool Framework: pipeline", () => {
  it("executa parse, normalize, validate, process e format em ordem", async () => {
    const stages: string[] = [];
    const engine = createToolEngine({
      engineVersion: "test-1",
      format(value: number) {
        stages.push("format");
        return { ok: true, value: String(value) };
      },
      frameworkVersion: NXT_FRAMEWORK_VERSION,
      normalize(value: number) {
        stages.push("normalize");
        return { ok: true, value };
      },
      parse(value: string) {
        stages.push("parse");
        return { ok: true, value: Number(value) };
      },
      process(value: number) {
        stages.push("process");
        return { ok: true, value: value * 2 };
      },
      validate(value: number) {
        stages.push("validate");
        return { ok: true, value };
      },
    });

    expect(await engine.run("2")).toMatchObject({
      canonical: 4,
      formatted: "4",
      ok: true,
    });
    expect(stages).toEqual([
      "parse",
      "normalize",
      "validate",
      "process",
      "format",
    ]);
  });

  it("interrompe na etapa inválida e não expõe exceções internas", async () => {
    const invalid = createToolEngine({
      engineVersion: "test-2",
      format: (value: number) => ({ ok: true, value }),
      frameworkVersion: NXT_FRAMEWORK_VERSION,
      normalize: (value: number) => ({ ok: true, value }),
      parse: () => ({ issues: [toolError("INPUT_INVALID")], ok: false }),
      process: (value: number) => ({ ok: true, value }),
      validate: (value: number) => ({ ok: true, value }),
    });
    expect(await invalid.run("x")).toMatchObject({ ok: false, stage: "parse" });

    const throwing = createToolEngine({
      engineVersion: "test-3",
      format: (value: number) => ({ ok: true, value }),
      frameworkVersion: NXT_FRAMEWORK_VERSION,
      normalize: (value: number) => ({ ok: true, value }),
      parse: () => {
        throw new Error("segredo interno");
      },
      process: (value: number) => ({ ok: true, value }),
      validate: (value: number) => ({ ok: true, value }),
    });
    const result = await throwing.run("x");
    expect(result).toMatchObject({
      issues: [{ code: "PROCESSING_FAILED" }],
      ok: false,
      stage: "process",
    });
    expect(JSON.stringify(result)).not.toContain("segredo interno");
  });
});

describe("fixtures internas sem finalidade produtiva", () => {
  it("valida os fluxos escalar, tabular e descritor de arquivo", async () => {
    const scalar = await loadFixture("scalar");
    const table = await loadFixture("table");
    const file = await loadFixture("file");

    expect(await scalar.run({ value: "12,5" })).toMatchObject({
      canonical: { doubledValue: 25 },
      formatted: { result: "25,00" },
      ok: true,
    });
    expect(await table.run({ pasted: "A;1,5\nB;inválido\nC;2" })).toMatchObject(
      {
        canonical: {
          accepted: [
            { label: "A", value: 1.5 },
            { label: "C", value: 2 },
          ],
          rejectedRows: 1,
        },
        ok: true,
        warnings: [{ code: "RESULT_WARNING" }],
      },
    );
    expect(
      await file.run({ extension: ".txt", name: "simulado.txt", size: 512 }),
    ).toMatchObject({
      canonical: { accepted: true, extension: "txt", size: 512 },
      ok: true,
    });
    expect(
      await file.run({ extension: ".dxf", name: "nao-parsear.dxf", size: 512 }),
    ).toMatchObject({ ok: false, stage: "validate" });
  });

  it("mantém fixtures lazy e fora das rotas e do catálogo públicos", async () => {
    const loader = await readFile(
      resolve(process.cwd(), "src/modules/tools/framework/fixtures/load.ts"),
      "utf8",
    );
    expect(loader).toContain('import("./scalar")');
    expect(loader).toContain('import("./table")');
    expect(loader).toContain('import("./file")');

    const publicFiles = [
      "src/app/tools/page.tsx",
      "src/app/tools/[toolSlug]/page.tsx",
      "src/modules/tools/catalog/index.ts",
      "src/modules/tools/catalog/registry.ts",
      "src/modules/tools/catalog/ToolShell.tsx",
      "src/modules/tools/framework/index.ts",
    ];
    const publicSource = (
      await Promise.all(
        publicFiles.map((file) =>
          readFile(resolve(process.cwd(), file), "utf8"),
        ),
      )
    ).join("\n");
    expect(publicSource).not.toMatch(
      /(?:from\s+|import\()["'][^"']*(?:framework\/fixtures|fixtures\/load)/,
    );
    expect(publicSource).not.toMatch(/dxf-parser|proj4|papaparse/i);
  });
});

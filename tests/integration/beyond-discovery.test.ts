import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Landing from "@/features/beyond-discovery/legacy/Landing";
import Archive from "@/features/beyond-discovery/legacy/Archive";
import {
  validateCheckpoint,
  revealHint,
} from "@/features/beyond-discovery/legacy/actions";
import {
  expeditions,
  getExpedition,
  checkpointPath,
} from "@/features/beyond-discovery/legacy/registry";
import {
  completeCheckpoint,
  emptyProgress,
  isUnlocked,
  parseProgress,
  storageKey,
} from "@/features/beyond-discovery/legacy/progress";
const expedition = expeditions[0];
describe("BD-WEB-00 — fixtures and engine", () => {
  it("renders the landing and its archive CTA", () => {
    const html = renderToStaticMarkup(createElement(Landing));
    expect(html).toContain("Acessar Expedition Archive");
    expect(html).toContain('href="/beyonddiscovery/archive"');
    expect(html).toContain("<h1>");
  });
  it("renders only the registered expedition in archive", () => {
    const html = renderToStaticMarkup(createElement(Archive));
    expect(html).toContain("A Tumba que Não Existia");
    expect(html).toContain("DEVELOPMENT / P0");
    expect(expeditions).toHaveLength(1);
  });
  it("finds BD-101 and rejects unknown expeditions", () => {
    expect(getExpedition("bd-101")).toEqual(expedition);
    expect(getExpedition("bd-102")).toBeUndefined();
  });
  it("builds a stable checkpoint deep link", () => {
    expect(checkpointPath("BD-101", "01")).toBe(
      "/beyonddiscovery/archive/bd-101/checkpoint/01",
    );
  });
  it("rejects an invalid checkpoint", async () => {
    expect((await validateCheckpoint("bd-101", "99", "CAMPO-42")).state).toBe(
      "invalid",
    );
  });
  it("rejects inherited object keys", async () => {
    expect(
      (await validateCheckpoint("bd-101", "constructor", "CAMPO-42")).state,
    ).toBe("invalid");
    expect(await revealHint("bd-101", "constructor", 1)).toBeNull();
  });
  it("returns incorrect without the solution", async () => {
    const result = await validateCheckpoint("bd-101", "01", "wrong");
    expect(result.state).toBe("incorrect");
    expect(JSON.stringify(result)).not.toContain("CAMPO-42");
  });
  it("validates fictitious response on the server", async () => {
    expect((await validateCheckpoint("bd-101", "01", " campo-42 ")).state).toBe(
      "correct",
    );
  });
  it("rejects oversized input", async () => {
    expect(
      (await validateCheckpoint("bd-101", "01", "a".repeat(101))).state,
    ).toBe("invalid");
  });
  it("provides exactly three progressive hints", async () => {
    const hints = await Promise.all(
      [1, 2, 3].map((level) => revealHint("bd-101", "01", level)),
    );
    expect(hints.every(Boolean)).toBe(true);
    expect(hints[0]).not.toContain("CAMPO-42");
    expect(hints[2]).toContain("CAMPO-42");
    expect(new Set(hints).size).toBe(3);
  });
  it("rejects invalid hint levels", async () => {
    for (const level of [0, 4, 1.5])
      expect(await revealHint("bd-101", "01", level)).toBeNull();
  });
  it("starts locked and unlocks only the completed checkpoint", () => {
    expect(isUnlocked("01", emptyProgress())).toBe(false);
    expect(isUnlocked("01", completeCheckpoint(emptyProgress(), "01"))).toBe(
      true,
    );
  });
  it("does not duplicate checkpoint completion", () => {
    expect(
      completeCheckpoint(completeCheckpoint(emptyProgress(), "01"), "01")
        .completed,
    ).toEqual(["01"]);
  });
  it("persists completion, hints and ending in a versioned record", () => {
    const progress = {
      ...completeCheckpoint(emptyProgress(), "01"),
      hints: { "01": ["hint 1"] },
      ending: "publish",
    };
    expect(parseProgress(JSON.stringify(progress), expedition)).toEqual(
      progress,
    );
  });
  it("reset produces empty progress and expedition keys are isolated", () => {
    expect(parseProgress(null, expedition)).toEqual(emptyProgress());
    expect(storageKey("BD-101")).not.toBe(storageKey("BD-102"));
  });
  it("ignores corrupt and obsolete storage", () => {
    for (const raw of ["{", JSON.stringify({ version: 2 }), "null"])
      expect(parseProgress(raw, expedition)).toEqual(emptyProgress());
  });
  it("filters unknown checkpoints and premature endings", () => {
    const value = parseProgress(
      JSON.stringify({
        version: 1,
        completed: ["99"],
        ending: "publish",
        hints: { "01": [1, "safe"], "99": ["x"] },
      }),
      expedition,
    );
    expect(value.completed).toEqual([]);
    expect(value.ending).toBeNull();
    expect(value.hints).toEqual({ "01": ["safe"] });
  });
  it("keeps solution and hints out of public configuration", () => {
    expect(JSON.stringify(expeditions)).not.toContain("CAMPO-42");
    expect(expedition).not.toHaveProperty("answer");
  });
  it("declares the server-action boundary", async () => {
    const source = await readFile(
      resolve("src/features/beyond-discovery/legacy/actions.ts"),
      "utf8",
    );
    expect(source.startsWith('"use server"')).toBe(true);
    expect(source).toContain("P0 FIXTURE");
  });
  it("provides accessible control semantics and confirmations", async () => {
    const source = await readFile(
      resolve("src/features/beyond-discovery/legacy/Experience.tsx"),
      "utf8",
    );
    expect(source).toContain('htmlFor="bd-answer"');
    expect(source).toContain('id="bd-answer"');
    expect(source).toContain('role="status"');
    expect(source).toContain('aria-label="Confirmar reset"');
    expect(source).toContain('aria-label="Confirmação da última pista"');
  });
});

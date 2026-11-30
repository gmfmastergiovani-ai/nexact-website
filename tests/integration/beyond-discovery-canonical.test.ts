vi.mock("server-only", () => ({}));
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFile } from "node:fs/promises";
import { expeditions } from "@/features/beyond-discovery/registry";
import {
  emptyProgress,
  completeCheckpoint,
  acknowledge,
  permits,
  parseProgress,
  storageKey,
  stageState,
  startStage,
  revealEntry,
  checkpointState,
} from "@/features/beyond-discovery/progress";
import { validateCheckpoint, revealHint } from "../fixtures/bd-web-02-actions";
import {
  readProgress,
  writeProgress,
  resetProgress,
} from "@/features/beyond-discovery/storage";
import { Experience } from "@/features/beyond-discovery/Experience";
import { FieldArchive } from "@/features/beyond-discovery/FieldArchive";
import Landing from "@/app/beyonddiscovery/page";
import Archive from "@/app/beyonddiscovery/archive/page";
const e = expeditions[0],
  initial = () => emptyProgress(e.id);
const cp1 = () => completeCheckpoint(e, initial(), "01");
const external = () => acknowledge(e, cp1(), "envelope-ii-read");
const cp2 = () => completeCheckpoint(e, external(), "02");
const cp3 = () => completeCheckpoint(e, cp2(), "03");
describe("BD-WEB-02 canonical reconciliation", () => {
  it("contains D01-D40 and exactly three physical envelopes", () => {
    expect(e.documents).toEqual({ first: 1, last: 40 });
    expect(e.envelopes.map((x) => [x.id, x.first, x.last])).toEqual([
      ["I", 1, 14],
      ["II", 15, 21],
      ["III", 22, 40],
    ]);
    expect(e.checkpoints.map((x) => x.id)).toEqual(["01", "02", "03"]);
    expect(JSON.stringify(e)).not.toMatch(
      /D41|Envelope IV|CAMPO-42|H-3|converg[eê]ncia|1[.,]40/,
    );
  });
  it("renders canonical landing and archive without demo copy", () => {
    for (const C of [Landing, Archive]) {
      const html = renderToStaticMarkup(createElement(C));
      expect(html).toContain("A Tumba que Não Existia");
      expect(html).not.toMatch(/Demonstração|demonstração|CAMPO-42/);
    }
  });
  it("starts with one available stage and later checkpoints locked", () => {
    expect(e.stages.map((s) => stageState(s, initial()))).toEqual([
      "AVAILABLE",
      "LOCKED",
      "LOCKED",
      "LOCKED",
      "LOCKED",
    ]);
    expect(checkpointState(e, initial(), "02")).toBe("LOCKED");
  });
  it("tracks IN_PROGRESS without completing", () => {
    const p = startStage(e, initial(), "initial");
    expect(stageState(e.stages[0], p)).toBe("IN_PROGRESS");
    expect(p.completed).toEqual([]);
  });
  it.each([
    "1,4",
    "1.4",
    "1,40",
    "1.40",
    "1,35",
    "1.45",
    "1,35000000",
    "1.45000000",
    "1,40 m",
    " 1.40 metros ",
  ])("CP01 accepts %s", async (v) => {
    expect((await validateCheckpoint(e.id, "01", v)).state).toBe("correct");
  });
  it.each([
    "1.3499",
    "1.4501",
    "0",
    "-1.4",
    "140",
    "1,4,0",
    "1e0",
    "0x1",
    "Infinity",
    "NaN",
    "CAMPO-42",
    "1.40cm",
    "1.40 lixo",
    "",
  ])("CP01 rejects %s", async (v) => {
    expect((await validateCheckpoint(e.id, "01", v)).state).not.toBe("correct");
  });
  it.each(["H-3", "H3", "h-3", "h3", " H - 3 "])(
    "CP02 accepts %s",
    async (v) => {
      expect(
        (await validateCheckpoint(e.id, "02", v, JSON.stringify(external())))
          .state,
      ).toBe("correct");
    },
  );
  it.each(["H-4", "3", "H33", "HH3"])("CP02 rejects %s", async (v) => {
    expect(
      (await validateCheckpoint(e.id, "02", v, JSON.stringify(external())))
        .state,
    ).toBe("incorrect");
  });
  it("server refuses later checkpoints and hints before prerequisites", async () => {
    expect((await validateCheckpoint(e.id, "02", "H3")).state).toBe("locked");
    expect(
      (
        await validateCheckpoint(
          e.id,
          "03",
          "convergência",
          JSON.stringify(cp1()),
        )
      ).state,
    ).toBe("locked");
    expect(await revealHint(e.id, "02", 1)).toBeNull();
  });
  it.each([
    "CONVERGÊNCIA",
    "convergencia",
    "convergência das referências independentes",
    "As referências independentes convergem para o mesmo ponto.",
    "referências independentes apontam para um mesmo ponto",
    "referências independentes convergem para a mesma relação",
  ])("CP03 accepts %s", async (v) => {
    expect(
      (await validateCheckpoint(e.id, "03", v, JSON.stringify(cp2()))).state,
    ).toBe("correct");
  });
  it.each([
    "direção",
    "mapa",
    "caminho",
    "seta",
    "ponto",
    "mesmo ponto",
    "não é convergência",
    "convergência ou divergência",
    "convergência não",
    "as referências não convergem para o mesmo ponto",
  ])("CP03 rejects %s", async (v) => {
    expect(
      (await validateCheckpoint(e.id, "03", v, JSON.stringify(cp2()))).state,
    ).toBe("incorrect");
  });
  it("rejects invalid identifiers, oversized input and prototype keys", async () => {
    for (const id of ["constructor", "__proto__", "99"]) {
      expect((await validateCheckpoint(e.id, id, "x")).state).toBe("invalid");
      expect(await revealHint(e.id, id, 1)).toBeNull();
    }
    expect((await validateCheckpoint("unknown", "01", "1.4")).state).toBe(
      "invalid",
    );
    expect((await validateCheckpoint(e.id, "01", "x".repeat(201))).state).toBe(
      "invalid",
    );
  });
  it("CP01 reveals II; physical acknowledgement opens III and CP02", () => {
    expect(permits(e.archiveEntries[1].unlockRule, cp1())).toBe(true);
    expect(permits(e.archiveEntries[2].unlockRule, cp1())).toBe(false);
    expect(permits(e.checkpoints[1].unlockRule, external())).toBe(true);
  });
  it("CP02 reveals D27; CP03 reveals D39 but not D40", () => {
    expect(permits(e.archiveEntries[3].unlockRule, cp2())).toBe(true);
    expect(permits(e.archiveEntries[4].unlockRule, cp2())).toBe(false);
    expect(permits(e.archiveEntries[4].unlockRule, cp3())).toBe(true);
    expect(permits(e.archiveEntries[5].unlockRule, cp3())).toBe(false);
  });
  it("D40 follows acknowledged D39 and completion follows D40", () => {
    const p = acknowledge(e, cp3(), "d39-read");
    expect(permits(e.archiveEntries[5].unlockRule, p)).toBe(true);
    expect(permits(e.completion, p)).toBe(false);
    expect(permits(e.completion, acknowledge(e, p, "d40-read"))).toBe(true);
  });
  it("cannot jump milestones or complete locked checkpoints", () => {
    expect(acknowledge(e, initial(), "d40-read")).toEqual(initial());
    expect(completeCheckpoint(e, initial(), "03")).toEqual(initial());
    expect(startStage(e, initial(), "external")).toEqual(initial());
    expect(revealEntry(e, initial(), "final-record")).toEqual(initial());
  });
  it("tracks REVEALED without authorizing future stages", () => {
    const p = revealEntry(e, initial(), "initial-guide");
    expect(p.revealed).toEqual(["initial-guide"]);
    expect(p.completed).toEqual([]);
  });
  it("discards unknown/premature state and duplicates", () => {
    expect(
      parseProgress(
        JSON.stringify({
          ...initial(),
          completed: ["03", "99"],
          milestones: ["d40-read"],
          revealed: ["final-record"],
          hints: { "03": ["secret"] },
        }),
        e,
      ),
    ).toEqual(initial());
    expect(
      parseProgress(JSON.stringify({ ...cp1(), completed: ["01", "01"] }), e)
        .completed,
    ).toEqual(["01"]);
  });
  it("ignores legacy, corrupt and cross-expedition storage", () => {
    for (const raw of [
      "{",
      "null",
      JSON.stringify({ version: 1, completed: ["01"] }),
      JSON.stringify({ ...cp3(), expeditionId: "OTHER" }),
    ])
      expect(parseProgress(raw, e)).toEqual(initial());
    expect(storageKey(e.id)).not.toBe("beyond-discovery:p0:v1:BD-101");
  });
  it("roundtrips through storage and resets only one expedition", () => {
    const map = new Map<string, string>();
    const store = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
      removeItem: (k: string) => {
        map.delete(k);
      },
    };
    const other = { ...e, id: "TEST-EXPEDITION" },
      p = { ...cp2(), hints: { "02": ["hint"] }, revealed: ["initial-guide"] };
    writeProgress(store, e, p);
    writeProgress(store, other, emptyProgress(other.id));
    map.set("beyond-discovery:p0:v1:BD-101", "legacy");
    expect(readProgress(store, e)).toEqual(p);
    expect(() => writeProgress(store, other, p)).toThrow();
    resetProgress(store, e);
    expect(readProgress(store, e)).toEqual(initial());
    expect(map.has(storageKey(other.id))).toBe(true);
    expect(map.get("beyond-discovery:p0:v1:BD-101")).toBe("legacy");
  });
  it("supplies three progressive hints without literal answers", async () => {
    for (const [id, start] of [
      ["01", initial()],
      ["02", external()],
      ["03", cp2()],
    ] as const) {
      let p = start;
      expect(await revealHint(e.id, id, 3, JSON.stringify(p))).toBeNull();
      for (let n = 1; n <= 3; n++) {
        const h = await revealHint(e.id, id, n, JSON.stringify(p));
        expect(h).toBeTruthy();
        expect(h).not.toMatch(/1[.,]40|H-3|converg[eê]ncia/i);
        p = { ...p, hints: { ...p.hints, [id]: [...(p.hints[id] ?? []), h!] } };
      }
    }
  });
  it("masks locked presentation and spoilers in initial HTML", () => {
    for (const id of [undefined, "01", "02", "03"]) {
      const html = renderToStaticMarkup(
        createElement(Experience, { expedition: e, checkpointId: id }),
      );
      expect(html).not.toMatch(
        /H-3|converg[eê]ncia|1[.,]40|CAMPO-42|D39|D40|D27/,
      );
      if (id === "02" || id === "03") {
        expect(html).not.toContain('id="bd-answer"');
        expect(html).not.toContain("D22 R2");
      }
    }
    const html = renderToStaticMarkup(
      createElement(FieldArchive, { expedition: e, progress: initial() }),
    );
    expect(html).toContain("Registro reservado");
    expect(html).not.toContain("D39");
  });
  it("keeps canonical imports separate from legacy and actions server-side", async () => {
    for (const p of [
      "actions.ts",
      "Experience.tsx",
      "registry.ts",
      "progress.ts",
    ]) {
      const s = await readFile("src/features/beyond-discovery/" + p, "utf8");
      expect(s).not.toContain("./legacy");
      if (p === "actions.ts") expect(s.startsWith('"use server"')).toBe(true);
    }
  });
});

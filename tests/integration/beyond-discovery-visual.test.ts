import { readFile } from "node:fs/promises";
import { createElement, type FunctionComponent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Landing from "@/features/beyond-discovery/legacy/Landing";
import Archive from "@/features/beyond-discovery/legacy/Archive";
import { Experience } from "@/features/beyond-discovery/legacy/Experience";
import { FieldArchive } from "@/features/beyond-discovery/legacy/FieldArchive";
import {
  ExpeditionProgress,
  stageState,
} from "@/features/beyond-discovery/legacy/ExpeditionProgress";
import { expeditions } from "@/features/beyond-discovery/legacy/registry";
import {
  completeCheckpoint,
  emptyProgress,
  parseProgress,
} from "@/features/beyond-discovery/legacy/progress";
const expedition = expeditions[0];
const render = <P extends object>(component: FunctionComponent<P>, props: P) =>
  renderToStaticMarkup(createElement(component, props));
describe("BD-WEB-01 visual experience", () => {
  it("explains the physical and digital relationship on the landing", () => {
    const html = render(Landing, {});
    for (const text of [
      "Mais que um jogo.",
      "Uma expedição.",
      "Explorar",
      "Descobrir",
      "Interpretar",
      "Decidir",
      "Revelar",
      "volte ao que está sobre a mesa",
    ])
      expect(html).toContain(text);
    expect(html).toContain("expedition-table.png");
  });
  it("catalogues only BD-101 with the requested capacity and status", () => {
    const html = render(Archive, {});
    for (const text of [
      "BD-101",
      "1–5 explorers",
      "120–180 minutos",
      "P0 / DEVELOPMENT",
      "Access Expedition",
    ])
      expect(html).toContain(text);
    expect(expeditions).toHaveLength(1);
  });
  it("starts with Initial available and all later stages locked", () => {
    expect(
      expedition.stages.map((stage) => stageState(stage, emptyProgress())),
    ).toEqual(["AVAILABLE", "LOCKED", "LOCKED", "LOCKED", "LOCKED"]);
  });
  it("completes Initial and makes Envelope II available after the fixture", () => {
    const progress = completeCheckpoint(emptyProgress(), "01");
    expect(
      expedition.stages.map((stage) => stageState(stage, progress)),
    ).toEqual(["COMPLETE", "AVAILABLE", "LOCKED", "LOCKED", "LOCKED"]);
  });
  it("restores visual stages from validated persisted progress", () => {
    const progress = parseProgress(
      JSON.stringify(completeCheckpoint(emptyProgress(), "01")),
      expedition,
    );
    const html = render(ExpeditionProgress, { expedition, progress });
    expect(html).toContain('aria-label="Archive Initial — COMPLETE"');
    expect(html).toContain('aria-label="Envelope III — LOCKED"');
  });
  it("reset returns later stages to locked", () => {
    expect(
      stageState(expedition.stages[1], parseProgress(null, expedition)),
    ).toBe("LOCKED");
  });
  it("discards unknown checkpoint IDs instead of advancing future envelopes", () => {
    const progress = parseProgress(
      JSON.stringify({ ...emptyProgress(), completed: ["02", "03", "04"] }),
      expedition,
    );
    expect(
      expedition.stages
        .slice(1)
        .every((stage) => stageState(stage, progress) === "LOCKED"),
    ).toBe(true);
  });
  it("hides locked record and media titles, content, and source in presentation", () => {
    const html = render(FieldArchive, {
      expedition: {
        ...expedition,
        unlockables: [
          {
            ...expedition.unlockables[0],
            title: "Hidden title",
            content: "Hidden content",
          },
        ],
        media: [
          {
            ...expedition.media[0],
            title: "Hidden audio",
            source: "/hidden.wav",
          },
        ],
      },
      progress: emptyProgress(),
    });
    for (const text of [
      "Hidden title",
      "Hidden content",
      "Hidden audio",
      "/hidden.wav",
      "<audio",
    ])
      expect(html).not.toContain(text);
    expect(html).toContain("Registro reservado");
    expect(html).toContain("LOCKED");
  });
  it("offers local audio controls and a text description only after unlock", () => {
    const html = render(FieldArchive, {
      expedition,
      progress: completeCheckpoint(emptyProgress(), "01"),
    });
    expect(html).toContain("<audio");
    expect(html).toContain("controls");
    expect(html).toContain('preload="none"');
    expect(html).toContain("test-record-01.wav");
    expect(html).toContain("Descrição do áudio");
    expect(html).toContain("Não contém fala nem conteúdo canônico");
  });
  it("ships a valid three second mono PCM fixture", async () => {
    const wav = await readFile("public/beyond-discovery/test-record-01.wav");
    expect(wav.toString("ascii", 0, 4)).toBe("RIFF");
    expect(wav.toString("ascii", 8, 12)).toBe("WAVE");
    expect(wav.readUInt16LE(22)).toBe(1);
    expect(wav.readUInt32LE(40) / wav.readUInt32LE(28)).toBe(3);
  });
  it("renders shell areas and routes hints directly to the fixture checkpoint", () => {
    const html = render(Experience, { expedition });
    for (const id of [
      "bd-checkpoints",
      "bd-field",
      "bd-media",
      "bd-progress",
      "bd-reset",
    ])
      expect(html).toContain('id="' + id + '"');
    expect(html).toContain('aria-label="Áreas da expedição"');
    expect(html).toContain("/checkpoint/01#bd-hints");
    expect(html).toContain("Pronto para explorar");
  });
  it("does not reveal hints or a fixture answer on direct entry", () => {
    const html = render(Experience, { expedition, checkpointId: "01" });
    expect(html).toContain('id="bd-answer"');
    expect(html).toContain('id="bd-hints"');
    expect(html).toContain("Field guidance 0");
    expect(html).not.toContain("CAMPO-42");
  });
  it("provides a direct archive return on shell and QR entry", async () => {
    for (const path of [
      "src/features/beyond-discovery/routes/ExpeditionPage.tsx",
      "src/features/beyond-discovery/routes/CheckpointPage.tsx",
    ]) {
      const source = await readFile(path, "utf8");
      expect(source).toContain('href={bdHref("archive")}');
    }
  });
});

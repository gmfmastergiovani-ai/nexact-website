import { describe, it, expect, vi } from "vitest";
vi.mock("server-only", () => ({}));
import {
  fieldRecords,
  projectFieldArchive,
} from "@/features/beyond-discovery/archive-catalog.server";
import {
  ProgressAuthority,
  MemoryProgressRepository,
} from "@/features/beyond-discovery/authority.server";
import {
  correct,
  hint,
} from "@/features/beyond-discovery/answer-policy.server";
import { expeditions } from "@/features/beyond-discovery/registry";
import type {
  Command,
  AuthoritativeSnapshot,
} from "@/features/beyond-discovery/authority-model";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ArchiveRoom } from "@/features/beyond-discovery/ArchiveRoom";
import { ArchiveViewer } from "@/features/beyond-discovery/ArchiveViewer";
import type { AvailableRecord } from "@/features/beyond-discovery/archive-model";
import { readFile } from "node:fs/promises";
const e = expeditions[0];
function session() {
  const engine = new ProgressAuthority(
    new MemoryProgressRepository(),
    "archive-test-secret-is-longer-than-32-characters",
    { correct, hint },
  );
  let s = engine.recover("archive-session", e).snapshot!;
  const execute = (command: Command) => {
    const r = engine.execute("archive-session", e, {
      epoch: s.epoch,
      revision: s.revision,
      key: crypto.randomUUID(),
      command,
    });
    expect(r.status).toBe("ok");
    s = r.snapshot!;
    return s;
  };
  return { initial: s, execute };
}
const commands: Command[] = [
  { type: "checkpoint", id: "01", answer: "1,40" },
  { type: "milestone", id: "envelope-ii-read" },
  { type: "checkpoint", id: "02", answer: "H3" },
  {
    type: "checkpoint",
    id: "03",
    answer: "As referências independentes convergem para o mesmo ponto.",
  },
  { type: "milestone", id: "d39-read" },
  { type: "milestone", id: "d40-read" },
];
describe("BD-WEB-05 authorized complementary archive", () => {
  it("uses eleven explicit complementary records with physical references and editorial provenance", () => {
    expect(fieldRecords).toHaveLength(11);
    expect(new Set(fieldRecords.map((r) => r.entryId)).size).toBe(11);
    for (const r of fieldRecords) {
      expect(r.source).toBeTruthy();
      expect(r.physicalReference).toBeTruthy();
      expect(r.author).toBe("Edição Beyond Discovery");
      expect(r.content).not.toMatch(/1[.,]40|3[.,]5°/);
    }
  });
  it("projects initial records and strips ALL metadata from locked slots", () => {
    const a = projectFieldArchive(session().initial);
    expect(a.entries.filter((r) => r.state === "AVAILABLE")).toHaveLength(3);
    for (const r of a.entries.filter((r) => r.state === "LOCKED"))
      expect(Object.keys(r).sort()).toEqual(["entryId", "state"]);
    expect(JSON.stringify(a)).not.toMatch(/H-3|R-4|S1|converg[eê]ncia/i);
  });
  it.each([0, 1, 2, 3, 4, 5])(
    "obeys canonical gate %i without independent achievements",
    (index) => {
      const s = session();
      let snapshot = s.initial;
      for (const command of commands.slice(0, index + 1))
        snapshot = s.execute(command);
      const a = projectFieldArchive(snapshot);
      expect(a.entries.filter((r) => r.state === "AVAILABLE")).toHaveLength(
        [4, 6, 8, 9, 10, 11][index],
      );
      expect(a.completed).toBe(index === 5);
      if (index < 2) expect(JSON.stringify(a)).not.toContain("H-3");
      if (index < 3) expect(JSON.stringify(a)).not.toContain("Convergência");
    },
  );
  it("only relates available records, including after reset", () => {
    const s = session();
    let snapshot = s.initial;
    for (const command of commands) {
      snapshot = s.execute(command);
      const a = projectFieldArchive(snapshot);
      const available = a.entries.filter((r) => r.state === "AVAILABLE");
      for (const record of available)
        for (const related of record.relatedEntries)
          expect(
            available.some(
              (r) => r.entryId === related.entryId && r.title === related.title,
            ),
          ).toBe(true);
    }
    snapshot = s.execute({ type: "reset", confirmed: true });
    expect(
      projectFieldArchive(snapshot).entries.filter(
        (r) => r.state === "AVAILABLE",
      ),
    ).toHaveLength(3);
    expect(projectFieldArchive(snapshot).completed).toBe(false);
  });
  it("masks future timeline labels and exposes the final timeline only after completion", () => {
    const s = session();
    const a = projectFieldArchive(s.initial);
    expect(a.timeline.filter((t) => t.available)).toHaveLength(1);
    expect(
      a.timeline
        .filter((t) => !t.available)
        .every((t) => t.title === "Registro reservado"),
    ).toBe(true);
    let snapshot: AuthoritativeSnapshot = s.initial;
    for (const command of commands) snapshot = s.execute(command);
    expect(
      projectFieldArchive(snapshot).timeline.every((t) => t.available),
    ).toBe(true);
  });
  it("isolates another expedition rather than projecting BD-101 records", () => {
    const s = session().initial;
    expect(
      projectFieldArchive({
        ...s,
        progress: { ...s.progress, expeditionId: "OTHER" },
      }).entries,
    ).toEqual([]);
  });
  it("sends no private metadata or assets in initial SSR", () => {
    const html = renderToStaticMarkup(
      createElement(ArchiveRoom, { expeditionId: e.id }),
    );
    expect(html).not.toMatch(/H-3|R-4|Convergência|fa-02|<img|<audio|<video/);
    expect(html).toContain("bd-field");
    expect(html).toContain("bd-media");
  });
  it("prepares accessible image and native audio/video contracts without empty players", () => {
    const record = projectFieldArchive(session().initial).entries.find(
      (r) => r.entryId === "fa-02",
    ) as AvailableRecord;
    const html = renderToStaticMarkup(
      createElement(ArchiveViewer, {
        record,
        onClose: () => {},
        onRelated: () => {},
      }),
    );
    expect(html).toContain("dialog");
    expect(html).toContain("Controles da imagem");
    expect(html).toContain('loading="lazy"');
    expect(html).toContain("Não é fotografia histórica");
    expect(html).not.toMatch(/<audio|<video|<canvas/);
  });
  it("keeps media server authorized, uncached, explicitly allowlisted and path independent", async () => {
    const route = await readFile(
      "src/features/beyond-discovery/protected-media.server.ts",
      "utf8",
    );
    expect(route).toContain("loadFieldArchive(expedition)");
    expect(route).toContain("private, no-store");
    expect(route).toContain('record !== "fa-02"');
  });
});

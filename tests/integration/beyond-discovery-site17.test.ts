import { describe, it, expect, vi } from "vitest";
vi.mock("server-only", () => ({}));
import {
  ProgressAuthority,
  MemoryProgressRepository,
} from "@/features/beyond-discovery/authority.server";
import {
  correct,
  hint,
} from "@/features/beyond-discovery/answer-policy.server";
import { expeditions } from "@/features/beyond-discovery/registry";
import { projectSite17 } from "@/features/beyond-discovery/site17/scene.server";
import { projectFieldArchive } from "@/features/beyond-discovery/archive-catalog.server";
import {
  qualityProfile,
  clampTarget,
  keyInteraction,
  PERFORMANCE_BUDGET,
} from "@/features/beyond-discovery/site17/model";
import type { Command } from "@/features/beyond-discovery/authority-model";
import { readFileSync } from "node:fs";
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
function session() {
  const a = new ProgressAuthority(
    new MemoryProgressRepository(),
    "site17-test-secret-over-thirty-two-characters",
    { correct, hint },
  );
  let s = a.recover("s17", expeditions[0]).snapshot!;
  return {
    snapshot: () => s,
    go: (c: Command) => {
      const r = a.execute("s17", expeditions[0], {
        epoch: s.epoch,
        revision: s.revision,
        key: crypto.randomUUID(),
        command: c,
      });
      expect(r.status).toBe("ok");
      s = r.snapshot!;
      return s;
    },
  };
}
describe("BD09 optional canonical scene", () => {
  it("omits all scene data before CP01", () => {
    const s = session();
    expect(projectSite17(s.snapshot())).toBeNull();
    const r = projectFieldArchive(s.snapshot()).entries.find(
      (e) => e.entryId === "fa-04",
    );
    expect(r).toEqual({ entryId: "fa-04", state: "LOCKED" });
  });
  it.each([0, 1, 2, 3, 4, 5])(
    "completes canonical operation %i without opening 3D",
    (n) => {
      const s = session();
      commands.slice(0, n + 1).forEach(s.go);
      expect(s.snapshot().completed).toBe(n === 5);
      expect(
        s.snapshot().receipts.every((r) => !JSON.stringify(r).includes("3D_")),
      ).toBe(true);
    },
  );
  it("projecting and selecting every allowed hotspot grants nothing", () => {
    const s = session();
    s.go(commands[0]);
    const before = JSON.stringify(s.snapshot());
    const config = projectSite17(s.snapshot())!;
    for (const h of config.hotspots) expect(h.id).toBeTruthy();
    expect(JSON.stringify(s.snapshot())).toBe(before);
    expect(s.snapshot().progress.completed).toEqual(["01"]);
  });
  it("uses existing EXPERIENCE_3D contract without new milestones", () => {
    const s = session();
    s.go(commands[0]);
    const a = projectFieldArchive(s.snapshot()).entries.find(
      (r) => r.entryId === "fa-04",
    );
    expect(a?.state === "AVAILABLE" && a.media).toMatchObject({
      mediaType: "EXPERIENCE_3D",
      sceneId: "site17-main",
      desktopEnabled: true,
      mobileEnabled: true,
      vrEnabled: false,
      hotspots: [],
    });
  });
  it("omits locked hotspots server-side and expands only at existing milestone", () => {
    const s = session();
    s.go(commands[0]);
    const a = projectSite17(s.snapshot())!;
    expect(a.state).toBe("AVAILABLE");
    expect(a.hotspots).toHaveLength(5);
    expect(JSON.stringify(a)).not.toContain("h06");
    s.go(commands[1]);
    const b = projectSite17(s.snapshot())!;
    expect(b.state).toBe("EXPANDED");
    expect(b.hotspots).toHaveLength(6);
    expect(b.volumes).toEqual(a.volumes);
  });
  it("archives after D40 and masks on reset", () => {
    const s = session();
    commands.forEach(s.go);
    expect(projectSite17(s.snapshot())?.state).toBe("ARCHIVED");
    s.go({ type: "reset", confirmed: true });
    expect(projectSite17(s.snapshot())).toBeNull();
  });
  it.each([0, 1, 2, 3, 4, 5])(
    "does not publish puzzle solutions at stage %i",
    (n) => {
      const s = session();
      commands.slice(0, n + 1).forEach(s.go);
      const config = projectSite17(s.snapshot())!;
      const text = JSON.stringify(config);
      expect(text).not.toMatch(
        /1[.,]40|H-3|CONVERGÊNCIA|cavidade|sala secreta|câmara secreta|D22|D26/i,
      );
      expect(text).not.toContain("locked");
    },
  );
  it("has source classification for every volume and valid dimensions", () => {
    const s = session();
    s.go(commands[0]);
    for (const v of projectSite17(s.snapshot())!.volumes) {
      expect([
        "DOCUMENTED",
        "SUPPORTED_INFERENCE",
        "NEUTRAL_RECONSTRUCTION",
      ]).toContain(v.classification);
      expect(["D05", "D09"]).toContain(v.source);
      expect(v.size.every((n) => Number.isFinite(n) && n > 0)).toBe(true);
      expect(v.id).toMatch(/^v\d{3}$/);
    }
  });
  it("bounds all preset camera targets and keeps camera above architecture", () => {
    const s = session();
    s.go(commands[0]);
    const c = projectSite17(s.snapshot())!;
    for (const v of c.views) {
      expect(clampTarget(v.target, c.camera.panMin, c.camera.panMax)).toEqual(
        v.target,
      );
      expect(
        Math.hypot(...v.position.map((n, i) => n - v.target[i])),
      ).toBeLessThanOrEqual(c.camera.maxDistance);
      expect(v.position[1]).toBeGreaterThan(2.6);
    }
    expect(
      c.camera.minDistance * Math.cos(c.camera.maxPolarAngle),
    ).toBeGreaterThan(2.6);
  });
  it("constrains extreme and invalid pan", () => {
    expect(clampTarget([Infinity, -10, 100], [-5, 0, -7], [3, 0, 10])).toEqual([
      0, 0, 10,
    ]);
  });
  it.each([390, 768, 1440])(
    "quality at width %i changes only render settings",
    (width) => {
      const q = qualityProfile(width, 3);
      expect(q.pixelRatio).toBeLessThanOrEqual(1.75);
      expect(q.shadows).toBe(false);
      expect(Object.keys(q).sort()).toEqual([
        "antialias",
        "name",
        "pixelRatio",
        "shadows",
      ]);
    },
  );
  it.each([
    "ArrowLeft",
    "ArrowRight",
    "ArrowUp",
    "ArrowDown",
    "+",
    "-",
    "0",
    "Home",
  ])("keyboard %s maps to independent interaction", (key) => {
    expect(keyInteraction(key)).not.toBeNull();
    expect(keyInteraction("Tab")).toBeNull();
    expect(keyInteraction("Escape")).toBeNull();
  });
  it("allows keyboard pan and no global trap", () =>
    expect(keyInteraction("ArrowLeft", true)?.type).toBe("pan"));
  it("scene payload is within previously declared budget", () => {
    const s = session();
    commands.forEach(s.go);
    expect(
      Buffer.byteLength(JSON.stringify(projectSite17(s.snapshot()))),
    ).toBeLessThan(PERFORMANCE_BUDGET.sceneBytes);
  });
  it("public runtime has no scene catalog, measurement or XR code", () => {
    const r = readFileSync(
      "src/features/beyond-discovery/site17/runtime.ts",
      "utf8",
    );
    expect(r).not.toMatch(
      /scene.server|.xr.|requestSession|ruler|measureDistance|AxesHelper|GridHelper/,
    );
    expect(r).toMatch(/canvas\.getContext\(["']webgl2["']/);
    expect(r).toContain("webglcontextlost");
    expect(r).toContain("controls.dispose()");
    expect(r).toContain("ResizeObserver");
    expect(r).toContain("controls.autoRotate = false");
    expect(r).toContain("controls.enableDamping = false");
  });
});

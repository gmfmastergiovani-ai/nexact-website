import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
vi.mock("server-only", () => ({}));
const auth = vi.hoisted(() => ({
  cookie: true,
  result: {} as Record<string, unknown>,
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => (auth.cookie ? { value: "fixture" } : undefined),
  }),
}));
vi.mock("@/features/beyond-discovery/actions", () => ({
  recoverProgress: async () => auth.result,
}));
import { GET } from "@/features/beyond-discovery/site17/protected-scene.server";
import { site17Interior } from "@/features/beyond-discovery/site17/interior.server";
import { projectSite17 } from "@/features/beyond-discovery/site17/scene.server";
import {
  boundedLook,
  INTERIOR_BUDGET,
} from "@/features/beyond-discovery/site17/interior-model";
import {
  ProgressAuthority,
  MemoryProgressRepository,
} from "@/features/beyond-discovery/authority.server";
import {
  correct,
  hint,
} from "@/features/beyond-discovery/answer-policy.server";
import { expeditions } from "@/features/beyond-discovery/registry";
import { readAppearanceAsset } from "@/features/beyond-discovery/site17/assets.server";
function snapshot(unlock = true) {
  const a = new ProgressAuthority(
    new MemoryProgressRepository(),
    "r1-fixture-secret-over-thirty-two-characters",
    { correct, hint },
  );
  const s = a.recover("r1", expeditions[0]).snapshot!;
  return unlock
    ? a.execute("r1", expeditions[0], {
        epoch: s.epoch,
        revision: s.revision,
        key: crypto.randomUUID(),
        command: { type: "checkpoint", id: "01", answer: "1,40" },
      }).snapshot!
    : s;
}
const config = () => projectSite17(snapshot())!;
const req = (q = "") =>
  new Request(
    "http://localhost/beyonddiscovery/archive/bd-101/scene/site17-main" + q,
  );
const params = {
  params: Promise.resolve({ expedition: "bd-101", scene: "site17-main" }),
};
describe("R1 architectural envelope and stations", () => {
  it("derives supplemental envelope without mutating frozen spatial data", () => {
    const c = config(),
      before = JSON.stringify(c);
    const d = site17Interior(c);
    expect(JSON.stringify(c)).toBe(before);
    expect(d.envelope.filter((e) => e.kind === "ceiling")).toHaveLength(5);
    expect(d.envelope.filter((e) => e.kind === "lintel")).toHaveLength(3);
    expect(c.volumes).toHaveLength(28);
  });
  it("covers every room footprint and places neutral ceilings above it", () => {
    const c = config(),
      d = site17Interior(c);
    for (const roof of d.envelope.filter((e) => e.kind === "ceiling")) {
      const floor = c.volumes.find((v) => v.id === roof.room)!;
      expect(roof.size[0]).toBeGreaterThanOrEqual(floor.size[0]);
      expect(roof.size[2]).toBeGreaterThanOrEqual(floor.size[2]);
      expect(roof.position[1] - roof.size[1] / 2).toBeGreaterThan(2.5);
      expect(roof.classification).toBe("NEUTRAL_RECONSTRUCTION");
    }
  });
  it("does not invent a connection to the enclosed lateral chamber", () => {
    const c = config(),
      d = site17Interior(c),
      lateral = c.volumes.find(
        (v) => v.material === "floor" && v.position[0] < -4,
      )!;
    expect(
      d.envelope.filter((e) => e.room === lateral.id).map((e) => e.kind),
    ).toEqual(["ceiling"]);
    expect(d.stations.some((s) => s.position[0] < -4)).toBe(false);
  });
  it.each(["entrance", "antechamber", "burial"])(
    "keeps %s observer clear of frozen walls and sarcophagus",
    (id) => {
      const c = config(),
        s = site17Interior(c).stations.find((s) => s.id === id)!;
      const floor = c.volumes.find(
        (v) =>
          v.material === "floor" &&
          Math.abs(s.position[0] - v.position[0]) < v.size[0] / 2 - 0.06 &&
          Math.abs(s.position[2] - v.position[2]) < v.size[2] / 2 - 0.06,
      );
      expect(floor).toBeTruthy();
      for (const v of c.volumes.filter((v) => v.material !== "floor"))
        expect(
          s.position.every(
            (n, i) => Math.abs(n - v.position[i]) < v.size[i] / 2 + 0.06,
          ),
        ).toBe(false);
    },
  );
  it.each(["entrance", "antechamber", "burial"])(
    "clamps extreme and invalid look at %s without camera translation",
    (id) => {
      const s = site17Interior(config()).stations.find((s) => s.id === id)!;
      const p = [...s.position];
      expect(boundedLook(s, 999, -999)).toEqual({
        yaw: s.yawLimit,
        pitch: s.pitchMin,
      });
      expect(boundedLook(s, NaN, Infinity)).toEqual({ yaw: 0, pitch: 0 });
      expect(s.position).toEqual(p);
    },
  );
  it("uses a comfortable fixed FOV and conservative height disclosure", () => {
    const i = site17Interior(config());
    expect(i.fov).toBeGreaterThanOrEqual(50);
    expect(i.fov).toBeLessThanOrEqual(65);
    expect(i.disclosure).toContain("interpretativa");
    expect(i.disclosure).toContain("cobertura neutra");
  });
  it("leaves west and lateral walls neutral and unique signs unrepeated", () => {
    const i = site17Interior(config());
    expect(new Set(i.surfaces.map((s) => s.asset)).size).toBe(
      i.surfaces.length,
    );
    expect(
      i.surfaces
        .filter((s) => s.position[2] > 6.6)
        .every((s) => s.position[0] > -1),
    ).toBe(true);
    expect(i.surfaces.some((s) => s.position[0] < -2.11)).toBe(false);
  });
  it("keeps archive bounds, views, hotspots and sceneId equal to baseline", () => {
    const c = config(),
      b = JSON.parse(
        readFileSync("docs/bd-web-09r/evidence/before/scene.json", "utf8"),
      );
    for (const k of [
      "volumes",
      "views",
      "camera",
      "hotspots",
      "sceneId",
    ] as const)
      expect(c[k]).toEqual(b[k]);
  });
  it("produces the same envelope at different revisions without granting progress", () => {
    const s = snapshot(),
      before = JSON.stringify(s),
      c = projectSite17(s)!;
    expect(site17Interior({ ...c, revision: c.revision + 100 })).toEqual(
      site17Interior(c),
    );
    expect(JSON.stringify(s)).toBe(before);
  });
});
describe("R1 protected maps and projection", () => {
  beforeEach(() => {
    auth.cookie = true;
    auth.result = { status: "ok", snapshot: snapshot() };
  });
  it.each(["q00", "q08", "n01", "r07"])(
    "authorizes %s through the existing scene authority",
    async (id) => {
      const r = await GET(req("?asset=" + id + "&quality=LOW"), params);
      expect(r.status).toBe(200);
      expect(r.headers.get("cache-control")).toContain("private, no-store");
      expect(r.headers.get("vary")).toBe("Cookie");
    },
  );
  it.each(["no account", "no license", "revoked", "before CP01"])(
    "denies new assets: %s",
    async (reason) => {
      if (reason === "no account") auth.cookie = false;
      else
        auth.result =
          reason === "before CP01"
            ? { status: "ok", snapshot: snapshot(false) }
            : { status: "unavailable" };
      expect((await GET(req("?asset=n08&quality=HIGH"), params)).status).toBe(
        404,
      );
    },
  );
  it.each(["q09", "n../01", "q00.png", "r99"])(
    "rejects unknown or traversal asset %s",
    async (id) => expect(await readAppearanceAsset(id, "LOW")).toBeNull(),
  );
  it("never exposes private photo-match poses or source regions in player projection", async () => {
    const json = await (
      await GET(req("?photo-match=D09&development=1"), params)
    ).json();
    expect(json.interior.stations).toHaveLength(3);
    expect(JSON.stringify(json)).not.toMatch(
      /sourceRegion|quad|PHOTO.MATCH|H-3|convergência|D22|D26|1[.,]40/i,
    );
  });
  it("records all derivative maps with hashes, classification and private storage", () => {
    const m = JSON.parse(
      readFileSync("docs/bd-web-09r-r1/evidence/asset-manifest.json", "utf8"),
    );
    expect(m).toHaveLength(9);
    for (const a of m) {
      expect(a.sourceHash).toMatch(/^[a-f0-9]{64}$/);
      expect(a.protected).toBe(true);
      expect(a.derivedFromPhoto).toBe(true);
      expect(a.outputs).toHaveLength(9);
      for (const o of a.outputs) {
        expect(
          createHash("sha256")
            .update(
              readFileSync(
                "src/features/beyond-discovery/site17/assets/" + o.file,
              ),
            )
            .digest("hex"),
        ).toBe(o.sha256);
        expect(existsSync("public/" + o.file)).toBe(false);
      }
    }
  });
  it.each(["LOW", "STANDARD", "HIGH"] as const)(
    "documents a bounded %s interior budget",
    (q) => {
      expect(INTERIOR_BUDGET[q].triangles).toBeLessThanOrEqual(150000);
      expect(INTERIOR_BUDGET[q].downloadBytes).toBeLessThanOrEqual(12582912);
    },
  );
});

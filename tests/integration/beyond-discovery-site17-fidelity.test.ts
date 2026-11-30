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
    get: () => (auth.cookie ? { value: "test-cookie" } : undefined),
  }),
}));
vi.mock("@/features/beyond-discovery/actions", () => ({
  recoverProgress: async () => auth.result,
}));
import { GET } from "@/features/beyond-discovery/site17/protected-scene.server";
import {
  FIDELITY,
  initialFidelity,
  isFidelity,
  MATERIAL_STYLE,
} from "@/features/beyond-discovery/site17/fidelity";
import { site17Appearance } from "@/features/beyond-discovery/site17/appearance.server";
import { readAppearanceAsset } from "@/features/beyond-discovery/site17/assets.server";
import { projectSite17 } from "@/features/beyond-discovery/site17/scene.server";
import {
  ProgressAuthority,
  MemoryProgressRepository,
} from "@/features/beyond-discovery/authority.server";
import {
  correct,
  hint,
} from "@/features/beyond-discovery/answer-policy.server";
import { expeditions } from "@/features/beyond-discovery/registry";
const fixture = JSON.parse(
  readFileSync("docs/bd-web-09r/evidence/before/scene.json", "utf8"),
);
function snapshot(unlock = true) {
  const a = new ProgressAuthority(
    new MemoryProgressRepository(),
    "bd09r-fixture-secret-over-thirty-two-characters",
    { correct, hint },
  );
  const s = a.recover("fidelity", expeditions[0]).snapshot!;
  return unlock
    ? a.execute("fidelity", expeditions[0], {
        epoch: s.epoch,
        revision: s.revision,
        key: crypto.randomUUID(),
        command: { type: "checkpoint", id: "01", answer: "1,40" },
      }).snapshot!
    : s;
}
const params = {
  params: Promise.resolve({ expedition: "bd-101", scene: "site17-main" }),
};
const request = (query = "") =>
  new Request(
    "http://localhost/beyonddiscovery/archive/bd-101/scene/site17-main" + query,
  );
describe("BD09R protected appearance", () => {
  beforeEach(() => {
    auth.cookie = true;
    auth.result = { status: "ok", snapshot: snapshot() };
  });
  it.each(["LOW", "STANDARD", "HIGH"])(
    "serves authorized %s assets privately",
    async (quality) => {
      const r = await GET(request("?asset=p01&quality=" + quality), params);
      expect(r.status).toBe(200);
      expect(r.headers.get("cache-control")).toContain("private, no-store");
      expect(r.headers.get("vary")).toBe("Cookie");
      expect(r.headers.get("content-type")).toBe("image/webp");
      expect((await r.arrayBuffer()).byteLength).toBeGreaterThan(1000);
    },
  );
  it.each(["?asset=p01", "?asset=p07&quality=HIGH", ""])(
    "denies without a cookie %s",
    async (q) => {
      auth.cookie = false;
      expect((await GET(request(q), params)).status).toBe(404);
    },
  );
  it.each(["license revoked", "logged out", "unlicensed"])(
    "denies when authority is unavailable: %s",
    async () => {
      auth.result = { status: "unavailable" };
      expect((await GET(request("?asset=p01"), params)).status).toBe(404);
    },
  );
  it("denies assets before CP01", async () => {
    auth.result = { status: "ok", snapshot: snapshot(false) };
    expect((await GET(request("?asset=p01"), params)).status).toBe(404);
  });
  it.each(["../p01", "p01.png", "unknown"])(
    "rejects non-allowlisted asset %s",
    async (id) => {
      expect(await readAppearanceAsset(id, "LOW")).toBeNull();
    },
  );
  it("rejects invalid quality", async () => {
    expect(
      (await GET(request("?asset=p01&quality=ULTRA"), params)).status,
    ).toBe(404);
  });
  it("rejects other scene/expedition", async () => {
    expect(
      (
        await GET(request(), {
          params: Promise.resolve({
            expedition: "bd-102",
            scene: "site17-main",
          }),
        })
      ).status,
    ).toBe(404);
  });
  it("does not expose photo-match views via query or development flag", async () => {
    const r = await GET(request("?photo-match=D09&development=1"), params);
    const result = await r.json();
    expect(result.views).toEqual(fixture.views);
    expect(JSON.stringify(result)).not.toMatch(
      /PHOTO.MATCH|sourceRegion|quad|referenceSize/,
    );
  });
  it("leaves structural geometry, scale, views, bounds, hotspots and unlock intact", () => {
    const s = snapshot(),
      c = projectSite17(s)!;
    for (const k of ["volumes", "hotspots", "views", "camera"] as const)
      expect(c[k]).toEqual(fixture[k]);
    expect(c.sceneId).toBe(fixture.sceneId);
    expect(projectSite17(snapshot(false))).toBeNull();
  });
  it("cannot award progress by material projection", () => {
    const s = snapshot(),
      before = JSON.stringify(s);
    site17Appearance();
    projectSite17(s);
    expect(JSON.stringify(s)).toBe(before);
  });
  it("keeps undocumented and west-wall surfaces neutral", () => {
    const a = site17Appearance();
    expect(a.panels.every((s) => s.position[0] > -2.11)).toBe(true);
    expect(
      a.panels
        .filter((s) => s.position[2] > 6.6)
        .every((s) => s.position[0] > -1),
    ).toBe(true);
  });
  it("never repeats, mirrors or synthesizes inscriptions", () => {
    const a = site17Appearance();
    expect(new Set(a.panels.map((s) => s.asset)).size).toBe(a.panels.length);
    const manifest = JSON.parse(
      readFileSync("docs/bd-web-09r/evidence/texture-manifest.json", "utf8"),
    );
    expect(manifest).toHaveLength(7);
    for (const asset of manifest) {
      expect(["D07", "D08", "D09"]).toContain(asset.sourceDocument);
      expect(asset.sourceHash).toMatch(/^[a-f0-9]{64}$/);
      expect(asset.classification).toBe("PHOTO-REFERENCED INTERPRETATION");
      expect(asset.spoilerLevel).toContain("PROTECTED");
      for (const o of asset.outputs) {
        const file = "src/features/beyond-discovery/site17/assets/" + o.file;
        expect(
          createHash("sha256").update(readFileSync(file)).digest("hex"),
        ).toBe(o.sha256);
        expect(existsSync("public/" + o.file)).toBe(false);
      }
    }
  });
  it("does not add invented object categories", () => {
    expect(new Set(site17Appearance().objects.map((o) => o.kind))).toEqual(
      new Set(["vessel", "block", "fragment"]),
    );
  });
});
describe("BD09R quality and loading", () => {
  it.each([
    ["LOW", 390],
    ["STANDARD", 768],
    ["STANDARD", 1440],
  ] as const)("selects %s at %i", (q, w) => expect(initialFidelity(w)).toBe(q));
  it.each(["LOW", "STANDARD", "HIGH"] as const)(
    "defines bounded %s quality without narrative changes",
    (q) => {
      const v = FIDELITY[q];
      expect(v.textureSize).toBeLessThanOrEqual(2048);
      expect(v.pixelRatio).toBeLessThanOrEqual(2);
      expect(v.triangles).toBeLessThanOrEqual(150000);
      expect(Object.keys(v).join()).not.toMatch(
        /checkpoint|unlock|hotspot|position/,
      );
    },
  );
  it("uses nonmetallic rough stone", () => {
    for (const m of Object.values(MATERIAL_STYLE)) {
      expect(m.metalness).toBe(0);
      expect(m.roughness).toBeGreaterThan(0.85);
    }
  });
  it("allows only explicit quality profiles", () => {
    expect(isFidelity("HIGH")).toBe(true);
    expect(isFidelity("unlimited")).toBe(false);
  });
  it("retains lazy runtime and authorized-only appearance fetch", () => {
    const component = readFileSync(
      "src/features/beyond-discovery/site17/SceneExperience.tsx",
      "utf8",
    );
    expect(component.indexOf("if (!open) return")).toBeLessThan(
      component.indexOf('import("./runtime")'),
    );
    const runtime = readFileSync(
      "src/features/beyond-discovery/site17/visual-runtime.ts",
      "utf8",
    );
    expect(runtime).toContain("AbortController");
    expect(runtime).toContain('credentials: "same-origin"');
    expect(runtime).not.toMatch(/https:|requestSession|measureDistance/);
    expect(runtime).toContain('detailStatus = "fallback"');
  });
});

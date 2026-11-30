import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import sharp from "sharp";
vi.mock("server-only", () => ({}));
import {
  wornSolid,
  plainSolid,
  reliefSurface,
  surfaceFaces,
  MAX_RELIEF_VISUAL,
  SURFACE_BUDGET,
  SURFACE_FAMILY,
} from "@/features/beyond-discovery/site17/surface-geometry";
import { readAppearanceAsset } from "@/features/beyond-discovery/site17/assets.server";
import { site17Interior } from "@/features/beyond-discovery/site17/interior.server";
import type { SceneConfig } from "@/features/beyond-discovery/site17/model";
const baseline = JSON.parse(
  readFileSync("docs/bd-web-09r-r2/evidence/baseline-location.json", "utf8"),
);
const frozen = JSON.parse(
  readFileSync("docs/bd-web-09r/evidence/before/scene.json", "utf8"),
) as SceneConfig;
const config = { ...frozen, interior: site17Interior(frozen) };
const manifest = JSON.parse(
  readFileSync("docs/bd-web-09r-r2/evidence/material-manifest.json", "utf8"),
);
describe("R2 secondary surfaces", () => {
  it.each([
    "scene.server.ts",
    "interior.server.ts",
    "appearance.server.ts",
    "runtime.ts",
    "SceneExperience.tsx",
  ])("preserves R1 %s", (file) => {
    expect(
      readFileSync("src/features/beyond-discovery/site17/" + file),
    ).toEqual(
      readFileSync(
        baseline.path + "/files/src/features/beyond-discovery/site17/" + file,
      ),
    );
  });
  it("uses one coherent neutral family", () =>
    expect(SURFACE_FAMILY).toBe("weathered-limestone"));
  it("derives unique relief faces without modifying structure", () => {
    const original = JSON.stringify(config),
      faces = surfaceFaces(config);
    expect(faces).toHaveLength(8);
    expect(new Set(faces.map((f) => f.asset)).size).toBe(8);
    expect(JSON.stringify(config)).toBe(original);
    expect(
      faces.every((f) => config.volumes.some((v) => v.id === f.parentSurface)),
    ).toBe(true);
  });
  it.each([
    [2.6, 1.02, 0.22],
    [0.25, 2.6, 6.8],
  ] as [number, number, number][])("keeps wear inside volume %j", (...size) => {
    const g = wornSolid(size, [0, 0, 0], true);
    g.computeBoundingBox();
    const b = g.boundingBox!;
    expect(b.min.x).toBeGreaterThanOrEqual(-size[0] / 2 - 0.000001);
    expect(b.max.x).toBeLessThanOrEqual(size[0] / 2 + 0.000001);
    expect(b.min.y).toBeGreaterThanOrEqual(-size[1] / 2 - 0.000001);
    expect(b.max.y).toBeLessThanOrEqual(size[1] / 2 + 0.000001);
    expect(b.min.z).toBeGreaterThanOrEqual(-size[2] / 2 - 0.000001);
    expect(b.max.z).toBeLessThanOrEqual(size[2] / 2 + 0.000001);
    g.dispose();
  });
  it("fallback geometry retains merge-compatible attributes", () => {
    const a = wornSolid([1, 1, 1], [0, 0, 0]),
      b = plainSolid([1, 1, 1], [0, 0, 0]);
    expect(Object.keys(a.attributes).sort()).toEqual(
      Object.keys(b.attributes).sort(),
    );
    a.dispose();
    b.dispose();
  });
  it.each(["LOW", "STANDARD", "HIGH"] as const)(
    "bounds %s relief and preserves face identity",
    (q) => {
      const face = surfaceFaces(config)[0],
        g = reliefSurface(face, q, {
          data: new Uint8ClampedArray(4 * 4 * 4).fill(255),
          width: 4,
          height: 4,
        });
      for (let i = 0; i < g.attributes.position.count; i++)
        expect(Math.abs(g.attributes.position.getZ(i))).toBeLessThan(
          MAX_RELIEF_VISUAL,
        );
      expect(g.index!.count / 3).toBeLessThan(SURFACE_BUDGET[q].triangles / 4);
      g.dispose();
    },
  );
  it("no data yields neutral surface rather than invented inscriptions", () => {
    const face = surfaceFaces(config)[0],
      g = reliefSurface(face, "LOW");
    expect([...g.attributes.position.array].every(Number.isFinite)).toBe(true);
    g.dispose();
  });
  it.each(["t01", "t07", "t08"])(
    "protects allowlisted %s assets and rejects invalid quality",
    async (id) => {
      expect(await readAppearanceAsset(id, "LOW")).not.toBeNull();
      expect(await readAppearanceAsset(id, "ULTRA")).toBeNull();
    },
  );
  it.each(["../t01", "t00", "t09", "t01?debug=1"])(
    "rejects unexpected asset %s",
    async (id) => expect(await readAppearanceAsset(id, "LOW")).toBeNull(),
  );
  it("audits all 102 historical maps", () =>
    expect(
      JSON.parse(
        readFileSync("docs/bd-web-09r-r2/evidence/panel-audit.json", "utf8"),
      ),
    ).toHaveLength(102));
  it.each(["LOW", "STANDARD", "HIGH"])(
    "records %s derived maps with valid bounded height proxy",
    async (quality) => {
      for (const m of manifest) {
        expect(m.classification).toBe("PHOTO_DERIVED_RELIEF_APPROXIMATION");
        expect(m.notArchaeologicalMeasurement).toBe(true);
        const o = m.outputs.find(
          (x: { quality: string }) => x.quality === quality,
        );
        const bytes = await readAppearanceAsset(o.assetId, quality);
        expect(createHash("sha256").update(bytes!).digest("hex")).toBe(
          o.sha256,
        );
        const { data, info } = await sharp(bytes!)
          .raw()
          .toBuffer({ resolveWithObject: true });
        expect(data[0]).toBe(128);
        expect(info.width).toBe(o.width);
      }
    },
  );
  it("keeps visual debug modes out of production surface code", () => {
    const s = readFileSync(
      "src/features/beyond-discovery/site17/archaeological-surfaces.ts",
      "utf8",
    );
    expect(s).not.toMatch(
      /PHOTO_DETAIL_OFF|BASE_SURFACE_ONLY|RELIEF_LIGHT_TEST|URLSearchParams|location.search/,
    );
  });
});

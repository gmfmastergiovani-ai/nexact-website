import {
  BoxGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  PlaneGeometry,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { SceneConfig, Vec3 } from "./model";
import type { Fidelity } from "./fidelity";
export const SURFACE_BUDGET = {
  LOW: { triangles: 50000, drawCalls: 45, segments: 32 },
  STANDARD: { triangles: 120000, drawCalls: 80, segments: 64 },
  HIGH: { triangles: 220000, drawCalls: 120, segments: 96 },
} as const;
export const SURFACE_FAMILY = "weathered-limestone";
export const MAX_RELIEF_VISUAL = 0.018;
export function stoneVariation(x: number, y: number, z: number) {
  return (
    Math.sin(x * 2.17 + z * 0.93) * Math.sin(y * 3.21 - z * 1.71) * 0.5 +
    Math.sin(x * 8.73 + y * 4.13 + z * 7.07) * 0.22
  );
}
export function wornSolid(
  size: Vec3,
  position: Vec3,
  coffin = false,
): BufferGeometry {
  const radius = Math.min(...size) * (coffin ? 0.18 : 0.09);
  const g = new RoundedBoxGeometry(...size, 2, radius);
  const p = g.attributes.position,
    n = g.attributes.normal,
    colors = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const wear =
      (0.5 +
        0.5 *
          stoneVariation(x + position[0], y + position[1], z + position[2])) *
      (coffin ? 0.026 : 0.01);
    p.setXYZ(
      i,
      x - n.getX(i) * wear,
      y - n.getY(i) * wear,
      z - n.getZ(i) * wear,
    );
    const tone =
      0.91 +
      stoneVariation(x + position[0], y + position[1], z + position[2]) * 0.09;
    colors.push(tone, tone, tone);
  }
  g.setAttribute("color", new Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  g.translate(...position);
  return g;
}
export function surfaceFaces(config: SceneConfig) {
  return (config.interior?.surfaces || []).map((s) => {
    const normal = new Vector3(Math.sin(s.rotation), 0, Math.cos(s.rotation));
    const candidates = config.volumes.filter(
      (v) =>
        v.material === "stone" &&
        (s.id === "s07" ? v.source === "D09" : v.source !== "D09"),
    );
    const v = candidates.sort((a, b) => {
      const distance = (v: typeof a) =>
        Math.hypot(
          s.position[0] - v.position[0],
          s.position[2] - v.position[2],
        );
      return distance(a) - distance(b);
    })[0];
    const alongX = Math.abs(normal.z) > 0.5;
    const pos: [number, number, number] = [
      v.position[0] + (normal.x * v.size[0]) / 2,
      v.position[1],
      v.position[2] + (normal.z * v.size[2]) / 2,
    ];
    return {
      id: s.id,
      parentSurface: v.id,
      asset: "t" + s.asset.slice(1),
      source: s.id === "s07" ? "D09" : v.source,
      position: pos,
      size: [alongX ? v.size[0] : v.size[2], v.size[1]] as [number, number],
      rotation: s.rotation,
      normal,
    };
  });
}
export function reliefSurface(
  face: ReturnType<typeof surfaceFaces>[number],
  quality: Fidelity,
  pixels?: { data: Uint8ClampedArray; width: number; height: number },
) {
  const [w, h] = face.size,
    segments = SURFACE_BUDGET[quality].segments;
  const nx = Math.max(8, Math.round((segments * w) / Math.max(w, h))),
    ny = Math.max(8, Math.round((segments * h) / Math.max(w, h)));
  const g = new PlaneGeometry(w - 0.012, h - 0.012, nx, ny),
    p = g.attributes.position,
    uv = g.attributes.uv,
    colors = [];
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i),
      edge = Math.min(u, 1 - u, v, 1 - v),
      fade = Math.min(1, edge / 0.04);
    const px = pixels
      ? Math.min(pixels.width - 1, Math.round(u * (pixels.width - 1)))
      : 0;
    const py = pixels
      ? Math.min(pixels.height - 1, Math.round((1 - v) * (pixels.height - 1)))
      : 0;
    const relief = pixels
      ? (pixels.data[(py * pixels.width + px) * 4] / 255 - 0.502) *
        MAX_RELIEF_VISUAL
      : 0;
    const macro =
      stoneVariation(
        p.getX(i) + face.position[0],
        p.getY(i) + face.position[1],
        face.position[2],
      ) * 0.002;
    p.setZ(i, -0.002 + (macro + relief) * fade);
    colors.push(1, 1, 1);
  }
  g.setAttribute("color", new Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}
// Neutral fallback remains bounded, even if secondary geometry construction fails.
export function plainSolid(size: Vec3, position: Vec3) {
  const g = new BoxGeometry(...size);
  g.setAttribute(
    "color",
    new Float32BufferAttribute(
      new Float32Array(g.attributes.position.count * 3).fill(1),
      3,
    ),
  );
  g.translate(...position);
  return g;
}

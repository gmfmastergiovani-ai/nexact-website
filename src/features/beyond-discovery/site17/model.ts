export type Vec3 = [number, number, number];
export type SourceClass =
  "DOCUMENTED" | "SUPPORTED_INFERENCE" | "NEUTRAL_RECONSTRUCTION";
export type Volume = {
  id: string;
  position: Vec3;
  size: Vec3;
  material: "stone" | "floor" | "dark";
  source: string;
  classification: SourceClass;
};
export type SceneHotspot = {
  id: string;
  position: Vec3;
  label: string;
  description: string;
  reference: string;
  relatedArchiveEntry?: string;
};
export type SceneConfig = {
  interior?: import("./interior-model").InteriorConfig;
  appearance?: import("./appearance-model").Appearance;
  sceneId: string;
  epoch: string;
  revision: number;
  state: "AVAILABLE" | "EXPANDED" | "ARCHIVED";
  volumes: Volume[];
  hotspots: SceneHotspot[];
  views: { id: string; label: string; target: Vec3; position: Vec3 }[];
  camera: {
    minDistance: number;
    maxDistance: number;
    minPolarAngle: number;
    maxPolarAngle: number;
    panMin: Vec3;
    panMax: Vec3;
  };
  environment: {
    background: string;
    stone: string;
    floor: string;
    light: number;
  };
  disclosure: string;
};
export type SceneInteraction =
  | { type: "reset" }
  | { type: "view"; id: string }
  | { type: "focus" | "activate" | "select"; id: string }
  | { type: "orbit"; horizontal: number; vertical: number }
  | { type: "zoom"; factor: number }
  | { type: "pan"; horizontal: number; vertical: number };
export const PERFORMANCE_BUDGET = {
  runtimeGzipBytes: 409600,
  sceneBytes: 65536,
  drawCalls: 200,
  triangles: 25000,
  desktopInitMs: 8000,
  mobileInitMs: 15000,
} as const;
export function qualityProfile(width: number, ratio: number) {
  return {
    name: width < 768 ? "MOBILE" : "DESKTOP",
    pixelRatio: Math.min(Math.max(1, ratio), width < 768 ? 1.25 : 1.75),
    shadows: false,
    antialias: true,
  } as const;
}
export function clampTarget(target: Vec3, min: Vec3, max: Vec3): Vec3 {
  return target.map((v, i) =>
    Math.min(max[i], Math.max(min[i], Number.isFinite(v) ? v : 0)),
  ) as Vec3;
}
export function keyInteraction(
  key: string,
  shift = false,
): SceneInteraction | null {
  const d: Record<string, [number, number]> = {
    ArrowLeft: [-0.14, 0],
    ArrowRight: [0.14, 0],
    ArrowUp: [0, -0.1],
    ArrowDown: [0, 0.1],
  };
  if (d[key])
    return shift
      ? { type: "pan", horizontal: d[key][0] * 6, vertical: d[key][1] * 6 }
      : { type: "orbit", horizontal: d[key][0], vertical: d[key][1] };
  if (key === "+" || key === "=") return { type: "zoom", factor: 0.85 };
  if (key === "-") return { type: "zoom", factor: 1.18 };
  if (key === "0" || key === "Home") return { type: "reset" };
  return null;
}

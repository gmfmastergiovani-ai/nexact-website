import "server-only";
import type {
  Appearance,
  SurfacePanel,
  DetailObject,
} from "./appearance-model";
import { bdHref } from "../deployment";
// Each unique patch occurs once. The west burial wall and undocumented lateral room remain neutral.
const panels: SurfacePanel[] = [
  {
    id: "s01",
    asset: "p01",
    position: [-0.724, 0.83, -5.2],
    size: [6.7, 1.35],
    rotation: Math.PI / 2,
  },
  {
    id: "s02",
    asset: "p02",
    position: [0.724, 0.83, -5.2],
    size: [6.7, 1.35],
    rotation: -Math.PI / 2,
  },
  {
    id: "s03",
    asset: "p03",
    position: [-2.099, 0.83, 0],
    size: [3.5, 1.35],
    rotation: Math.PI / 2,
  },
  {
    id: "s04",
    asset: "p04",
    position: [2.099, 0.83, 0],
    size: [3.5, 1.35],
    rotation: -Math.PI / 2,
  },
  {
    id: "s05",
    asset: "p05",
    position: [1.425, 0.86, 10.918],
    size: [4.95, 1.29],
    rotation: Math.PI,
  },
  {
    id: "s06",
    asset: "p06",
    position: [3.974, 0.83, 8.85],
    size: [4.3, 1.35],
    rotation: -Math.PI / 2,
  },
  {
    id: "s07",
    asset: "p07",
    position: [1.425, 0.63, 8.496],
    size: [2.21, 0.74],
    rotation: Math.PI,
  },
];
// Photographic edge clusters only. Position/size are SUPPORTED_INFERENCE, not survey measurements.
const objects: DetailObject[] = [
  {
    id: "o01",
    kind: "vessel",
    position: [-1.52, 0.38, 1.05],
    size: [0.38, 0.76, 0.38],
    rotation: 0,
  },
  {
    id: "o02",
    kind: "vessel",
    position: [1.88, 0.4, 1.05],
    size: [0.37, 0.8, 0.37],
    rotation: 0,
  },
  {
    id: "o03",
    kind: "vessel",
    position: [-0.62, 0.36, 10.12],
    size: [0.44, 0.72, 0.44],
    rotation: 0,
  },
  {
    id: "o04",
    kind: "vessel",
    position: [3.22, 0.38, 10.12],
    size: [0.39, 0.76, 0.39],
    rotation: 0,
  },
  {
    id: "o05",
    kind: "block",
    position: [-0.48, 0.24, -6.3],
    size: [0.38, 0.48, 0.65],
    rotation: 0.13,
  },
  {
    id: "o06",
    kind: "block",
    position: [0.48, 0.28, -6.5],
    size: [0.35, 0.56, 0.7],
    rotation: -0.1,
  },
  {
    id: "o07",
    kind: "block",
    position: [-1.6, 0.25, -0.95],
    size: [0.65, 0.5, 0.45],
    rotation: 0.12,
  },
  {
    id: "o08",
    kind: "block",
    position: [1.48, 0.27, -0.9],
    size: [0.61, 0.54, 0.55],
    rotation: -0.12,
  },
  {
    id: "o09",
    kind: "block",
    position: [-0.68, 0.18, 7.5],
    size: [0.42, 0.36, 0.3],
    rotation: 0.24,
  },
  {
    id: "o10",
    kind: "block",
    position: [3.48, 0.13, 7.38],
    size: [0.38, 0.26, 0.48],
    rotation: -0.2,
  },
];
// Small stones confined to the visible side clusters; deterministic surface dressing, no route markers.
const clusters = [
  [-0.52, -6.5],
  [0.54, -6.6],
  [-1.65, -0.8],
  [1.65, -0.75],
  [-0.67, 7.3],
  [3.5, 7.25],
];
for (let c = 0; c < clusters.length; c++)
  for (let n = 0; n < 8; n++) {
    const size = 0.06 + ((n * 13 + c * 7) % 9) / 100;
    objects.push({
      id: "f" + c + "-" + n,
      kind: "fragment",
      position: [
        clusters[c][0] + Math.sin(n * 2.3) * 0.14,
        size * 0.24,
        clusters[c][1] + Math.cos(n * 1.7) * 0.48,
      ],
      size: [size, size * 0.48, size * 0.8],
      rotation: n * 0.71,
    });
  }
export function site17Appearance(): Appearance {
  return {
    version: 1,
    panels: structuredClone(panels),
    objects: structuredClone(objects),
    assetBase: bdHref("archive", "bd-101", "scene", "site17-main"),
  };
}

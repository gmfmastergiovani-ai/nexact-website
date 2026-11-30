import type { Vec3 } from "./model";
export type SurfacePanel = {
  id: string;
  asset: string;
  position: Vec3;
  size: [number, number];
  rotation: number;
};
export type DetailObject = {
  id: string;
  kind: "vessel" | "block" | "fragment";
  position: Vec3;
  size: Vec3;
  rotation: number;
};
export type Appearance = {
  version: 1;
  panels: SurfacePanel[];
  objects: DetailObject[];
  assetBase: string;
};

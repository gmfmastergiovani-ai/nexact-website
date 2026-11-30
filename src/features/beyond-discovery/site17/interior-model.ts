import type { Vec3, SourceClass } from "./model";
export type ViewMode = "INTERIOR" | "ARCHIVE";
export type InteriorStation = {
  id: string;
  label: string;
  description: string;
  position: Vec3;
  lookTarget: Vec3;
  yawLimit: number;
  pitchMin: number;
  pitchMax: number;
};
export type EnvelopeElement = {
  id: string;
  room: string;
  kind: "ceiling" | "lintel";
  position: Vec3;
  size: Vec3;
  source: string;
  classification: SourceClass;
};
export type InteriorConfig = {
  stations: InteriorStation[];
  envelope: EnvelopeElement[];
  height: number;
  fov: number;
  disclosure: string;
  surfaces: {
    id: string;
    asset: string;
    normal: string;
    roughness: string;
    position: Vec3;
    size: [number, number];
    rotation: number;
  }[];
};
export type ViewState = {
  mode: ViewMode;
  station: string;
  yaw: number;
  pitch: number;
};
export function boundedLook(
  station: InteriorStation,
  yaw: number,
  pitch: number,
) {
  return {
    yaw: Math.max(
      -station.yawLimit,
      Math.min(station.yawLimit, Number.isFinite(yaw) ? yaw : 0),
    ),
    pitch: Math.max(
      station.pitchMin,
      Math.min(station.pitchMax, Number.isFinite(pitch) ? pitch : 0),
    ),
  };
}
export const INTERIOR_BUDGET = {
  LOW: {
    triangles: 65000,
    drawCalls: 75,
    memoryBytes: 33554432,
    downloadBytes: 3145728,
  },
  STANDARD: {
    triangles: 120000,
    drawCalls: 110,
    memoryBytes: 83886080,
    downloadBytes: 7340032,
  },
  HIGH: {
    triangles: 150000,
    drawCalls: 140,
    memoryBytes: 167772160,
    downloadBytes: 12582912,
  },
  runtimeGzipBytes: 512000,
  sceneBytes: 65536,
} as const;

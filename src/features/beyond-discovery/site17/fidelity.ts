export type Fidelity = "LOW" | "STANDARD" | "HIGH";
export const FIDELITY = {
  LOW: {
    textureSize: 512,
    normalSize: 128,
    pixelRatio: 1.25,
    shadowSize: 0,
    anisotropy: 1,
    triangles: 40000,
    drawCalls: 40,
    textureBytes: 2097152,
    memoryBytes: 25165824,
  },
  STANDARD: {
    textureSize: 1024,
    normalSize: 256,
    pixelRatio: 1.75,
    shadowSize: 1024,
    anisotropy: 4,
    triangles: 80000,
    drawCalls: 60,
    textureBytes: 5242880,
    memoryBytes: 67108864,
  },
  HIGH: {
    textureSize: 2048,
    normalSize: 256,
    pixelRatio: 2,
    shadowSize: 2048,
    anisotropy: 8,
    triangles: 150000,
    drawCalls: 100,
    textureBytes: 10485760,
    memoryBytes: 134217728,
  },
} as const;
export function isFidelity(value: unknown): value is Fidelity {
  return value === "LOW" || value === "STANDARD" || value === "HIGH";
}
export function initialFidelity(width: number): Fidelity {
  return width < 768 ? "LOW" : "STANDARD";
}
export const MATERIAL_STYLE = {
  stone: { metalness: 0, roughness: 0.94 },
  floor: { metalness: 0, roughness: 1 },
  carved: { metalness: 0, roughness: 0.92 },
  vessel: { metalness: 0, roughness: 0.97 },
} as const;

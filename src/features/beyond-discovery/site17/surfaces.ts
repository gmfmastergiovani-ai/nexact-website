import {
  CanvasTexture,
  RepeatWrapping,
  SRGBColorSpace,
  NoColorSpace,
  Vector2,
} from "three";
// Neutral surface microstructure; contains no glyphs, images or documentary geometry.
export function neutralStone(size: number) {
  const base = document.createElement("canvas"),
    normal = document.createElement("canvas"),
    rough = document.createElement("canvas");
  for (const c of [base, normal, rough]) c.width = c.height = size;
  const b = base.getContext("2d")!,
    n = normal.getContext("2d")!,
    r = rough.getContext("2d")!;
  const bi = b.createImageData(size, size),
    ni = n.createImageData(size, size),
    ri = r.createImageData(size, size);
  const hash = (x: number, y: number) => {
    const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const noise = (x: number, y: number) => {
    const ix = Math.floor(x),
      iy = Math.floor(y);
    let fx = x - ix,
      fy = y - iy;
    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    return (
      (hash(ix, iy) * (1 - fx) + hash(ix + 1, iy) * fx) * (1 - fy) +
      (hash(ix, iy + 1) * (1 - fx) + hash(ix + 1, iy + 1) * fx) * fy
    );
  };
  const height = (x: number, y: number) =>
    noise(x / 48, y / 48) * 0.52 +
    noise(x / 13, y / 13) * 0.27 +
    noise(x / 3.7, y / 3.7) * 0.14 +
    noise(x / 1.2, y / 1.2) * 0.07 -
    0.5;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4,
        h = height(x, y),
        grain = Math.sin(x * 127.1 + y * 311.7) * 0.018;
      const value = 123 + h * 45 + grain * 20;
      bi.data.set([value, value * 0.95, value * 0.86, 255], i);
      const dx = height(x + 1, y) - height(x - 1, y),
        dy = height(x, y + 1) - height(x, y - 1);
      ni.data.set([128 - dx * 90, 128 - dy * 90, 252, 255], i);
      const rv = 224 + h * 22;
      ri.data.set([rv, rv, rv, 255], i);
    }
  b.putImageData(bi, 0, 0);
  n.putImageData(ni, 0, 0);
  r.putImageData(ri, 0, 0);
  const map = new CanvasTexture(base),
    normalMap = new CanvasTexture(normal),
    roughnessMap = new CanvasTexture(rough);
  map.colorSpace = SRGBColorSpace;
  normalMap.colorSpace = roughnessMap.colorSpace = NoColorSpace;
  for (const t of [map, normalMap, roughnessMap]) {
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(1.6, 1.6);
  }
  return {
    map,
    normalMap,
    roughnessMap,
    normalScale: new Vector2(0.45, 0.45),
    dispose() {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

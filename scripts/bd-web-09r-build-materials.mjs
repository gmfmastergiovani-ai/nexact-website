import sharp from "sharp";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";
// Reproducible photo-region rectification. No synthesis, mirroring, generative fill or glyph drawing.
const selections = [
  [
    "p01",
    "D07",
    [
      [45, 73],
      [362, 204],
      [360, 420],
      [45, 468],
    ],
    "entry photo-left wall",
  ],
  [
    "p02",
    "D07",
    [
      [795, 203],
      [1056, 72],
      [1056, 460],
      [796, 400],
    ],
    "entry photo-right wall",
  ],
  [
    "p03",
    "D08",
    [
      [45, 73],
      [374, 211],
      [374, 431],
      [45, 471],
    ],
    "antechamber photo-left wall",
  ],
  [
    "p04",
    "D08",
    [
      [797, 209],
      [1055, 72],
      [1055, 423],
      [797, 384],
    ],
    "antechamber photo-right wall",
  ],
  [
    "p05",
    "D09",
    [
      [367, 142],
      [785, 141],
      [785, 347],
      [367, 347],
    ],
    "burial far wall, compass uncertain",
  ],
  [
    "p06",
    "D09",
    [
      [824, 150],
      [1057, 70],
      [1057, 491],
      [828, 417],
    ],
    "burial photo-right wall",
  ],
  [
    "p07",
    "D09",
    [
      [409, 411],
      [716, 407],
      [722, 517],
      [409, 509],
    ],
    "sarcophagus front relief",
  ],
];
function solve(a, b) {
  for (let i = 0; i < b.length; i++) {
    let k = i;
    for (let j = i + 1; j < b.length; j++)
      if (Math.abs(a[j][i]) > Math.abs(a[k][i])) k = j;
    [a[i], a[k]] = [a[k], a[i]];
    [b[i], b[k]] = [b[k], b[i]];
    const scale = a[i][i];
    if (Math.abs(scale) < 1e-10) throw Error("Degenerate photo region");
    for (let j = i; j < b.length; j++) a[i][j] /= scale;
    b[i] /= scale;
    for (let j = 0; j < b.length; j++) {
      if (i === j) continue;
      const s = a[j][i];
      for (let n = i; n < b.length; n++) a[j][n] -= s * a[i][n];
      b[j] -= s * b[i];
    }
  }
  return b;
}
function homography(points) {
  const rows = [],
    rhs = [];
  [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ].forEach(([u, v], i) => {
    const [x, y] = points[i];
    rows.push(
      [u, v, 1, 0, 0, 0, -x * u, -x * v],
      [0, 0, 0, u, v, 1, -y * u, -y * v],
    );
    rhs.push(x, y);
  });
  return solve(rows, rhs);
}
const output = "src/features/beyond-discovery/site17/assets";
await mkdir(output, { recursive: true });
const sources = JSON.parse(
  await readFile("docs/bd-web-09r/evidence/source-files.json", "utf8"),
);
const manifest = [];
for (const [id, source, quad, region] of selections) {
  const canonical = sources.find((s) => s.id === source);
  const bytes = await readFile(canonical.path);
  if (createHash("sha256").update(bytes).digest("hex") !== canonical.sha256)
    throw Error("Changed canonical source");
  const { data, info } = await sharp(bytes)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const points = quad.map(([x, y]) => [
    (x / 1100) * info.width,
    (y / 733) * info.height,
  ]);
  const h = homography(points);
  const outputs = [];
  for (const [quality, width] of [
    ["LOW", 512],
    ["STANDARD", 1024],
    ["HIGH", 1536],
  ]) {
    const height =
      id === "p07"
        ? Math.round(width * 0.35)
        : id === "p05"
          ? Math.round(width * 0.5)
          : width;
    const raw = Buffer.alloc(width * height * 3);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const u = x / (width - 1),
          v = y / (height - 1),
          w = h[6] * u + h[7] * v + 1,
          sx = (h[0] * u + h[1] * v + h[2]) / w,
          sy = (h[3] * u + h[4] * v + h[5]) / w;
        const ix = Math.max(0, Math.min(info.width - 2, Math.floor(sx))),
          iy = Math.max(0, Math.min(info.height - 2, Math.floor(sy))),
          fx = sx - ix,
          fy = sy - iy;
        for (let c = 0; c < 3; c++) {
          const at = (xx, yy) => data[(yy * info.width + xx) * 3 + c];
          raw[(y * width + x) * 3 + c] =
            (1 - fy) * ((1 - fx) * at(ix, iy) + fx * at(ix + 1, iy)) +
            fy * ((1 - fx) * at(ix, iy + 1) + fx * at(ix + 1, iy + 1));
        }
      }
    const encoded = await sharp(raw, { raw: { width, height, channels: 3 } })
      .webp({ quality: quality === "LOW" ? 76 : 86, effort: 5 })
      .toBuffer();
    const file = id + "-" + quality + ".webp";
    await writeFile(join(output, file), encoded);
    outputs.push({
      quality,
      file,
      width,
      height,
      bytes: encoded.length,
      sha256: createHash("sha256").update(encoded).digest("hex"),
    });
  }
  manifest.push({
    assetId: id,
    sourceDocument: source,
    sourceHash: canonical.sha256,
    sourceRegion: { referenceSize: [1100, 733], quad },
    usage: region,
    classification: "PHOTO-REFERENCED INTERPRETATION",
    transformations: [
      "projective rectification",
      "bilinear resampling",
      "WebP encoding; no glyph synthesis or completion",
    ],
    spoilerLevel: "PROTECTED: account + license + CP01",
    outputs,
  });
}
await writeFile(
  "docs/bd-web-09r/evidence/texture-manifest.json",
  JSON.stringify(manifest, null, 2),
);
console.log(
  JSON.stringify({
    assets: manifest.length,
    variants: 21,
    totalBytes: manifest
      .flatMap((a) => a.outputs)
      .reduce((n, o) => n + o.bytes, 0),
  }),
);

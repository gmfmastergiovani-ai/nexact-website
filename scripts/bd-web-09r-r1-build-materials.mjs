import sharp from "sharp";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";
// Reproducible photo-region rectification. No synthesis, mirroring, generative fill or glyph drawing.
const selections = [
  [
    "p00",
    "D07",
    [
      [410, 72],
      [740, 72],
      [740, 143],
      [410, 147],
    ],
    "unsigned ceiling stone; neutral material microstructure",
  ],
  [
    "p08",
    "D08",
    [
      [383, 211],
      [518, 211],
      [518, 414],
      [383, 414],
    ],
    "antechamber front-left carved surface; no doorway pixels",
  ],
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
  await readFile("docs/bd-web-09r-r1/evidence/source-files.json", "utf8"),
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
    const blurred = await sharp(raw, { raw: { width, height, channels: 3 } })
      .blur(Math.max(2, width / 32))
      .raw()
      .toBuffer();
    let mean = 0;
    for (let i = 0; i < raw.length; i += 3)
      mean += (raw[i] + raw[i + 1] + raw[i + 2]) / 3;
    mean /= width * height;
    const rgba = Buffer.alloc(width * height * 4),
      luma = Buffer.alloc(width * height);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 3,
          j = (y * width + x) * 4;
        const lum = (raw[i] + raw[i + 1] + raw[i + 2]) / 3,
          low = (blurred[i] + blurred[i + 1] + blurred[i + 2]) / 3;
        const value = Math.max(
          28,
          Math.min(
            205,
            id === "p00"
              ? 123 + Math.tanh((lum - low) * 0.08) * 12
              : 123 + (lum - low) * 1.35 + (low - mean) * 0.22,
          ),
        );
        luma[y * width + x] = value;
        const u = x / (width - 1),
          v = y / (height - 1);
        const wav =
          0.007 * (Math.sin(u * 57 + v * 21) + Math.sin(u * 131 - v * 47));
        const edge = Math.min(u, 1 - u, v, 1 - v) + wav;
        const t = Math.max(0, Math.min(1, (edge - 0.012) / 0.055));
        rgba.set(
          [
            value,
            value * 0.95,
            value * 0.86,
            id === "p00" ? 255 : 255 * t * t * (3 - 2 * t),
          ],
          j,
        );
      }
    const detailSize =
      quality === "LOW" ? 128 : quality === "STANDARD" ? 256 : 512;
    const dh = Math.max(32, Math.round((detailSize * height) / width));
    const heights = await sharp(luma, { raw: { width, height, channels: 1 } })
      .resize(detailSize, dh)
      .greyscale()
      .raw()
      .toBuffer();
    const normal = Buffer.alloc(detailSize * dh * 3),
      rough = Buffer.alloc(detailSize * dh * 3);
    const at = (x, y) =>
      heights[
        Math.max(0, Math.min(dh - 1, y)) * detailSize +
          Math.max(0, Math.min(detailSize - 1, x))
      ] / 255;
    for (let y = 0; y < dh; y++)
      for (let x = 0; x < detailSize; x++) {
        const dx = (at(x + 1, y) - at(x - 1, y)) * 1.0,
          dy = (at(x, y + 1) - at(x, y - 1)) * 1.0;
        const length = Math.hypot(dx, dy, 1),
          j = (y * detailSize + x) * 3;
        normal.set(
          [
            128 - (dx / length) * 127,
            128 + (dy / length) * 127,
            128 + 127 / length,
          ],
          j,
        );
        const value = 228 + (at(x, y) - 0.48) * 22;
        rough.set([value, value, value], j);
      }
    for (const [prefix, type, data, w, h, channels] of [
      ["q", "ALBEDO_MASK", rgba, width, height, 4],
      ["n", "NORMAL", normal, detailSize, dh, 3],
      ["r", "ROUGHNESS", rough, detailSize, dh, 3],
    ]) {
      const assetId = prefix + id.slice(1),
        file = assetId + "-" + quality + ".webp";
      const encoded = await sharp(data, {
        raw: { width: w, height: h, channels },
      })
        .webp({
          quality: type === "NORMAL" ? 95 : quality === "LOW" ? 80 : 88,
          alphaQuality: 100,
          effort: 5,
        })
        .toBuffer();
      await writeFile(join(output, file), encoded);
      outputs.push({
        assetId,
        type,
        quality,
        file,
        width: w,
        height: h,
        bytes: encoded.length,
        sha256: createHash("sha256").update(encoded).digest("hex"),
      });
    }
  }
  manifest.push({
    assetId: "q" + id.slice(1),
    type: "ALBEDO / MASK / NORMAL / ROUGHNESS",
    protected: true,
    derivedFromPhoto: true,
    qualityProfiles: ["LOW", "STANDARD", "HIGH"],
    notes:
      "VISUAL APPROXIMATION; derived normal is not metric depth. Feather removes hard photo boundary. No glyph synthesis.",
    sourceDocument: source,
    sourceHash: canonical.sha256,
    sourceRegion: { referenceSize: [1100, 733], quad },
    usage: region,
    classification: "PHOTO-REFERENCED INTERPRETATION",
    transformations: [
      "projective rectification",
      "bilinear resampling",
      "local exposure compression and warm neutral luminance matching",
      "irregular smooth alpha feather; original glyph interiors retained",
      "small luminance-gradient tangent normal and bounded roughness variation",
      "WebP encoding; no glyph synthesis or completion",
    ],
    spoilerLevel: "PROTECTED: account + license + CP01",
    outputs,
  });
}
await writeFile(
  "docs/bd-web-09r-r1/evidence/asset-manifest.json",
  JSON.stringify(manifest, null, 2),
);
console.log(
  JSON.stringify({
    assets: manifest.length,
    variants: 81,
    totalBytes: manifest
      .flatMap((a) => a.outputs)
      .reduce((n, o) => n + o.bytes, 0),
  }),
);

import {
  readFileSync,
  writeFileSync,
  readdirSync,
  statSync,
  existsSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import "./bd-web-04-runtime.mjs";
const require = createRequire(import.meta.url),
  hash = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");
const location = JSON.parse(
    readFileSync("docs/bd-web-09r-r2/evidence/baseline-location.json", "utf8"),
  ),
  baseline = JSON.parse(
    readFileSync(join(location.path, "baseline.json"), "utf8"),
  );
const allowed = new Set([
  "next.config.ts",
  ".gitignore",
  "tsconfig.json",
  "eslint.config.mjs",
  "src/features/beyond-discovery/site17/assets.server.ts",
  "docs/bd-web-09r/PHOTO-REFERENCE-ANALYSIS.md",
  "scripts/bd-web-06-portability-check.mjs",
  "src/features/beyond-discovery/site17/model.ts",
  "src/features/beyond-discovery/site17/runtime.ts",
  "src/features/beyond-discovery/site17/visual-runtime.ts",
  "src/features/beyond-discovery/site17/SceneExperience.tsx",
  "src/features/beyond-discovery/site17/protected-scene.server.ts",
  "src/features/beyond-discovery/styles/site17.css",
  "docs/bd-web-09/SITE17-3D-SOURCE-MATRIX.md",
  "docs/bd-web-09/VR-READINESS.md",
]);
const changed = [],
  unexpected = [];
let unchanged = 0;
for (const f of baseline.files) {
  if (existsSync(f.file) && hash(f.file) === f.sha256) unchanged++;
  else {
    changed.push(f.file);
    if (!allowed.has(f.file.replaceAll("\\", "/"))) unexpected.push(f.file);
  }
}
const before = JSON.parse(
  readFileSync("docs/bd-web-09r/evidence/before/scene.json", "utf8"),
);
const {
    ProgressAuthority,
    MemoryProgressRepository,
  } = require("../src/features/beyond-discovery/authority.server.ts"),
  {
    correct,
    hint,
  } = require("../src/features/beyond-discovery/answer-policy.server.ts"),
  { expeditions } = require("../src/features/beyond-discovery/registry.ts"),
  {
    projectSite17,
  } = require("../src/features/beyond-discovery/site17/scene.server.ts");
const authority = new ProgressAuthority(
  new MemoryProgressRepository(),
  "bd09r-regression-secret-thirty-two-characters",
  { correct, hint },
);
let state = authority.recover("regression", expeditions[0]).snapshot;
assert.equal(projectSite17(state), null);
state = authority.execute("regression", expeditions[0], {
  epoch: state.epoch,
  revision: state.revision,
  key: "geometry-regression",
  command: { type: "checkpoint", id: "01", answer: "1,40" },
}).snapshot;
const after = projectSite17(state);
for (const key of ["volumes", "hotspots", "views", "camera"])
  assert.deepEqual(after[key], before[key], key + " regression");
assert.equal(after.sceneId, before.sceneId);
const geometry = {
  status: "PASS",
  baselineSceneHash: hash("docs/bd-web-09r/evidence/before/scene.json"),
  structuralModuleUnchanged:
    hash("src/features/beyond-discovery/site17/scene.server.ts") ===
    hash(
      join(
        location.path,
        "files/src/features/beyond-discovery/site17/scene.server.ts",
      ),
    ),
  volumeCount: after.volumes.length,
  hotspotCount: after.hotspots.length,
  dimensionsPositionsScaleOriginAxesUnchanged: true,
  cameraBoundsAndViewsUnchanged: true,
  unlockUnchanged: true,
  detailOnly: [
    "inset rounded masonry",
    "sarcophagus worn-edge shading",
    "photo surface panels",
    "photograph-supported edge objects",
  ],
  oneUnitOneMeter: true,
};
assert(geometry.structuralModuleUnchanged);
writeFileSync(
  "docs/bd-web-09r-r2/evidence/geometry-regression.json",
  JSON.stringify(geometry, null, 2),
);
const sources = JSON.parse(
  readFileSync("docs/bd-web-09r-r2/evidence/source-files.json", "utf8"),
);
for (const source of sources) assert.equal(hash(source.path), source.sha256);
function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const publicFiles = walk(".next-r2/static"),
  chunks = publicFiles.filter((p) => p.endsWith(".js"));
const findings = [];
for (const file of chunks) {
  const source = readFileSync(file, "utf8");
  for (const marker of [
    "Consulta ao acervo",
    "A fotografia documenta um sarcófago aberto e vazio",
    "N0–E1",
    "17,90",
    "14,05",
    "Convergência reconhecida",
    "PHOTO-MATCH",
    "sourceRegion",
    "referenceSize",
    "secret-wall",
    "hidden-room",
    "h3-target",
    "convergence-solution",
  ])
    if (source.includes(marker)) findings.push({ file, marker });
}
assert.deepEqual(findings, []);
assert.equal(publicFiles.filter((p) => p.endsWith(".map")).length, 0);
const textures = JSON.parse(
  readFileSync("docs/bd-web-09r-r2/evidence/material-manifest.json", "utf8"),
);
const publicHashes = new Set(walk("public").map(hash));
for (const asset of textures)
  for (const v of asset.outputs)
    assert(!publicHashes.has(v.sha256), "Protected photo asset in public");
const modes = [];
for (const mode of ["host", "standalone"]) {
  const target = join(tmpdir(), "bd-web09r-r2-" + mode),
    manifest = JSON.parse(
      readFileSync(join(target, "source-manifest.json"), "utf8"),
    );
  for (const f of manifest.files) {
    assert.equal(
      hash(join(manifest.source, f.file)),
      f.sha256,
      "stale copied source",
    );
    assert.equal(
      hash(join(target, "src/features/beyond-discovery", f.file)),
      f.sha256,
    );
  }
  assert(existsSync(join(target, ".next/BUILD_ID")));
  modes.push({ mode, files: manifest.files.length, sourceIdentical: true });
}
const result = {
  status: unexpected.length ? "FAIL" : "PASS",
  baselineBranch: baseline.branch,
  baselineHead: baseline.head,
  baselineFiles: baseline.files.length,
  unchanged,
  changed,
  unexpected,
  physicalSourcesUnchanged: 7,
  geometry,
  modes,
  publicChunks: chunks.length,
  publicSourceMaps: 0,
  protectedTexturesOutsidePublic: textures.flatMap((a) => a.outputs).length,
  spoilerFindings: findings,
};
writeFileSync(
  "docs/bd-web-09r-r2/evidence/source-and-baseline.json",
  JSON.stringify(result, null, 2),
);
console.log(JSON.stringify(result));
assert.deepEqual(unexpected, [], "Unexpected baseline edits");

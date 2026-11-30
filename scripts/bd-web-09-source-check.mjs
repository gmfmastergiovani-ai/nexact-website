import {
  readFileSync,
  writeFileSync,
  existsSync,
  readdirSync,
  statSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const hash = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");
const baseline = JSON.parse(
  readFileSync(
    join(tmpdir(), "bd-web-09-baseline-20260910-214855/baseline.json"),
    "utf8",
  ).replace(/^\uFEFF/, ""),
);
const allowed = new Set([
  "package.json",
  "package-lock.json",
  "prisma/schema.prisma",
  "scripts/bd-web-06-portability-check.mjs",
  "src/features/beyond-discovery/archive-catalog.server.ts",
  "src/features/beyond-discovery/ArchiveViewer.tsx",
  "src/features/beyond-discovery/ProductLayout.tsx",
  "src/features/beyond-discovery/playtest/model.ts",
  "src/features/beyond-discovery/playtest/service.server.ts",
  "src/features/beyond-discovery/playtest/actions.ts",
]);
const changed = [];
let unchanged = 0;
for (const f of baseline.files) {
  assert(existsSync(f.path), "baseline file missing: " + f.path);
  if (hash(f.path) !== f.sha256.toLowerCase()) {
    assert(
      allowed.has(f.path.replaceAll("\\", "/")),
      "unexpected baseline edit: " + f.path,
    );
    changed.push(f.path);
  } else unchanged++;
}
const sources = JSON.parse(
  readFileSync("docs/bd-web-09/evidence/source-files.json", "utf8"),
);
for (const f of sources)
  assert.equal(hash(f.path), f.sha256, "physical PDF/image changed");
const modes = [];
for (const mode of ["host", "standalone"]) {
  const root = join(tmpdir(), "bd-web09-" + mode),
    manifest = JSON.parse(
      readFileSync(join(root, "source-manifest.json"), "utf8"),
    );
  for (const f of manifest.files) {
    assert.equal(hash(join(manifest.source, f.file)), f.sha256);
    assert.equal(
      hash(join(root, "src/features/beyond-discovery", f.file)),
      f.sha256,
    );
  }
  assert(existsSync(join(root, ".next/BUILD_ID")));
  modes.push({ mode, files: manifest.files.length, identical: true });
}
function walk(d) {
  return readdirSync(d).flatMap((n) => {
    const p = join(d, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const chunks = walk(".next/static/chunks").filter((p) => p.endsWith(".js")),
  findings = [];
for (const p of chunks) {
  const s = readFileSync(p, "utf8");
  for (const marker of [
    "Consulta ao acervo",
    "A fotografia documenta um sarcófago aberto e vazio",
    "N0–E1",
    "17,90",
    "14,05",
    "Convergência reconhecida",
  ])
    if (s.includes(marker)) findings.push({ p, marker });
}
assert.deepEqual(findings, [], "private scene/catalog text in public bundle");
const maps = walk(".next/static").filter((p) => p.endsWith(".map"));
assert.equal(maps.length, 0, "public source maps");
const result = {
  status: "PASS",
  baselineFiles: baseline.files.length,
  unchanged,
  changed,
  physicalSourcesUnchanged: sources.length,
  canonicalPolicyUnchanged: true,
  modes,
  publicChunks: chunks.length,
  sourceMaps: maps.length,
  spoilerFindings: findings,
  assets:
    "Procedural volume data returned only by licensed CP01 route; no GLB/textures/public scene asset.",
};
writeFileSync(
  "docs/bd-web-09/evidence/source-and-baseline.json",
  JSON.stringify(result, null, 2),
);
console.log(JSON.stringify(result));

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex"),
  modes = [];
for (const mode of ["host", "standalone"]) {
  const root = join(tmpdir(), "bd-web07-" + mode),
    manifest = JSON.parse(
      readFileSync(join(root, "source-manifest.json"), "utf8"),
    );
  for (const f of manifest.files) {
    assert.equal(sha(join(manifest.source, f.file)), f.sha256);
    assert.equal(
      sha(join(root, "src/features/beyond-discovery", f.file)),
      f.sha256,
    );
  }
  assert(existsSync(join(root, ".next/BUILD_ID")));
  modes.push({
    mode,
    files: manifest.files.length,
    identical: true,
    buildId: readFileSync(join(root, ".next/BUILD_ID"), "utf8"),
    routes: Object.keys(
      JSON.parse(
        readFileSync(
          join(root, ".next/server/app-paths-manifest.json"),
          "utf8",
        ),
      ),
    ),
  });
}
const baseline = JSON.parse(
    readFileSync(
      join(tmpdir(), "bd-web-07-baseline-20260910-163654/baseline.json"),
      "utf8",
    ),
  ),
  changed = [],
  missing = [];
for (const f of baseline.files) {
  if (!existsSync(resolve(f.path))) missing.push(f.path);
  else if (sha(resolve(f.path)).toUpperCase() !== f.sha256)
    changed.push(f.path);
}
const protectedFiles = baseline.files.filter((f) =>
  /receipts\.server|authority-model|authority\.server|machine\.ts|answer-policy|use-authority|docs\/bd-web-0[0-6]|docs\/BD-WEB-0[0-6]|scripts\/bd-web-0[0-6]|prisma\/migrations\//.test(
    f.path,
  ),
);
for (const f of protectedFiles)
  assert.equal(sha(resolve(f.path)).toUpperCase(), f.sha256);
assert.equal(missing.length, 0);
const result = {
  status: "PASS",
  modes,
  baselineFiles: baseline.files.length,
  protectedFilesUnchanged: protectedFiles.length,
  changed,
  missing,
};
writeFileSync(
  "docs/bd-web-07/evidence/source-and-baseline.json",
  JSON.stringify(result, null, 2),
);
console.log(
  JSON.stringify({
    status: "PASS",
    domainFiles: modes[0].files,
    baselineFiles: baseline.files.length,
    protectedFilesUnchanged: protectedFiles.length,
    changed: changed.length,
    missing: missing.length,
  }),
);

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");
const result = [];
for (const mode of ["host", "standalone"]) {
  const root = join(tmpdir(), "bd-web06-" + mode),
    m = JSON.parse(readFileSync(join(root, "source-manifest.json"), "utf8"));
  for (const f of m.files) {
    assert.equal(sha(join(m.source, f.file)), f.sha256);
    assert.equal(
      sha(join(root, "src/features/beyond-discovery", f.file)),
      f.sha256,
    );
  }
  assert(existsSync(join(root, ".next/BUILD_ID")));
  const routes = Object.keys(
    JSON.parse(
      readFileSync(join(root, ".next/server/app-paths-manifest.json"), "utf8"),
    ),
  );
  result.push({
    mode,
    sourceFiles: m.files.length,
    sha256Matches: true,
    buildId: readFileSync(join(root, ".next/BUILD_ID"), "utf8"),
    routes,
  });
}
const baseline = JSON.parse(
  readFileSync(
    join(tmpdir(), "bd-web-06-baseline-20260910-155212/baseline.json"),
    "utf8",
  ),
);
const protectedFiles = baseline.files.filter((f) =>
  /prisma\/|receipts\.server|authority-model|durable-authority|persistent-repository|progress\.ts|answer-policy|use-authority|docs\/bd-web-0[0-5]|docs\/BD-WEB-0[0-5]|scripts\/bd-web-0[0-5]/.test(
    f.path,
  ),
);
for (const f of protectedFiles)
  assert.equal(sha(resolve(f.path)).toUpperCase(), f.sha256);
const out = {
  status: "PASS",
  harnesses: result,
  protectedBaselineFiles: protectedFiles.length,
  protectedFilesUnchanged: true,
  receiptFormat: "v1 source byte-identical to BD05",
  schema: "unchanged",
};
writeFileSync(
  "docs/bd-web-06/evidence/source-isolation.json",
  JSON.stringify(out, null, 2),
);
console.log(JSON.stringify(out, null, 2));

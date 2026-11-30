import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url);
const privateRoot = join(process.env.LOCALAPPDATA, "BD-Web04-Postgres");
const r = JSON.parse(await readFile(join(privateRoot, "runtime.json"), "utf8"));
const u = new URL(r.DATABASE_URL);
assert.equal(u.hostname, "127.0.0.1");
assert.equal(u.pathname, "/bd_web04_test");
const pt = JSON.parse(
  await readFile(join(privateRoot, "playtest-runtime.json"), "utf8"),
);
const env = {
  ...process.env,
  BD_PLAYTEST_SECRET: pt.secret,
  DATABASE_URL: r.DATABASE_URL,
  BD_DATABASE_URL: "",
  BD_TEST_DATABASE_URL: r.DATABASE_URL,
  BD_PROGRESS_SECRET: r.BD_PROGRESS_SECRET,
  BD_RUNTIME_ENV: "isolated-test",
  BD_PROGRESS_REPOSITORY: "postgres",
  BD_TEST_LEGACY_ENTITLEMENT: "",
  BD_PLAYWRIGHT_MODULE:
    "C:/Users/giova/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright",
};
const out = "docs/bd-web-09r-r2/evidence";
await mkdir(out, { recursive: true });
const results =
  process.argv.length > 2
    ? JSON.parse(
        await readFile(join(out, "regression-run.json"), "utf8").catch(
          () => "[]",
        ),
      )
    : [];
const tasks = [
  [
    "test",
    [
      join(require.resolve("vitest/package.json"), "..", "vitest.mjs"),
      "run",
      "--testTimeout=15000",
    ],
  ],
  [
    "integration",
    [
      join(require.resolve("vitest/package.json"), "..", "vitest.mjs"),
      "run",
      "tests/integration",
      "--testTimeout=15000",
    ],
  ],
  ["scene-host", ["scripts/bd-web-09r-r2-browser-check.mjs", "host"]],
  [
    "scene-standalone",
    ["scripts/bd-web-09r-r2-browser-check.mjs", "standalone"],
  ],
  ["guidance", ["scripts/bd-web-09r-r2-guidance-check.mjs"]],
  ["account", ["scripts/bd-web-09r-r2-account-browser-check.mjs"]],
  ["security", ["scripts/bd-web-09r-r2-security-check.mjs"]],
  ...["browser", "hardening", "restart", "migration"].map((k) => [
    "regression-" + k,
    ["scripts/bd-web-09r-r2-regression-check.mjs", k],
  ]),
  ["playtest", ["scripts/bd-web-09r-r2-playtest-check.mjs"]],
  ["maintenance", ["scripts/bd-web-09r-r2-maintenance-check.mjs"]],
  ...["test", "restore", "preview"].flatMap((database) => [
    [
      "integrity-" + database,
      ["scripts/bd-web-04-audit.mjs", "audit"],
      {
        DATABASE_URL: r.DATABASE_URL.replace(
          "/bd_web04_test",
          "/bd_web04_" + database,
        ),
        BD_AUDIT_OUTPUT: out + "/integrity-" + database + ".json",
      },
    ],
    [
      "health-" + database,
      ["scripts/bd-web-04-audit.mjs", "health"],
      {
        DATABASE_URL: r.DATABASE_URL.replace(
          "/bd_web04_test",
          "/bd_web04_" + database,
        ),
        BD_AUDIT_OUTPUT: out + "/health-" + database + ".json",
      },
    ],
    [
      "account-integrity-" + database,
      ["scripts/bd-web-09r-r2-account-audit.mjs"],
      {
        DATABASE_URL: r.DATABASE_URL.replace(
          "/bd_web04_test",
          "/bd_web04_" + database,
        ),
      },
    ],
  ]),
];
const selected = process.argv.slice(2);
for (const [name, args, extra] of tasks) {
  if (selected.length && !selected.includes(name)) continue;
  const start = Date.now();
  const stream = createWriteStream(join(out, name + ".log"));
  const child = spawn(process.execPath, args, {
    env: { ...env, ...extra },
    windowsHide: true,
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout.pipe(stream, { end: false });
  child.stderr.pipe(stream, { end: false });
  const [code] = await once(child, "exit");
  stream.end();
  const previous = results.findIndex((r) => r.name === name);
  if (previous >= 0) results.splice(previous, 1);
  results.push({
    name,
    status: code === 0 ? "PASS" : "FAIL",
    exitCode: code,
    elapsedMs: Date.now() - start,
  });
  await writeFile(
    join(out, "regression-run.json"),
    JSON.stringify(results, null, 2),
  );
  console.log(name + ": " + (code === 0 ? "PASS" : "FAIL"));
}
if (results.some((r) => r.status !== "PASS")) process.exitCode = 1;

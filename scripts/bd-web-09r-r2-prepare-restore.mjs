import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url),
  { Client } = require("pg");
const runtime = JSON.parse(
  await readFile(
    join(process.env.LOCALAPPDATA, "BD-Web04-Postgres/runtime.json"),
    "utf8",
  ),
);
const url = new URL(runtime.DATABASE_URL);
assert.equal(url.hostname, "127.0.0.1");
assert.equal(url.pathname, "/bd_web04_test");
const admin = new Client({ connectionString: url.href });
await admin.connect();
const name = "bd_web09r_r2_restore_20260911";
const exists = (
  await admin.query("select 1 from pg_database where datname=$1", [name])
).rowCount;
if (!exists) await admin.query("CREATE DATABASE bd_web09r_r2_restore_20260911");
await admin.end();
url.pathname = "/" + name;
const proc = spawn(
  process.execPath,
  [require.resolve("prisma/build/index.js"), "migrate", "deploy"],
  {
    windowsHide: true,
    env: {
      ...process.env,
      DATABASE_URL: url.href,
      BD_DATABASE_URL: "",
      BD_RUNTIME_ENV: "isolated-test",
    },
    stdio: "inherit",
  },
);
const [code] = await once(proc, "exit");
assert.equal(code, 0);
console.log("R1 isolated restore schema ready; other databases untouched.");

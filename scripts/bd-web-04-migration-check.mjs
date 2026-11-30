import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url),
  { Client } = require("pg");
const client = new Client({ connectionString: process.env.DATABASE_URL });
try {
  await client.connect();
  await client.query("BEGIN READ ONLY");
  const applied = (
    await client.query(
      'SELECT migration_name,checksum,finished_at,rolled_back_at FROM "_prisma_migrations"',
    )
  ).rows;
  const dirs = (
    await readdir(resolve("prisma/migrations"), { withFileTypes: true })
  ).filter((x) => x.isDirectory());
  for (const dir of dirs) {
    const sql = await readFile(
      resolve("prisma/migrations", dir.name, "migration.sql"),
    );
    const checksum = createHash("sha256").update(sql).digest("hex");
    const rows = applied.filter(
      (x) => x.migration_name === dir.name && !x.rolled_back_at,
    );
    assert.equal(rows.length, 1);
    assert(rows[0].finished_at);
    assert.equal(rows[0].checksum, checksum, "Migration checksum mismatch");
  }
  const constraints = (
    await client.query(
      "SELECT conname FROM pg_constraint WHERE conname LIKE 'bd_%' AND convalidated",
    )
  ).rows.map((x) => x.conname);
  for (const name of [
    "bd_session_invariants",
    "bd_epoch_invariants",
    "bd_receipt_invariants",
    "bd_operation_invariants",
  ])
    assert(constraints.includes(name));
  const indexes = (
    await client.query(
      "SELECT indexname FROM pg_indexes WHERE schemaname='public' AND tablename LIKE 'Bd%'",
    )
  ).rows.map((x) => x.indexname);
  for (const name of [
    "BdExpeditionSession_tokenHash_key",
    "BdProgressReceipt_sessionId_epoch_sequence_key",
    "BdIdempotencyRecord_pkey",
    "bd_one_active_epoch",
  ])
    assert(indexes.includes(name));
  await client.query("COMMIT");
  const result = {
    date: new Date().toISOString(),
    mode: "read-only",
    status: "PASS",
    migrations: dirs.length,
    checksums: "match",
    constraints: constraints.length,
    requiredIndexes: "present",
    database: new URL(process.env.DATABASE_URL).pathname.slice(1),
    schema: "public",
  };
  await mkdir(resolve("docs/bd-web-04/evidence"), { recursive: true });
  await writeFile(
    resolve("docs/bd-web-04/evidence/migration-results.json"),
    JSON.stringify(result, null, 2),
  );
  console.log(JSON.stringify(result, null, 2));
} catch {
  console.error("Migration validation FAIL");
  process.exitCode = 1;
} finally {
  await client.end();
}

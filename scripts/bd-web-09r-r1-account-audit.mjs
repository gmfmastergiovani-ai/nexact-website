import { createRequire } from "node:module";
import { writeFile, mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url),
  { Client } = require("pg");
const u = new URL(process.env.DATABASE_URL);
assert.equal(u.hostname, "127.0.0.1");
assert(
  ["/bd_web04_test", "/bd_web04_restore", "/bd_web04_preview"].includes(
    u.pathname,
  ),
);
const client = new Client({ connectionString: u.href });
await client.connect();
try {
  await client.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
  const issues = [];
  const check = async (name, sql, params = []) => {
    if (Number((await client.query(sql, params)).rows[0].n) !== 0)
      issues.push(name);
  };
  await check(
    "activation-license mismatch",
    `SELECT count(*) n FROM "BdActivationCode" c LEFT JOIN "BdExpeditionLicense" l ON l."activationCodeId"=c.id WHERE (c.status='REDEEMED' AND (l.id IS NULL OR l."accountId"<>c."redeemedByAccountId" OR l."expeditionId"<>c."expeditionId")) OR (c.status<>'REDEEMED' AND l.id IS NOT NULL)`,
  );
  await check(
    "active unverified account",
    `SELECT count(*) n FROM "BdAccount" WHERE status='ACTIVE' AND "emailVerifiedAt" IS NULL`,
  );
  await check(
    "password verifier format",
    'SELECT count(*) n FROM "BdAccount" WHERE "passwordHash" !~ $1',
    ["^bd-scrypt-v1\\$32768\\$8\\$3\\$[a-f0-9]{32}\\$[a-f0-9]{128}$"],
  );
  const counts = {};
  for (const table of [
    "BdAccount",
    "BdAccountSession",
    "BdAccountToken",
    "BdActivationBatch",
    "BdActivationCode",
    "BdExpeditionLicense",
    "BdAccountAudit",
  ])
    counts[table] = Number(
      (await client.query('SELECT count(*) n FROM "' + table + '"')).rows[0].n,
    );
  await client.query("COMMIT");
  const result = {
    status: issues.length ? "FAIL" : "PASS",
    mode: "read-only",
    database: u.pathname.slice(1),
    counts,
    issues,
  };
  await mkdir("docs/bd-web-09r-r1/evidence", { recursive: true });
  await writeFile(
    "docs/bd-web-09r-r1/evidence/accounts-integrity-" +
      u.pathname.slice(1) +
      ".json",
    JSON.stringify(result, null, 2),
  );
  console.log(JSON.stringify(result, null, 2));
  assert.equal(issues.length, 0);
} finally {
  await client.end();
}

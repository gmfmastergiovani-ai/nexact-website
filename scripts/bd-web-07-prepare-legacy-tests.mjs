import { createRequire } from "node:module";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url),
  { Client } = require("pg");
const u = new URL(process.env.DATABASE_URL);
assert.equal(u.hostname, "127.0.0.1");
assert.equal(u.port, "55432");
assert.equal(u.pathname, "/bd_web04_test");
for (const name of ["bd_web04_test", "bd_web04_restore"]) {
  const target = new URL(u);
  target.pathname = "/" + name;
  const client = new Client({ connectionString: target.href });
  await client.connect();
  try {
    const r = await client.query('DELETE FROM "BdExpeditionSession"');
    console.log(
      JSON.stringify({
        database: name,
        isolatedProgressFixturesRemoved: r.rowCount,
      }),
    );
  } finally {
    await client.end();
  }
}

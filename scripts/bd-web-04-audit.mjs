import { writeFile } from "node:fs/promises";
import { loadProgressTools } from "./bd-web-04-runtime.mjs";
const {
  progressDatabase,
  progressHealth,
  auditProgress,
  PersistentProgressRepository,
} = loadProgressTools();
const mode = process.argv[2] ?? "audit";
let db;
try {
  if (
    !process.env.BD_PROGRESS_SECRET ||
    process.env.BD_PROGRESS_SECRET.length < 32
  )
    throw new Error("configuration");
  db = progressDatabase();
  let result;
  if (mode === "audit")
    result = await auditProgress(db, process.env.BD_PROGRESS_SECRET);
  else if (mode === "health")
    result = await progressHealth(db, process.env.BD_PROGRESS_SECRET);
  else if (mode === "retention" || mode === "retention-apply")
    result = await new PersistentProgressRepository(db).retention(
      mode === "retention-apply",
    );
  else throw new Error("mode");
  const text = JSON.stringify(
    { date: new Date().toISOString(), ...result },
    null,
    2,
  );
  if (process.env.BD_AUDIT_OUTPUT)
    await writeFile(process.env.BD_AUDIT_OUTPUT, text);
  console.log(text);
  if (result.ok === false) process.exitCode = 1;
} catch {
  console.error(
    JSON.stringify({ ok: false, code: "progress_diagnostic_unavailable" }),
  );
  process.exitCode = 1;
} finally {
  await db?.$disconnect();
}

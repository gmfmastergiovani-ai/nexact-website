import { readFile } from "node:fs/promises";
import { loadPlaytestTools, args } from "./bd-web-09r-runtime.mjs";
const { progressDatabase, playtestEnabled, humanReview } = loadPlaytestTools(),
  a = args();
if (
  !playtestEnabled() ||
  a["human-review"] !== true ||
  typeof a.session !== "string" ||
  !a.input
)
  throw Error(
    "Authorized moderator, --human-review, --session=UUID and --input=private.json required",
  );
const db = progressDatabase();
try {
  await humanReview(
    db,
    a.session,
    JSON.parse(await readFile(a.input, "utf8")),
    true,
  );
  console.log(JSON.stringify({ status: "SAVED", humanDecision: true }));
} finally {
  await db.$disconnect();
}

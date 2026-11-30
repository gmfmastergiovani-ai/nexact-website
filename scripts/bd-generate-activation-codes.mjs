import { open, mkdir } from "node:fs/promises";
import { resolve, relative, dirname, isAbsolute } from "node:path";
import { loadAccountTools } from "./bd-web-07-runtime.mjs";
const args = Object.fromEntries(
  process.argv.slice(2).map((v) => {
    const at = v.indexOf("=");
    return [v.slice(0, at), v.slice(at + 1)];
  }),
);
const out = args["--output"];
if (!out || !isAbsolute(out))
  throw Error("Provide an absolute --output outside the repository");
const rel = relative(process.cwd(), resolve(out));
if (!rel.startsWith("..") && !isAbsolute(rel))
  throw Error("Activation output must not be stored in Git or public assets");
const { AccountService, progressDatabase, emailProvider } = loadAccountTools(),
  db = progressDatabase();
let file;
try {
  await mkdir(dirname(out), { recursive: true, mode: 0o700 });
  file = await open(out, "wx", 0o600);
  const result = await new AccountService(db, emailProvider()).batch(
    args["--expedition"],
    Number(args["--quantity"]),
    args["--batch"],
    args["--test"] === "true",
  );
  await file.writeFile(
    JSON.stringify(
      {
        sensitive: true,
        namespace: args["--test"] === "true" ? "TEST" : "PRODUCTION",
        ...result,
      },
      null,
      2,
    ),
  );
  console.log(
    JSON.stringify({
      batchId: result.batchId,
      quantity: result.codes.length,
      output: out,
      warning:
        "Sensitive activation material. Restrict access; do not commit or publish.",
    }),
  );
} finally {
  await file?.close();
  await db.$disconnect();
}

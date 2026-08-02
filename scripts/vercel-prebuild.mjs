import { spawnSync } from "node:child_process";
import { join } from "node:path";

const prismaCli = join(
  process.cwd(),
  "node_modules",
  "prisma",
  "build",
  "index.js",
);

const runPrisma = (args) => {
  const result = spawnSync(process.execPath, [prismaCli, ...args], {
    encoding: "utf8",
    stdio: "inherit",
  });

  if (result.error) {
    console.error(result.error);
    process.exit(1);
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
};

runPrisma(["generate"]);

if (process.env.DATABASE_URL?.trim()) {
  runPrisma(["migrate", "deploy"]);
} else {
  console.info(
    "[prebuild] DATABASE_URL ausente; migrations de produção ignoradas.",
  );
}

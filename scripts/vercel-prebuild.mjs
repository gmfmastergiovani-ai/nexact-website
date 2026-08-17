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

const skipDatabaseMigrations =
  process.env.NEXACT_SKIP_DB_MIGRATIONS?.trim() === "1" ||
  process.env.VERCEL?.trim() === "1";

if (process.env.DATABASE_URL?.trim() && !skipDatabaseMigrations) {
  runPrisma(["migrate", "deploy"]);
} else {
  console.info(
    skipDatabaseMigrations
      ? "[prebuild] migrations ignoradas no ambiente de build; execute-as em uma etapa operacional dedicada."
      : "[prebuild] DATABASE_URL ausente; migrations de produção ignoradas.",
  );
}

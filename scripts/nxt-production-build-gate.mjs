import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const enabledValues = new Set(["1", "true", "yes", "on"]);
const nxtEnabled = enabledValues.has(
  (process.env.NXT_ENABLED ?? "").trim().toLowerCase(),
);

if (!nxtEnabled) {
  throw new Error(
    "NXT production build gate requires NXT_ENABLED=true so the production mode is verified.",
  );
}

const buildManifestPath = resolve(
  process.cwd(),
  ".next/server/app-paths-manifest.json",
);
const buildManifest = JSON.parse(await readFile(buildManifestPath, "utf8"));
const requiredRoutes = [
  "/tools/page",
  "/tools/[toolSlug]/page",
  "/tools/categoria/[categoria]/page",
];

for (const route of requiredRoutes) {
  if (!buildManifest[route]) {
    throw new Error(`NXT route missing from production build: ${route}`);
  }
  await access(resolve(process.cwd(), ".next/server", buildManifest[route]));
}

process.stdout.write(
  `NXT production build gate PASS (${requiredRoutes.length} compiled routes, NXT_ENABLED=true).\n`,
);

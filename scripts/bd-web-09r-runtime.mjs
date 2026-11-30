import { createRequire } from "node:module";
import "./bd-web-04-runtime.mjs";
const require = createRequire(import.meta.url);
export function loadPlaytestTools() {
  return {
    ...require("../src/features/beyond-discovery/playtest/service.server.ts"),
    ...require("../src/features/beyond-discovery/playtest/runtime.server.ts"),
    ...require("../src/features/beyond-discovery/playtest/review.server.ts"),
    ...require("../src/features/beyond-discovery/playtest/report.ts"),
    ...require("../src/features/beyond-discovery/database.server.ts"),
  };
}
export const args = () =>
  Object.fromEntries(
    process.argv.slice(2).map((a) => {
      const i = a.indexOf("=");
      return i < 0
        ? [a.replace(/^--/, ""), true]
        : [a.slice(2, i), a.slice(i + 1)];
    }),
  );

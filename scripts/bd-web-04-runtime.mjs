// Node-only maintenance harness. Uses the project's existing TypeScript compiler.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const ts = require("typescript");
require.extensions[".ts"] = (module, filename) => {
  // Next resolves this compile-time marker; this maintenance loader is Node-only.
  const source = readFileSync(filename, "utf8").replace(
    'import "server-only";',
    "",
  );
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  module._compile(outputText, filename);
};
export function loadProgressTools() {
  return {
    ...require("../src/features/beyond-discovery/database.server.ts"),
    ...require("../src/features/beyond-discovery/integrity.server.ts"),
    ...require("../src/features/beyond-discovery/persistent-repository.server.ts"),
    ...require("../src/features/beyond-discovery/durable-authority.server.ts"),
    ...require("../src/features/beyond-discovery/registry.ts"),
    ...require("../src/features/beyond-discovery/answer-policy.server.ts"),
  };
}

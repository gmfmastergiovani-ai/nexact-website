import { createRequire } from "node:module";
import "./bd-web-04-runtime.mjs";
const require = createRequire(import.meta.url);
export function loadAccountTools() {
  return {
    ...require("../src/features/beyond-discovery/account/service.server.ts"),
    ...require("../src/features/beyond-discovery/account/crypto.server.ts"),
    ...require("../src/features/beyond-discovery/account/runtime.server.ts"),
    ...require("../src/features/beyond-discovery/account/email.server.ts"),
    ...require("../src/features/beyond-discovery/database.server.ts"),
  };
}

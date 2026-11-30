import { runGuidance } from "./bd-web-09r-browser-common.mjs";
await runGuidance({ mode: "host" });
await runGuidance({ mode: "standalone" });
await runGuidance({ mode: "host", noHints: true, widths: [390] });

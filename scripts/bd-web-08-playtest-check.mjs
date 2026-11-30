import { runGuidance } from "./bd-web-08-browser-common.mjs";
await runGuidance({ mode: "host", playtest: true, widths: [390] });
await runGuidance({ mode: "standalone", playtest: true, widths: [1440] });

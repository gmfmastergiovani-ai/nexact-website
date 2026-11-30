import { runGuidance } from "./bd-web-09r-r2-browser-common.mjs";
await runGuidance({ mode: "host", playtest: true, widths: [390] });
await runGuidance({ mode: "standalone", playtest: true, widths: [1440] });

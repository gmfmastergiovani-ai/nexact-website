import fs from "node:fs";
import { createRequire } from "node:module";
import "./bd-web-04-runtime.mjs";
const require = createRequire(import.meta.url),
  out = "docs/bd-web-09r-r2";
const config = JSON.parse(
  fs.readFileSync("docs/bd-web-09r/evidence/before/scene.json"),
);
config.interior =
  require("../src/features/beyond-discovery/site17/interior.server.ts").site17Interior(
    config,
  );
const {
  surfaceFaces,
} = require("../src/features/beyond-discovery/site17/surface-geometry.ts");
const faces = surfaceFaces(config);
const entries = [
  ...config.volumes
    .filter((v) => v.material === "stone" || v.material === "dark")
    .map((v) => ({
      id: "macro-" + v.id,
      parentSurface: v.id,
      source: v.source === "D09" ? "D09" : "D07/D08/D09 general stone",
      classification: "NEUTRAL_RECONSTRUCTION",
      method: "inset rounded solid with bounded irregular wear",
      maxDepthApproxVisual: v.source === "D09" ? 0.026 : 0.01,
      playerVisible: "INTERIOR",
      qualityProfiles: ["LOW", "STANDARD", "HIGH"],
      notes:
        "Graphics parameter, NOT archaeological depth; horizontal envelope and original structural module unchanged",
    })),
  ...config.interior.envelope.map((e) => ({
    id: "macro-" + e.id,
    parentSurface: e.id,
    source: e.source,
    classification: e.classification,
    method: "same R1 envelope with inset wear",
    maxDepthApproxVisual: 0.01,
    playerVisible: "INTERIOR",
    qualityProfiles: ["LOW", "STANDARD", "HIGH"],
    notes: "No additional architecture",
  })),
  ...faces.map((f) => ({
    id: "relief-" + f.id,
    parentSurface: f.parentSurface,
    source: "D07/D08/D09 via " + f.asset,
    classification: "PHOTO_DERIVED_RELIEF_APPROXIMATION",
    method:
      "bounded de-lit height proxy, quality-dependent shallow mesh and bump response on full architectural face",
    maxDepthApproxVisual: 0.018,
    playerVisible: "INTERIOR",
    qualityProfiles: ["LOW", "STANDARD", "HIGH"],
    notes:
      "Not metric depth. One original source region once; no completed/mirrored/repeated inscriptions.",
  })),
];
fs.writeFileSync(
  out + "/evidence/surface-geometry-manifest.json",
  JSON.stringify(entries, null, 2),
);
fs.writeFileSync(
  out + "/SURFACE-GEOMETRY-MANIFEST.md",
  "# Surface geometry R2\n\nEvery maxDepthApproxVisual below is an internal graphics parameter, never an archaeological measurement. Frozen structural and R1 envelope data preserved.\n\n| id | parentSurface | source | classification | method | maxDepthApproxVisual | playerVisible | qualityProfiles | notes |\n|---|---|---|---|---|---:|---|---|---|\n" +
    entries
      .map(
        (e) =>
          "| " +
          Object.values(e)
            .map((v) => (Array.isArray(v) ? v.join(", ") : v))
            .join(" | ") +
          " |",
      )
      .join("\n") +
    "\n",
);
const m = JSON.parse(fs.readFileSync(out + "/evidence/material-manifest.json"));
fs.writeFileSync(
  out + "/MATERIAL-ASSET-MANIFEST-R2.md",
  "# Material asset manifest R2\n\nFamily: weathered-limestone. Continuous world-space macro color and roughness; neutral procedural micro-normal. Contact darkening is shader-based, with existing coffin contact AO preserved. No documentary albedo plane in Interior. All original 102 assets retained byte-identical; Archive still uses original 21 p variants.\n\n24 protected packed WebP variants: R bounded height proxy, G localized tonal detail, B support mask. Geometry and bump derive from R. No direct inspection/download UI. Same account/license/CP01, private/no-store, Vary Cookie, nosniff route. The low-frequency illumination subtraction and tanh clamp are approximate, not calibrated depth recovery.\n\n| Region | Source | Bytes all qualities | Classification |\n|---|---|---:|---|\n" +
    m
      .map(
        (a) =>
          "| " +
          a.assetId +
          " | " +
          a.sourceDocument +
          " | " +
          a.outputs.reduce((n, o) => n + o.bytes, 0) +
          " | " +
          a.classification +
          " |",
      )
      .join("\n") +
    "\n\nFull channels, quads, exact bytes and SHA-256: evidence/material-manifest.json. Historical decisions per file: evidence/panel-audit.json. KTX2 not implemented: decoded cost measured by profile; no 4K assets.\n",
);
fs.writeFileSync(
  out + "/SITE17-ARCHAEOLOGICAL-SURFACE-REVIEW.md",
  "# SITE17_ARCHAEOLOGICAL_SURFACE_REVIEW\n\nStatus: NOT_TESTED. Reserved for real owner review. Historical physical and visual human gates remain unchanged.\n\n## Surfaces\nWalls continuous? Photo rectangles identifiable? Stone convincing? Natural microdetail? Visible repetition?\n\n## Relief\nDepth? Still printed? Convincing light response?\n\n## Sarcophagus\nVolumetric? Still boxes? Integrated front? Convincing rim and floor contact?\n\n## Environment\nStill a model? Archaeological interior? D07/D08/D09 recognizable?\n\n## Performance\nMobile acceptable? Desktop acceptable?\n\n## Decision\nPending human evaluation: PASS / PASS_WITH_OBSERVATION / FAIL.\n\nObservations: technical visual gate failed; not a human decision.\n",
);
console.log(
  JSON.stringify({
    surfaceEntries: entries.length,
    reliefFaces: faces.length,
    materialRegions: m.length,
  }),
);

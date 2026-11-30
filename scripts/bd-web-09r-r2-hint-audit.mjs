import { createRequire } from "node:module";
import {
  readFileSync,
  writeFileSync,
  readdirSync,
  statSync,
  mkdirSync,
} from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import "./bd-web-04-runtime.mjs";
const require = createRequire(import.meta.url),
  { hintCopy } = require("../src/features/beyond-discovery/hints.server.ts");
const rows = [],
  violations = [];
for (const [id, entries] of Object.entries(hintCopy))
  for (const [item, index] of entries.map((e, i) => [e, i])) {
    const normalized = item.text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
    const words = normalized.replace(/[^a-z0-9]+/g, " ");
    if (
      (id === "01" && /\b1[.,]40?\b|16[.,]50/.test(normalized)) ||
      (id === "02" && /\bh\s*3\b/.test(words)) ||
      (id === "03" &&
        /converg|mesmo ponto|mesma relacao|ponto comum/.test(words))
    )
      violations.push({ id, level: index + 1 });
    rows.push({
      checkpoint: id,
      level: index + 1,
      text: item.text,
      documents: item.documents,
      concept: item.concept,
      spoilerRisk: ["LOW", "MODERATE", "STRONG_GUIDANCE"][index],
      remainingAction:
        id === "01"
          ? "Ler parcelas físicas, reconstruir dimensão e calcular diferença."
          : id === "02"
            ? "Alinhar materiais físicos e interpretar a direção impressa."
            : "Distinguir funções, excluir elemento e formular propriedade.",
    });
  }
const chunks = [];
function walk(dir) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p);
    else if (n.endsWith(".js")) chunks.push(p);
  }
}
walk(".next-r2/static/chunks");
for (const p of chunks) {
  const text = readFileSync(p, "utf8");
  for (const r of rows)
    if (text.includes(r.text))
      violations.push({ file: p, copy: r.checkpoint + ":" + r.level });
  if (/["'](?:1[.,]40?|16[.,]50|H-3|converg[eê]ncia)["']/i.test(text))
    violations.push({ file: p, canonicalLiteral: true });
}
mkdirSync("docs/bd-web-09", { recursive: true });
writeFileSync(
  "docs/bd-web-09r-r2/HINT-COPY-AUDIT.md",
  "# Hint Copy Audit\n\nMODERATOR / SPOILER-SENSITIVE. Copy lida diretamente do módulo servidor.\n\n| CP | Nível | Texto | Documentos | Conceito | Risco | Ação ainda necessária |\n|---|---|---|---|---|---|---|\n" +
    rows
      .map(
        (r) =>
          `| ${r.checkpoint} | ${r.level} | ${r.text} | ${r.documents} | ${r.concept} | ${r.spoilerRisk} | ${r.remainingAction} |`,
      )
      .join("\n") +
    "\n\nCP03 pode citar H-3, já liberado por CP02. Nenhuma pista revela a solução. Alto direcionamento é intencional, exige confirmação e mantém uma ação cognitiva/física do jogador.\n",
);
writeFileSync(
  "docs/bd-web-09r-r2/evidence/spoiler-audit.json",
  JSON.stringify(
    {
      status: violations.length ? "FAIL" : "PASS",
      hints: rows.length,
      clientChunks: chunks.length,
      violations,
      scope:
        "Exact hint copy and quoted canonical answer literals in public client chunks; browser separately checks authorized stages and HTML.",
    },
    null,
    2,
  ),
);
assert.equal(violations.length, 0);
console.log(
  JSON.stringify({
    status: "PASS",
    hints: rows.length,
    clientChunks: chunks.length,
  }),
);

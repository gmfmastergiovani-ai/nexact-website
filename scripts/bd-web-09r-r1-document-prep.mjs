import "./bd-web-04-runtime.mjs";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
  readdirSync,
} from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
const require = createRequire(import.meta.url),
  {
    site17Interior,
  } = require("../src/features/beyond-discovery/site17/interior.server.ts");
const base = JSON.parse(
  readFileSync("docs/bd-web-09r/evidence/before/scene.json", "utf8"),
);
const i = site17Interior(base),
  out = "docs/bd-web-09r-r1";
const wallRows = base.volumes
  .filter((v) => v.material === "stone" && v.source !== "D09")
  .map((v) => ({
    id: "W-" + v.id,
    room: v.id,
    kind: "full-wall-render",
    position: v.position,
    size: v.size,
    source: "D05; aparência D07/D08/D09",
    classification: "NEUTRAL_RECONSTRUCTION",
    layer: "INTERPRETATIVE_ENVELOPE",
    notes:
      "Mesmo volume estrutural 2,60 m; restauração de altura visual omitida no corte, sem mudar dados horizontais.",
  }));
const rows = [
  ...wallRows,
  ...i.envelope.map((e) => ({
    ...e,
    layer: "INTERPRETATIVE_ENVELOPE",
    notes:
      e.kind === "ceiling"
        ? "Cobertura plana neutra; sobreposição de 0,02 m só para evitar fresta de renderização. Altura/espessura interpretativas."
        : "Verga sobre interseção de vãos existentes, altura livre interpretativa 2,20 m; nenhuma porta criada.",
  })),
];
writeFileSync(
  out + "/evidence/architectural-envelope.json",
  JSON.stringify(rows, null, 2),
);
writeFileSync(
  out + "/ARCHITECTURAL-ENVELOPE-MANIFEST.md",
  `# Architectural envelope — R1\n\nD05 R5/D06 R4 permanecem autoridade métrica horizontal. A altura de 2,60 m não aparece como medida segura nas fontes e permanece convencional. O renderer interior mostra integralmente os volumes existentes; o Archive continua cortado em 1,55 m. O teto e as vergas são elementos separados, não mudanças escondidas na estrutura. Nenhuma inscrição ou ornamento foi acrescentado ao teto.\n\n| ID | Ambiente / volume | Tipo | Fonte | Classificação | Altura / extensão | Player-visible | Observação |\n|---|---|---|---|---|---|---|---|\n` +
    rows
      .map(
        (e) =>
          `| ${e.id} | ${e.room} | ${e.kind} | ${e.source} | ${e.classification} | centro ${e.position.join(", ")}; extensão ${e.size.join(" × ")} | Interior apenas | ${e.notes} |`,
      )
      .join("\n") +
    "\n\nValores internos para auditoria, não exibidos no controle do jogador. A câmara lateral permanece fechada, sem passagem ou estação inventada. O manifesto JSON acompanha esta tabela.\n",
);
const analysis = "docs/bd-web-09r/PHOTO-REFERENCE-ANALYSIS.md";
writeFileSync(
  analysis,
  readFileSync(analysis, "utf8") +
    `\n## R1 ADDENDUM — reauditoria dos originais em 11/09/2026\n\nAs sete fontes canônicas foram reabertas, os quatro PDFs renderizados novamente e D07/D08/D09 inspecionados diretamente dos PNGs originais. Nenhuma altura métrica está documentada. D07/D08 mostram superfícies superiores planas, juntas e vergas; D09 confirma continuidade parede/teto, cavidade aberta e iluminação pela frente. A composição não prova dimensões, profundidade de talha ou direção cardinal segura.\n\nR1 permite envelope neutro de 2,60 m (convenção anterior) e vergas somente nas conexões existentes. A vista em corte anterior permanece secundária. D07/D08 continuam com legendas oeste→leste em conflito com D05; a planta não foi girada, alongada ou realinhada.\n\nRecorte adicional D08: região frontal à esquerda da abertura, sem pixels de porta; aplicado apenas à face interna do segmento já existente. Recorte de pedra sem inscrições do teto D07 fornece somente microvariação neutra: contraste de macrofissuras suprimido para não reproduzir uma fissura como fato arquitetônico em outras superfícies. Normais derivados são aproximação visual de baixa amplitude. Máscaras suavizam limites; nenhum sinal é completado ou colocado no teto. Parede oeste e recinto lateral continuam neutros.\n`,
);
const matrix = "docs/bd-web-09/SITE17-3D-SOURCE-MATRIX.md";
writeFileSync(
  matrix,
  readFileSync(matrix, "utf8") +
    `\n## R1 ADDENDUM — envelope e integração interior\n\nVer ../bd-web-09r-r1/ARCHITECTURAL-ENVELOPE-MANIFEST.md e ../bd-web-09r-r1/evidence/asset-manifest.json. Altura convencional e cobertura plana: NEUTRAL_RECONSTRUCTION; vergas nos vãos existentes: SUPPORTED_INFERENCE; nenhum novo dado métrico. A classificação DOCUMENTED das pegadas horizontais anteriores continua válida.\n\n| Elemento | PHOTO REFERENCE / REGION | VISUAL CLASSIFICATION | Observação |\n|---|---|---|---|\n| Parede frontal da antecâmara | D08, quadrilátero q08 à esquerda da abertura | PHOTO-REFERENCED INTERPRETATION | Sem duplicar regiões anteriores ou inventar vão |\n| Microestrutura pétrea neutra | D07, teto sem sinais, q00 | NEUTRAL_RECONSTRUCTION / VISUAL APPROXIMATION | Macrocontraste suprimido, repetição de granulação sem sinais; não afirma fissuras reais |\n| Normal / roughness / máscaras | D07/D08/D09, mesmos recortes documentados | SURFACE_DETAIL / VISUAL APPROXIMATION | Sem profundidade métrica; feather irregular e contraste tonal normalizado |\n| Estações interiores | Pisos D05; observador convencional | NEUTRAL_RECONSTRUCTION | Três posições fixas; não são estações de levantamento nem destinos XR homologados |\n`,
);
writeFileSync(
  out + "/SITE17-IMMERSIVE-INTERIOR-REVIEW.md",
  `# SITE17_IMMERSIVE_INTERIOR_REVIEW\n\nStatus: **NOT_TESTED**. Revisão do proprietário ainda não realizada. Os gates humanos anteriores permanecem históricos; nenhuma inspeção técnica os substitui.\n\n## Reconhecimento\n\n- D07 reconhecível?\n- D08 reconhecível?\n- D09 reconhecível?\n\n## Imersão\n\n- Parece ambiente interior? Ainda parece maquete?\n- Cobertura, altura, passagens e escala visual convincentes?\n\n## Materialidade\n\n- Pedra convincente? Transições fotográficas visíveis?\n- Relevos planos? Sarcófago e piso convincentes?\n- Detritos convincentes?\n\n## Iluminação\n\n- Atmosfera coerente? Interior legível?\n- Luz excessiva ou escuro excessivo?\n\n## Interface\n\n- Interior agradável? Archive útil?\n- Troca de modos clara? Canvas suficientemente grande?\n- Controles excessivos?\n\n## Fairness\n\n- Algum elemento revela puzzle ou facilita indevidamente a solução?\n\n## Performance\n\n- Desktop e mobile aceitáveis? Troca de qualidade adequada?\n\n## Decisão\n\nPendente: PASS / PASS_WITH_OBSERVATION / FAIL.\n\nObservações: aguardando avaliação real do proprietário.\n`,
);
const comparisons = out + "/evidence/visual-comparison";
mkdirSync(comparisons, { recursive: true });
for (const id of ["D07", "D08", "D09"]) {
  copyFileSync(
    "docs/bd-web-09r/evidence/photo-match/" + id + "_BASELINE_MATCH.png",
    comparisons + "/" + id + "_BD09.png",
  );
  copyFileSync(
    "docs/bd-web-09r/evidence/photo-match/" + id + "_3D_MATCH.png",
    comparisons + "/" + id + "_BD09R.png",
  );
  const sources = JSON.parse(
    readFileSync(out + "/evidence/source-files.json", "utf8"),
  );
  copyFileSync(
    sources.find((s) => s.id === id).path,
    out + "/evidence/photo-match/" + id + "_REFERENCE.png",
  );
}
// Check every cloned helper exists; no broad fallback to historical output directories.
const missing = [];
for (const file of readdirSync("scripts").filter(
  (n) => n.startsWith("bd-web-09r-r1-") && n.endsWith(".mjs"),
)) {
  const s = readFileSync(join("scripts", file), "utf8");
  for (const [, rel] of s.matchAll(
    /from ["']\.\/(bd-web-09r-r1-[^"']+)["']/g,
  )) {
    try {
      readFileSync(join("scripts", rel));
    } catch {
      missing.push({ file, rel });
    }
  }
}
console.log(
  JSON.stringify({
    envelopeElements: rows.length,
    stations: i.stations.map((s) => s.id),
    missingHelpers: missing,
  }),
);

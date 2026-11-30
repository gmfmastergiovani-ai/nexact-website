import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
const out = "docs/bd-web-09r-r2",
  ev = out + "/evidence";
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const baseline = read(ev + "/baseline-location.json"),
  previews = read(ev + "/preview/results.json"),
  privatePerf = read(ev + "/performance-capture/profiles.json"),
  photo = read(ev + "/photo-match/results.json");
const mainChunks = fs
  .readdirSync(".next-r2/static/chunks", { recursive: true })
  .filter((x) => x.endsWith(".js"))
  .map((x) => ({
    file: x,
    b: fs.readFileSync(path.join(".next-r2/static/chunks", x)),
  }))
  .filter((x) => x.b.includes("THREE.WebGLRenderer"))
  .map((x) => ({
    file: x.file,
    bytes: x.b.length,
    gzipBytes: zlib.gzipSync(x.b).length,
  }));
const performance = {
  environment:
    "Local Edge headless + SwiftShader; emulated viewports; PHYSICAL_DEVICE_PERFORMANCE=NOT_TESTED",
  profileMeasurements: privatePerf.profiles.map((p) => ({
    ...p,
    profile: p.fidelity,
    shadowMaps: p.fidelity === "LOW" ? 0 : 1,
    shadowSize:
      p.fidelity === "LOW" ? 0 : p.fidelity === "STANDARD" ? 1024 : 2048,
    textureAndShadowEstimate:
      p.gpuTextureMipEstimate +
      (p.fidelity === "LOW" ? 0 : p.fidelity === "STANDARD" ? 1024 : 2048) **
        2 *
        8,
  })),
  scenePayload: privatePerf.scenePayloadBytes,
  runtimeChunk: mainChunks,
  player: previews,
  allPrivateViews: photo.results,
  history: {
    BD09: {
      triangles: 2904,
      drawCalls: 7,
      textureMemory: 65536,
      download: 0,
      runtimeGzip: 138431,
      scenePayload: 6219,
    },
    BD09R: read("docs/bd-web-09r/evidence/performance.json"),
    R1: read("docs/bd-web-09r-r1/evidence/performance-r1.json"),
  },
  limitations: [
    "Active materials/textures counted by traverseVisible in private harness; viewport dataset materialCount/textureCount are estimates and not authoritative.",
    "GPU texture estimate = decoded active RGBA *4/3 plus shadow maps; not browser process/driver allocation.",
    "initMs is runtime mount timing. detailReadyMs/reliefReadyMs use the surface loader clock; do not subtract these across clocks. finalReadyMs measures profile selection until composite is ready.",
    "No idle render loop; RAF cadence is not physical rendering or stereo throughput certification.",
  ],
};
fs.writeFileSync(
  ev + "/performance-r2.json",
  JSON.stringify(performance, null, 2),
);
fs.mkdirSync(ev + "/visual-comparison", { recursive: true });
const copies = [];
function copy(from, to) {
  if (!fs.existsSync(from)) {
    copies.push({ from, to, status: "NOT_AVAILABLE" });
    return;
  }
  fs.copyFileSync(from, ev + "/visual-comparison/" + to);
  copies.push({ from, to, status: "COPIED_UNEDITED" });
}
for (const id of ["D07", "D08", "D09"]) {
  for (const version of ["BD09", "BD09R", "R1"])
    copy(
      "docs/bd-web-09r-r1/evidence/visual-comparison/" +
        id +
        "_" +
        version +
        ".png",
      id + "_" + version + ".png",
    );
  copy(ev + "/photo-match/" + id + "_R2_SURFACE.png", id + "_R2.png");
  copy(
    "docs/bd-web-09r-r1/evidence/photo-match/" + id + "_REFERENCE.png",
    id + "_REFERENCE.png",
  );
}
copy("docs/bd-web-09r/evidence/before/general.png", "GENERAL_BD09.png");
copy("docs/bd-web-09r/evidence/preview/1440-general.png", "GENERAL_BD09R.png");
copy(
  "docs/bd-web-09r-r1/evidence/preview/1440-interior-entrance.png",
  "GENERAL_R1.png",
);
copy(ev + "/preview/1440-interior-entrance.png", "GENERAL_R2.png");
copy(
  "docs/bd-web-09r/evidence/photo-match/D09_BASELINE_MATCH.png",
  "SARCOPHAGUS_BD09_CONTEXT.png",
);
copy(
  "docs/bd-web-09r/evidence/preview/1440-sarcophagus.png",
  "SARCOPHAGUS_BD09R.png",
);
copy(
  "docs/bd-web-09r-r1/evidence/preview/1440-interior-sarcophagus.png",
  "SARCOPHAGUS_R1.png",
);
copy(
  ev + "/photo-match/CLOSEUP-SARCOPHAGUS_R2_SURFACE.png",
  "SARCOPHAGUS_R2.png",
);
for (const version of ["BD09", "BD09R", "R1"])
  copy(
    "docs/bd-web-09r-r1/evidence/visual-comparison/D08_" + version + ".png",
    "WALL_" + version + "_CONTEXT.png",
  );
copy(
  ev + "/photo-match/CLOSEUP-D08-WALL_R2_SURFACE.png",
  "WALL_R2_CLOSEUP.png",
);
fs.writeFileSync(
  ev + "/visual-comparison/index.json",
  JSON.stringify(
    {
      copies,
      note: "Historical views copied without retouching. Older versions do not have equivalent 1–2m close-ups; context captures explicitly labelled, no fabricated historical evidence.",
    },
    null,
    2,
  ),
);
const shots = {
  A: "preview/1440-interior-entrance.png",
  B: "preview/1440-interior-antechamber.png",
  C: "preview/1440-interior-burial.png",
  D: "preview/1440-interior-sarcophagus.png",
  E: "photo-match/CLOSEUP-D07-WALL_R2_SURFACE.png",
  F: "photo-match/CLOSEUP-D08-WALL_R2_SURFACE.png",
  G: "photo-match/CLOSEUP-D09-WALL_R2_SURFACE.png",
  H: "photo-match/CLOSEUP-WALL-FLOOR_R2_SURFACE.png",
  I: "photo-match/CLOSEUP-WALL-CEILING_R2_SURFACE.png",
  J: "preview/1440-archive-general.png",
  K: "preview/390-LOW-interior.png",
  L: "preview/1440-STANDARD-interior.png",
  M: "preview/1440-HIGH-interior.png",
  N: "photo-match/B-BASE-MACRO_R2_SURFACE.png",
  O: "photo-match/C-PHOTO-DETAIL-OFF_R2_SURFACE.png",
  P: "photo-match/RELIEF-LIGHT-TEST_R2_SURFACE.png",
};
for (const f of Object.values(shots))
  if (!fs.existsSync(ev + "/" + f)) throw Error("Missing " + f);
fs.writeFileSync(ev + "/screenshots.json", JSON.stringify(shots, null, 2));
const close = [
  "D07-WALL",
  "D08-WALL",
  "D09-WALL",
  "SARCOPHAGUS",
  "WALL-FLOOR",
  "WALL-CEILING",
];
const closeRows = close.map((id) => ({
  id: "CLOSEUP-" + id,
  photoEdgeVisible: "NO",
  surfaceContinuous: "NO — archaeological materiality not achieved",
  reliefConvincing: "NO",
  roughnessCoherent: "PARTIAL — neutral family, weak observable response",
  geometryArtifact: ["SARCOPHAGUS", "WALL-FLOOR", "WALL-CEILING"].includes(id)
    ? "YES — prism/edge junction"
    : "YES — overly smooth geometry",
  materialRepetition: "YES — broad patterned tonal variation",
  status: "FAIL",
  screenshot: "evidence/photo-match/CLOSEUP-" + id + "_R2_SURFACE.png",
}));
fs.writeFileSync(
  ev + "/close-up-audit.json",
  JSON.stringify(closeRows, null, 2),
);
fs.writeFileSync(
  out + "/CLOSE-UP-VISUAL-AUDIT.md",
  "# Close-up visual audit R2\n\n**FAIL.** Six private viewpoints approximately 1–2 m from the surfaces, not measurement tools for players. Final captures include the functional floor material correction. No aesthetic retry after failure.\n\n| Capture | Photo edge | Surface continuous | Relief convincing | Roughness coherent | Geometry artifact | Repetition | Result |\n|---|---|---|---|---|---|---|---|\n" +
    closeRows
      .map(
        (x) =>
          `| [${x.id}](${x.screenshot}) | ${x.photoEdgeVisible} | NO | NO | PARTIAL | ${x.geometryArtifact} | YES | FAIL |`,
      )
      .join("\n") +
    "\n\nUniformity of color alone is not archaeological surface continuity. Macro planes remain smooth, sampled shallow relief is not legible, normal response is insufficient, and junctions/rim look assembled. HIGH increases tessellation without resolving the failure. LOW removes photo rectangles but is not visually acceptable under the required standard.\n",
);
fs.writeFileSync(
  out + "/PHOTO-MATCH-R3-REPORT.md",
  "# Photo match R3\n\n**TECHNICAL_VISUAL_GATE = FAIL.** JSON status PASS means only successful authorized capture. No human approval.\n\n| Source | Composition | Architecture | Surface continuity | Relief | Material | Lighting | Objects | Photo boundary | Overall |\n|---|---|---|---|---|---|---|---|---|---|\n| D07 | PARTIAL | PARTIAL | NOT_REPRODUCIBLE | NOT_REPRODUCIBLE | NOT_REPRODUCIBLE | PARTIAL | PARTIAL | MATCHED: no photo rectangle | PARTIAL: architecture only |\n| D08 | PARTIAL | PARTIAL | NOT_REPRODUCIBLE | NOT_REPRODUCIBLE | NOT_REPRODUCIBLE | PARTIAL | PARTIAL | MATCHED: no photo rectangle | PARTIAL: architecture only |\n| D09 | PARTIAL | PARTIAL | NOT_REPRODUCIBLE | NOT_REPRODUCIBLE | NOT_REPRODUCIBLE | PARTIAL | PARTIAL | MATCHED: no photo rectangle | PARTIAL: architecture only |\n\nSURFACE_CONTINUITY=FAIL. RELIEF_DEPTH=FAIL. PHOTO_BOUNDARY=PASS narrowly: original photograph start/end no longer visible; this does not validate materiality or recognition of inscriptions. ROUGHNESS_BOUNDARY_VISIBLE=NO. NORMAL_BOUNDARY_VISIBLE=NO as a photo rectangle; relief itself lacks convincing readability.\n\nREFERENCE / R1 / R2 are in evidence/visual-comparison. Original D05/D06 remain the spatial authority. PHOTO / PLAN ORIENTATION CONFLICT from previous reports persists: no wall/layout adjustment to mimic the photographic perspective. Whole-face fitting is interpretative, not epigraphic reconstruction. West wall stays neutral.\n\nR1 retained recognizable photo decoration but obvious recrops. R2 suppresses the printed-photo reading while losing recognizable relief. This is a visual regression of documentary surface detail, not a successful reconstruction. D07–D09 are only partially recognizable by room/object arrangement.\n\nAblation A/B/C/D and the shifted technical light confirm nearly smooth material dominates every stage. PHOTO_DETAIL_OFF=FAIL; removing final photo color is not sufficient if the remaining relief is imperceptible. Light shifts overall cast shadows, not convincing carved forms. Sarcophagus remains box-like; its front is no longer a pasted photo but is insufficiently articulated. No further visual attempt was made after this finding.\n",
);
const summary = {
  status: "FAIL",
  reason: "VISUAL_DIFFERENCE_GATE",
  failedLayers: ["SURFACE", "RELIEF", "SARCOFAGO"],
  rectangularPhotoBoundaryVisible: "NO",
  photoBoundary: "PASS",
  surfaceContinuity: "FAIL",
  reliefDepth: "FAIL",
  photoDetailOff: "FAIL",
  closeup: "FAIL",
  sarcophagusCloseup: "FAIL",
  human: "NOT_TESTED",
  physicalDevice: "NOT_TESTED",
  web10: "NOT_EXECUTED",
  visualRetry: "STOPPED_PER_SECTION_94",
};
fs.writeFileSync(ev + "/visual-gate.json", JSON.stringify(summary, null, 2));
const table = performance.profileMeasurements
  .map(
    (p) =>
      `| ${p.profile} | ${p.triangles} | ${p.drawCalls} | ${p.activeMaterialCount} | ${(p.textureAndShadowEstimate / 1048576).toFixed(2)} MiB | ${(Number(p.textureBytes) / 1048576).toFixed(2)} MiB |`,
  )
  .join("\n");
const tests = fs.readFileSync(ev + "/test.log", "utf8"),
  integration = fs.readFileSync(ev + "/integration.log", "utf8"),
  gates = read(ev + "/regression-run.json");
const gateStatus =
  gates.length === 22 && gates.every((g) => g.status === "PASS")
    ? "PASS"
    : "PENDING_OR_FAILED";
const report = `# BD-WEB-09R-R2 — RESULTADO\n\n**FAIL — VISUAL_DIFFERENCE_GATE.** A leitura de grandes fotografias coladas foi suprimida, mas o resultado ficou genérico: paredes quase lisas, relevo não convincente e sarcófago ainda prismático. A regra de parada da seção 94 foi aplicada: nenhuma nova tentativa visual, nenhum R3 genérico e nenhum BD-WEB-10.\n\n## Baseline e fontes\n\nBranch inicial ${baseline.branch}; HEAD inicial/final 04a01d269759aa299a10c05f04fc87a535e0af2a. Branch de trabalho codex/bd-web-09r-r2-archaeological-surfaces. Zero commits, tags, releases ou publicação. Backup prévio de ${baseline.files} arquivos, status/worktrees e hashes em evidence/baseline-location.json. Ambiente/migrations em evidence/environment.json: Node24.18, npm11.16, Next16.2.10, Three0.186, Prisma7.8, PostgreSQL18.4/14 migrations.\n\nD05 R5/D06 R4 são autoridade geométrica; D07/D08/D09 originais reabertos são autoridade visual; D10/D13 apoio complementar. Quatro PDFs renderizados e sete fontes inspecionadas; hashes preservados. D01–D40 não alterados, D41 não criado. BD09R falhou pela maquete em corte; R1 fechou o interior mas manteve recortes fotográficos e sarcófago prismático.\n\n## Estrutura, envelope e superfície\n\n28 volumes, escala 1 unidade=1 metro, sceneId site17-main, origem, eixos, layout, unlock e hotspots preservados. Módulos estruturais, envelope, estações, UI e câmeras R1 byte-idênticos. Interior default e Archive preservados. R2 altera a representação secundária: 31 sólidos de pedra/envelope fundidos e 8 faces de relevo, total 39 entradas. Alturas continuam interpretativas. Limites gráficos de desgaste são inset, sem nova passagem, objeto ou arquitetura.\n\nSURFACE-GEOMETRY-MANIFEST.md registra parentSurface, fonte, classe, método e maxDepthApproxVisual; esses valores não são medidas arqueológicas. Geometria subdividida por perfil, sem LOD dinâmico ou popping. Inscrições únicas nunca instanciadas. Objetos anteriores não aumentaram.\n\n## Panel audit e material family\n\n102 assets auditados individualmente: KEEP21 (Archive), TRANSFORM72, REPLACE9, REMOVE0. Os 102 arquivos históricos permanecem intactos. 24 novos WebP protegidos, oito regiões em três qualidades. Decisões em evidence/panel-audit.json.\n\nBase weathered-limestone; variação tonal em world space; micro-normal neutro; roughness neutra contínua; escurecimento próximo ao piso e AO de contato anterior. R contém height proxy limitado, G detalhe tonal localizado de baixa amplitude, B suporte; sem albedo fotográfico opaco no Interior. Retificação dos originais, denoise leve, subtração luminosa de baixa frequência e tanh limitam o proxy. Sem extrusão individual de símbolos, espelhamento, síntese, tradução ou repetição de inscrições. PHOTO_DERIVED_RELIEF_APPROXIMATION, nunca profundidade calibrada.\n\nRECTANGULAR_PHOTO_BOUNDARY_VISIBLE=NO; PHOTO_BOUNDARY=PASS restrito à ausência do recorte. ROUGHNESS_BOUNDARY_VISIBLE=NO; NORMAL_BOUNDARY_VISIBLE=NO como limite fotográfico. Isso não implica materialidade convincente: variação ampla/periódica e paredes demasiado lisas persistem.\n\n## Ablação, relevo e close-ups\n\nA BASE MATERIAL ONLY: base lisa. B BASE+MACRO: pouca diferenciação volumétrica percebida. C BASE+MACRO+RELIEF / PHOTO_DETAIL_OFF: relevo praticamente ilegível. D FINAL COMPOSITE: não recupera materialidade. **Ablação/PHOTO_DETAIL_OFF=FAIL.** BASE_SURFACE_ONLY também não alcança superfície arqueológica plausível.\n\nLuz técnica deslocada em harness privado muda sombras gerais, mas não evidencia talha convincente. RELIEF_DEPTH=FAIL. Aumentar HIGH não resolveu; nenhuma nova tentativa após diagnóstico. Close-ups D07 wall, D08 wall, D09 wall, sarcófago, wall/floor e wall/ceiling: todos FAIL. Sarcófago tem espessura/cavidade e desgaste inset, mas ainda parece caixas; frente não parece foto colada, porém o relevo foi perdido. Encontros piso/teto mostram linhas de separação e leitura de peças montadas.\n\nPhoto-match R3: D07 PARTIAL, D08 PARTIAL, D09 PARTIAL apenas no reconhecimento arquitetônico/contextual; materiais/relevos NOT_REPRODUCIBLE nesta implementação. SURFACE_CONTINUITY=FAIL. Comparação BD09/BD09R/R1/R2 em evidence/visual-comparison; históricos sem close-up equivalente são explicitamente capturas de contexto. Sem retoque.\n\n## Dez perguntas do gate visual\n\n1. Predominantemente maquete? SIM.\n2. Retângulos fotográficos identificáveis? NÃO.\n3. Parede convincente em close-up? NÃO.\n4. Relevo reage espacialmente de modo convincente? NÃO.\n5. Material base arqueológico contínuo? NÃO, apesar de família tonal uniforme.\n6. Sarcófago predominantemente prismático? SIM.\n7. Encontros parecem montados? SIM.\n8–10. D07/D08/D09 reconhecíveis? PARTIAL, arquitetura; decoração perdeu legibilidade.\n\nTECHNICAL_VISUAL_GATE=FAIL. STANDARD falha; LOW também não é visualmente aceitável segundo o gate; HIGH não resolve.\n\n## Performance\n\nClose-up privado da antecâmara, mesma câmera nos três perfis; contabiliza submissão de sombras:\n\n| Perfil | Triângulos | Draw calls | Materiais ativos | Texturas+sombras estimadas | Download |\n|---|---:|---:|---:|---:|---:|\n${table}\n\nScene payload ${performance.scenePayload} bytes; runtime gzip ${mainChunks.reduce((n, c) => n + c.gzipBytes, 0)} bytes. Contagens por estações Player e os três viewports, tempos iniciais, materiais/relevo/final ready, memória decodificada e comparação BD09/BD09R/R1 em evidence/performance-r2.json. 12/13/13 texturas ativas no teste LOW/STANDARD/HIGH. Contadores DOM de materiais/texturas são estimativas; a medição direta traverseVisible é a autoridade. Memória GPU é estimativa RGBA+mipmaps+sombras, não memória total.\n\nGeometria aumentou sem ganho visual proporcional: isso reforça FAIL, embora as medições estejam nos planning targets. LOW tem menor subdivisão e sombras desligadas. Sem LOD dinâmico; qualidade estável por seleção. KTX2/Basis não implementado: WebP máximo7MiB por perfil, memória estimada abaixo do teto; custo maior merece compressão futura, mas não explica nem justifica FAIL visual. Não usar mais polígonos indiscriminadamente. PHYSICAL_DEVICE_PERFORMANCE=NOT_TESTED; sem afirmação de GPU/headset/VR ready.\n\n## Fairness, segurança e regressões\n\nSem medição, coordenadas UI, luz investigativa, wireframe, inspeção de materiais ou novas pistas. Nenhuma modificação em CP01–03, D39/D40, hints, narrativa ou authority. COMPLETE WITHOUT 3D preservado pelos percursos automatizados. Mesmo account/license/CP01, private/no-store, Vary Cookie, nosniff. Todos os 126 assets fora de public; oito proxies não ganham viewer/download dedicado. Scanners verificam chunks/SSR/props/metadata e fontes privadas. Debug/ablação/photo-match/luz técnica existem só nos bundles efêmeros de teste com conta legítima; não há query/flag comercial que os habilite.\n\nEstado consolidado das 22 tarefas automatizadas: **${gateStatus}**; consultar evidence/regression-run.json para cada cenário. As suítes completas são 449 testes (423 anteriores preservados +26 novos), 24 arquivos. Primeira execução encontrou somente a importação BufferGeometryUtils ausente da allowlist BD06; adicionada especificamente, sem relaxar checks de host/imports. Logs finais test.log/integration.log determinam a repetição concluída.\n\nPreview nominal: mobile390×844, tablet768×1024, desktop1440×900 PASS, sem overflow/console errors/requests externos inesperados. Login/licença/unlock, Interior/estações/sarcófago/hotspots, Archive, qualidade, fechar/refresh/reabrir verificados. Foco, teclado, Escape/Tab, reduced motion e fallback textual preservados. Context loss/retry preserva modo/estação/qualidade; materiais/geometria recarregam.\n\nFalhas de features albedo/normal/roughness/AO/mask/geometria foram injetadas nos bundles privados. Como R/G/B são empacotados, falha HTTP derruba os canais juntos: teste separado de cada t01–t08 verifica fallback neutro, navegação e Archive. As imagens de falha comprovam execução, não qualidade visual. Nenhuma falha altera epoch/revision.\n\n## Builds e preview\n\nBuild principal, host e standalone PASS. Host/standalone têm os mesmos208 arquivos de produto. Main usa .next-r2 para preservar cache e preview R1 durante a compilação; sem exclusão forçada. Nenhuma migration nova. Preview final ativo: http://127.0.0.1:3108/beyonddiscovery/archive/bd-101/record/fa-04 → Abrir reconstrução 3D. Autenticação/licença mantidas. Nenhum e-mail enviado ou código comercial criado.\n\n## Human gates e decisão\n\nCP01_PLAYER_BLIND, CP02_PHYSICAL_OVERLAY, CP03_PLAYER_BLIND e SITE17_ARCHAEOLOGICAL_SURFACE_REVIEW=NOT_TESTED. Gates humanos históricos preservados. Não há aprovação humana implícita.\n\n**PARADA por seção94.** Nenhum BD-WEB-10, WebXR, VR, teleport, controllers ou headset. Não criar R3 automático. Próxima decisão humana deve escolher intervenção específica: validar em uma única região D08 a recuperação de formas rasas documentadas com segmentação/contornos supervisionados e amostragem suficiente; substituir variação periódica por material pétreo coerente não repetitivo; tratar o sarcófago com malha secundária contínua de borda/cavidade dentro do envelope congelado. Essa recomendação não foi executada.\n\nA redução de contraste fotográfico eliminou o recorte à custa de reconhecimento; o proxy automático e a tesselação atual não entregaram a forma. Próxima intervenção precisa provar materialidade e relevo em ablação/close-up antes de ampliar para o sítio. Sem depender de sombras dramáticas ou aumento global de polígonos.\n`;
fs.writeFileSync(
  "docs/BD-WEB-09R-R2-ARCHAEOLOGICAL-SURFACES-REPORT.md",
  report,
);
const vr = "docs/bd-web-09/VR-READINESS.md";
let text = fs.readFileSync(vr, "utf8");
const marker = "\n## BD-WEB-09R-R2 impact";
if (text.includes(marker)) text = text.slice(0, text.indexOf(marker));
text +=
  marker +
  " — 11/09/2026\n\nR2: 39 secondary surface entries, merged neutral solids and eight unique shallow-relief faces. Scale/origin/structural module and R1 stations preserved. LOW/STANDARD/HIGH tessellation fixed by selected profile; no dynamic LOD. Active materials13, active textures12/13/13. Close-up submitted triangles24254/102294/189462; draw calls16/35/35, including shadow passes. See ../bd-web-09r-r2/evidence/performance-r2.json for decoded memory and other views.\n\nBounded photo-derived proxy is not measured carving depth. KTX2 not implemented; stereo could increase geometry/shadow/fill-rate cost, and physical GPU memory remains untested. LOW candidate only, no headset certification. Visual gate FAIL: generic surfaces and illegible relief, coffin still prism-like. No BD-WEB-10, WebXR, VR, teleport or controllers. Owner decision required before any further visual intervention. SITE17_ARCHAEOLOGICAL_SURFACE_REVIEW=NOT_TESTED.\n";
fs.writeFileSync(vr, text);
console.log(
  JSON.stringify({
    reports: "written",
    gateStatus,
    testsLogPass: tests.includes("449 passed"),
    integrationLogPass: integration.includes("449 passed"),
    screenshots: Object.keys(shots).length,
    visual: "FAIL",
  }),
);

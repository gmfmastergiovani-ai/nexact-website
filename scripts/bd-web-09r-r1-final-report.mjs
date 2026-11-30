import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
const out = "docs/bd-web-09r-r1",
  ev = out + "/evidence";
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const previews = read(ev + "/preview/results.json"),
  gates = read(ev + "/regression-run.json");
const desktop = previews.find((x) => x.width === 1440);
const chunks = fs
  .readdirSync(".next-r1/static/chunks", { recursive: true })
  .filter((x) => x.endsWith(".js"))
  .map((x) => ({
    file: x,
    b: fs.readFileSync(path.join(".next-r1/static/chunks", x)),
  }))
  .filter((x) => x.b.includes("THREE.WebGLRenderer"));
const perf = {
  environment:
    "Local headless Edge / SwiftShader; mobile and tablet emulated; not physical GPU or VR certification",
  measured: previews,
  desktopBurial: desktop.profiles.map((x) => ({
    profile: x.profile,
    triangles: +x.triangles,
    drawCalls: +x.drawCalls,
    textureAndShadowEstimatedMiB: +x.textureMemory / 1048576,
    textureDownloadBytes: +x.textureBytes,
    profileReadyMs: x.readyMs,
  })),
  runtimeChunks: chunks.map((x) => ({
    file: x.file,
    rawBytes: x.b.length,
    gzipBytes: zlib.gzipSync(x.b).length,
  })),
  limitations: [
    "GPU memory is an estimate of decoded textures, mipmaps and shadow maps, not process/driver memory.",
    "Counts vary by station and viewport; desktop burial values are not worst-case limits.",
    "requestAnimationFrame cadence is not a sustained WebGL or headset FPS benchmark.",
  ],
  decision:
    "Measured views within predeclared budgets; physical devices NOT_TESTED",
};
fs.writeFileSync(ev + "/performance-r1.json", JSON.stringify(perf, null, 2));
for (const d of ["D07", "D08", "D09"])
  fs.copyFileSync(
    ev + "/photo-match/" + d + "_R1_INTERIOR.png",
    ev + "/visual-comparison/" + d + "_R1.png",
  );
const names = [
  "1440-interior-entrance",
  "1440-interior-antechamber",
  "1440-interior-burial",
  "1440-interior-sarcophagus",
  "1440-interior-west-wall",
  "1440-archive-general",
  "1440-archive-burial",
  "390-interior-entrance",
  "768-interior-entrance",
  "1440-interior-entrance",
  "1440-LOW-interior",
  "1440-HIGH-interior",
];
const shots = names.map((x, i) => ({
  id: String.fromCharCode(65 + i),
  file: "preview/" + x + ".png",
  exists: fs.existsSync(ev + "/preview/" + x + ".png"),
}));
if (shots.some((x) => !x.exists)) throw Error("Missing player screenshot");
fs.writeFileSync(ev + "/screenshots.json", JSON.stringify(shots, null, 2));
const photo = `# PHOTO-MATCH R2 — revisão técnica\n\nResultado visual: **FAIL**. O PASS do JSON do capturador significa apenas execução e captura bem-sucedidas.\n\n| Fonte | Correspondência | Observação |\n|---|---|---|\n| D07 | PARTIAL | Corredor, superfícies laterais e passagem reconhecíveis; close-up perde definição e o fundo parece recorte aplicado. |\n| D08 | PARTIAL | Recinto, passagem e figura documentada reconhecíveis; planos decorados continuam com fronteiras evidentes. |\n| D09 | PARTIAL | Sarcófago aberto e decoração posterior reconhecíveis; borda excessivamente prismática e contraste com revestimento impedem integração convincente. |\n\nPHOTO / PLAN ORIENTATION CONFLICT: a orientação horizontal continua subordinada a D05/D06. Fotografias não justificam deslocar paredes, abrir portas ou inventar conexões. Correspondência é parcial e não registro métrico de câmera.\n\nTrês séries originais em evidence/visual-comparison: BD09, BD09R e R1. BD09 usa volumes esquemáticos; BD09R acrescenta texturas mas mantém leitura de maquete em corte; R1 acrescenta interior fechado e estações, porém continua com aparência de maquete texturizada. Regiões equivalentes, enquadramentos distintos entre corte e interior; não é comparação pixel a pixel.\n\nAs três câmeras photo-match são privadas e efêmeras, nunca rotas/flags Player. Screenshots A–L vêm do preview real e estão indexados em evidence/screenshots.json. Nenhuma imagem foi retocada para a comparação.\n`;
fs.writeFileSync(out + "/PHOTO-MATCH-R2-REPORT.md", photo);
const tables = perf.desktopBurial
  .map(
    (x) =>
      `| ${x.profile} | ${x.triangles} | ${x.drawCalls} | ${x.textureAndShadowEstimatedMiB.toFixed(2)} MiB | ${x.textureDownloadBytes} B |`,
  )
  .join("\n");
const report = `# BD-WEB-09R-R1 — RESULTADO\n\n**FAIL — VISUAL_DIFFERENCE_GATE.** Interior funcional implementado e verificado. Grandes recortes fotográficos continuam perceptíveis; superfícies e sarcófago ainda não produzem ambiente arqueológico convincente. Não homologado visualmente. BD-WEB-10 NÃO EXECUTADO.\n\n## Baseline e preservação\n\nBaseline: codex/bd-web-09r-site17-photorealistic, HEAD 04a01d269759aa299a10c05f04fc87a535e0af2a, FAIL visual anterior preservado. Backup de 2936 arquivos com hashes; localização em evidence/baseline-location.json. Branch atual: codex/bd-web-09r-r1-immersive-interior. Mesmo HEAD final; zero commits nesta etapa.\n\nD05 R5 e D06 R4: autoridade horizontal. D07 entrada, D08 antecâmara e D09 câmara/sarcófago: autoridade visual. D10 e D13: apoio complementar. Sete fontes reabertas e hashes preservados em evidence/source-files.json. D01–D40 não alterados; D41 não criado.\n\n28 volumes estruturais preservados byte a byte no módulo estrutural, escala 1 unidade = 1 metro, posições, eixos, origem, hotspots, unlock e câmeras Archive preservados. Não houve alteração de planta para encaixar fotografias.\n\n## Envelope, modos e estações\n\nInterior é principal; Vista de Arquivo preserva o corte anterior. Envelope separado: 18 representações de paredes completas, cinco coberturas neutras, três vergas somente em aberturas existentes. Altura 2,60 m é convenção interpretativa explicitada ao jogador. Classificações e dimensões em ARCHITECTURAL-ENVELOPE-MANIFEST.md e evidence/architectural-envelope.json. Nenhuma nova câmara, corredor ou porta.\n\nEstações Entrada, Antecâmara e Câmara funerária: observador fixo, FOV natural, olhar limitado, sem translação livre; reduced motion imediato. Câmera não é ferramenta de medição. Canvas maior; modos, qualidade, estações e ajuda editorial; lista textual continua utilizável.\n\n## Materiais, integração e iluminação\n\n81 novos mapas privados: albedo/máscara, normal e roughness em três qualidades, nove regiões-fonte; 21 assets anteriores preservados, total 102. Retificação, compressão de iluminação e feather irregular determinísticos. Nenhum hieróglifo sintetizado. Normal é aproximação visual derivada de luminância, sem profundidade métrica. Microtextura neutra deriva de pedra não inscrita; parede oeste permanece neutra. Manifesto registra origem, transformação, bytes e hashes.\n\n**Painéis retangulares ainda perceptíveis: SIM.** Feather suaviza bordas, mas não elimina contraste de frequência/tonalidade entre recorte e pedra. Normal/roughness existem, porém o relevo não é convincente de perto. Sarcófago permanece aberto e vazio, com contato sombreado, mas bordas e corpo ainda prismáticos e frente decorada pouco integrada. Iluminação interior, sombra de contato e sombras por perfil melhoram profundidade; não resolvem a integração.\n\n## Gate visual explícito\n\n| Pergunta | Resposta |\n|---|---|\n| Interior principal e reconhecível como recinto? | SIM |\n| Archive preservado? | SIM |\n| Teto e vergas classificados? | SIM |\n| D07 reconhecível? | PARTIAL |\n| D08 reconhecível? | PARTIAL |\n| D09 reconhecível? | PARTIAL |\n| Recortes deixaram de ser evidentes? | NÃO |\n| Superfícies parecem contínuas? | NÃO |\n| Relevo e sarcófago convincentes? | NÃO |\n| Deixou de parecer predominantemente maquete texturizada? | NÃO |\n\nBD09 → BD09R: texturas sobre volumes; FAIL anterior. BD09R → R1: avanço espacial com cobertura e observador interior; FAIL visual permanece. Ver PHOTO-MATCH-R2-REPORT.md e três séries originais em evidence/visual-comparison.\n\n## Performance medida\n\nDesktop 1440×900, estação funerária, canvas 1380×628:\n\n| Perfil | Triângulos | Draw calls | Texturas + sombras estimadas | Download texturas |\n|---|---:|---:|---:|---:|\n${tables}\n\nEntrada STANDARD: 17090 triângulos, 57 draw calls, primeiro render 586 ms, materiais 1292 ms. Os números variam por estação e viewport; não são um máximo universal. Detalhes dos três viewports e runtime gzip em evidence/performance-r1.json. 31 texturas/14 materiais no interior. Memória é estimativa GPU de mapas decodificados, mipmaps e sombras; não memória total do processo. Sem 4K. KTX2 adiado: downloads atuais abaixo de 2,4 MiB por perfil, mantendo custo medido sem introduzir decoder; HIGH se aproxima do orçamento de memória. Dispositivos físicos/VR NÃO TESTADOS.\n\n## Fairness e regressões\n\nMeasurement: sem ferramenta de medir, coordenadas ou respostas no UI. Checkpoint independence: PASS. COMPLETE WITHOUT 3D: PASS nos fluxos automatizados; não substitui playtest físico. Account/license, progresso durável/HMAC, hints e playtest: PASS. 21 gates em evidence/regression-run.json incluem host/standalone, segurança, reinício, backup/restauração isolada, migração, manutenção e auditorias das três bases. Dados comerciais não apagados; fixtures de playtest isoladas.\n\nProtected assets: autorização por conta/licença/CP01 em todas as variantes; negativo sem sessão, sem licença, antes do unlock e após revogação. Assets fora de public; photo-match privado. Spoiler audit sem achados, fontes portáteis idênticas (182 arquivos cada), geometria congelada PASS. Sem novos eventos de telemetria nem chamadas externas inesperadas.\n\n## Testes, build e browser\n\n423 testes PASS em 23 arquivos: 393 existentes preservados + 30 novos. Lint e typecheck PASS. Builds principal, host e standalone PASS. Preview principal usa .next-r1 porque um arquivo antigo de .next estava bloqueado pelo ambiente Windows; cache antigo preservado, sem exclusão forçada. Configuração, ignores e tipos atualizados.\n\nMobile 390, tablet 768, desktop 1440: PASS automatizado em Edge/SwiftShader. Login/licença/unlock, três estações, hotspots, Archive, LOW/STANDARD/HIGH, fechar, refresh e reabrir verificados. Sem overflow ou erros de console nas capturas finais. Acessibilidade: teclado, Tab sem aprisionamento, foco e scroll restaurados, controles rotulados e reduced motion PASS. Falha de carregamento, fallback de materiais e perda WebGL/retry preservando modo/estação/qualidade PASS. Evidências em preview/keyboard-and-failure.json e screenshots.json. Leitor de tela humano e aparelhos físicos NÃO TESTADOS.\n\n## Preview e human gates\n\nhttp://127.0.0.1:3108/beyonddiscovery/archive/bd-101/record/fa-04 → Abrir reconstrução 3D. Preview ativo; mesma autenticação e licença. Nenhum envio de e-mail nesta etapa.\n\nCP01_PLAYER_BLIND, CP02_PHYSICAL_OVERLAY, CP03_PLAYER_BLIND e SITE17_IMMERSIVE_INTERIOR_REVIEW: NOT_TESTED. Gates humanos históricos preservados. Nenhum PASS técnico convertido em aprovação humana.\n\n## Pendências reais e próximo marco\n\nIntegrar decoração às superfícies sem contorno de recorte; compatibilizar tom e densidade de detalhe; melhorar resposta de relevo sob luz móvel; integrar bordas/corpo do sarcófago sem inventar iconografia. Repetir comparações D07–D09 e A–L após correção. Medição em dispositivos físicos e revisão humana continuam pendentes.\n\n**NÃO iniciar BD-WEB-10.** Sem WebXR, VR, teleport, headset, publicação, release ou tag. Status final FAIL, não BLOCKED_BY_ENVIRONMENT.\n`;
fs.writeFileSync("docs/BD-WEB-09R-R1-IMMERSIVE-INTERIOR-REPORT.md", report);
fs.writeFileSync(
  out + "/VR-READINESS-R1.md",
  "# VR readiness R1\n\nNOT_READY / NOT_TESTED. Nenhum WebXR ou VR implementado. Escala e origem preservadas; estações fixas e separação de input desktop/touch são reutilizáveis. Altura superior é interpretativa; clipping foi verificado nas estações atuais, não em deslocamento livre ou visão estereoscópica. LOW reduz sombras/custo; consultar performance-r1.json. Shader/cadência SwiftShader não certificam headset, conforto ou memória de GPU física. Gate visual FAIL impede BD-WEB-10.\n",
);
fs.writeFileSync(
  ev + "/final-gate.json",
  JSON.stringify(
    {
      status: "FAIL",
      reason: "VISUAL_DIFFERENCE_GATE",
      technicalVisualGate: "FAIL",
      rectangularPhotosVisible: true,
      photoMatch: { D07: "PARTIAL", D08: "PARTIAL", D09: "PARTIAL" },
      regressions: gates.every((x) => x.status === "PASS") ? "PASS" : "FAIL",
      gateCount: gates.length,
      tests: 423,
      humanReview: "NOT_TESTED",
      bdWeb10: "NOT_EXECUTED",
      preview:
        "http://127.0.0.1:3108/beyonddiscovery/archive/bd-101/record/fa-04",
    },
    null,
    2,
  ),
);
console.log(
  JSON.stringify({
    reports: "written",
    gates: gates.length,
    pass: gates.every((x) => x.status === "PASS"),
    screenshots: shots.length,
    runtime: perf.runtimeChunks,
  }),
);

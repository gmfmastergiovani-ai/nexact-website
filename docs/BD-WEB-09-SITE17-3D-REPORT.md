# BD-WEB-09 — Site 17 Interactive 3D

**BD-WEB-09 — PASS: SITE 17 INTERACTIVE 3D READY.** Gate técnico concluído em 10/09/2026. Não significa VR READY nem PHYSICAL MASTER APPROVED.

## Baseline

Relatório real BD-WEB-08 lido e PASS técnico confirmado. Human gates físicos NOT_TESTED não foram utilizados como fonte de aprovação. Branch inicial `codex/bd-web-08-player-guidance`; HEAD inicial `04a01d269759aa299a10c05f04fc87a535e0af2a`. Branch de trabalho `codex/bd-web-09-site17-3d`, preservando o checkout local anterior. Snapshot integral de 1.911 arquivos rastreados/não ignorados, hashes, cópias, status e worktrees em `C:/Users/giova/AppData/Local/Temp/bd-web-09-baseline-20260910-214855/baseline.json`. Não houve reset Git, commit, tag, release ou publicação.

Node 24.18.0; npm 11.16.0; Next 16.2.10; React 19.2.7; Prisma 7.8.0; PostgreSQL 18.4 local, porta 55432. Treze migrations no baseline; quatorze após migration aditiva BD09. Espaço livre inicial 21.111.214.080 bytes. Preview inicial HTTP 200, host e standalone BD08 homologados; ambos reconstruídos e testados novamente neste marco.

## Runtime e arquitetura

Three.js **0.186.0**, tipos **@types/three 0.185.4**. Não havia engine 3D instalada. Escolha: renderer WebGL2 e OrbitControls maduros, import dinâmico simples, sem R3F nem engine própria. Referências oficiais consultadas: https://threejs.org/docs/pages/WebGLRenderer.html e https://threejs.org/docs/pages/OrbitControls.html . Nenhum pós-processamento, sombra dinâmica, ray tracing, WebXR ou sessão VR implementados.

`site17/model.ts` contém contratos serializáveis, interação e budget; `scene.server.ts` contém catálogo privado e projeção; `protected-scene.server.ts` resolve autoridade existente; `runtime.ts` só é importado após solicitação explícita e resposta autorizada; `SceneExperience.tsx` coordena loading/cancelamento, falhas, controles e alternativa textual. `sceneId = site17-main`.

O registro existente **fa-04 — Caderno de conferência** recebeu mediaType EXPERIENCE_3D. Seus ID, título, copy, CP01 unlock e posição no percurso foram preservados; os onze registros continuam existentes. O botão “Abrir reconstrução 3D” aparece dentro desse registro. Desktop/mobile habilitados, VR desabilitado. A lista de metadados do arquivo não carrega geometria ou catálogo de hotspots.

## Fontes, geometria e inferências

Matriz obrigatória: `bd-web-09/SITE17-3D-SOURCE-MATRIX.md`. Classificações por linha: **10 DOCUMENTED, 3 SUPPORTED_INFERENCE, 4 NEUTRAL_RECONSTRUCTION**. As sete fontes físicas foram abertas e inspecionadas: D05 R5, D06 R4, D07, D08, D09, D10 e D13. D07–D09 são PNGs físicos; os demais são PDFs de uma página. Caminhos completos e hashes em `evidence/source-files.json`. Nenhum documento físico foi alterado.

Foram representados os dois corredores, antecâmara, câmara lateral, câmara funerária, parede oeste e sarcófago aberto/vazio. Plantas horizontais usam as dimensões anotadas de D05; não foram medidas no desenho. Fotos apoiam contexto pétreo e condição do sarcófago. A câmara lateral não recebeu passagem inventada. Objetos móveis, blocos soltos e inscrições foram omitidos quando não havia posição ou reprodução suficientemente segura.

Uma unidade interna equivale a um metro. Origem no piso central da antecâmara; +X leste, +Y acima, +Z sul. Centros e alinhamentos interpretativos estão documentados na matriz. Paredes com altura convencional 2,60 m e espessura visual 0,25 m; representação cortada em 1,55 m, com faces superiores fechadas e cobertura omitida para observação. Não se afirma cobertura ausente no sítio. Os dados de levantamento D06 não foram convertidos em vetores, malha ou overlay resolvido.

D07/D08 descrevem vista oeste → leste, enquanto D05 organiza o percurso predominante norte → sul. A implantação segue D05, sem forçar conciliação ou inventar espaços. “DOCUMENTED” identifica a existência e os dados horizontais documentados; espessura de piso, alturas, juntas, cor, iluminação e detalhes sem medida são convenções interpretativas explicitadas, não novas medições arqueológicas.

Material pétreo fosco, granulação neutra gerada em memória (128×128 RGBA), juntas discretas, piso neutro, luz hemisférica e direcional. Não foram copiados ou inventados hieróglifos. “Sobre esta reconstrução” explica interpretação, conservadorismo, primazia dos documentos e inadequação para medição.

## Câmera, interação e acessibilidade

Órbita/exame com mouse ou um dedo; wheel/pinch; pan por botão direito ou dois dedos; reset e quatro vistas: geral, entrada, antecâmara e câmara funerária. Distância de 8–42 unidades internas, ângulo polar de 0,2–1 radiano, pan limitado. A altura mínima de câmera permanece acima da arquitetura. Presets, resize e mudança de orientação mantêm a cena recuperável. Nenhum FPS, WASD, régua, escala numérica, coordenada, snapping ou inspeção de distância na interface.

Setas giram, Shift+setas deslocam, +/− aproximam e 0/Home restaura. Esses comandos só atuam no canvas focado; Tab e Escape permanecem disponíveis. Fechamento restaura foco; retorno ao registro libera a rolagem. Controles têm alvos de pelo menos 44 px. Hotspots são selecionados pela lista textual, que também foca a região correspondente; não há pins sobrepostos ou labels geométricos numéricos. A mesma informação permanece disponível sem WebGL.

Movimento é sob demanda: sem auto-rotate, damping ou animação ornamental. Reduced motion preserva controles. Contrastes calculados: texto 12,06:1; legenda 12,66:1; seleção 10,93:1. Teste técnico de teclado/toque e foco, não sessão humana com leitor de tela. Tablet pode adotar perfil MOBILE porque a seleção usa a largura efetiva do canvas, não a largura nominal da tela. Pixel ratio máximo 1,25 para canvas estreito e 1,75 para demais; geometria narrativa, conteúdo e unlock não mudam.

## Unlock, fairness e proteção

Antes de CP01: nenhuma cena; fa-04 contém apenas ID e estado LOCKED. Depois de CP01: AVAILABLE, cinco hotspots — entrada, antecâmara, câmara lateral, sarcófago, parede oeste. Depois da confirmação do Envelope II: EXPANDED, sexto hotspot editorial “Consulta ao acervo”, relacionado somente a fa-04 disponível. CP02/CP03 não inventam nova geometria nem revelações. Após D40: ARCHIVED. Reset mascara a cena novamente.

A projeção exige conta/licença e progresso recuperado no servidor; não aceita milestones/checkpoints do cliente. Dados de volumes são o asset procedural protegido: GET `archive/[expedition]/scene/[scene]`, cache privado/no-store, Vary Cookie, nosniff, allowlist de expedição/sceneId. Sem cookie, sem licença, antes do unlock ou com licença revogada: 404. Nenhum GLB ou textura documental em public, precache ou HTML. O runtime genérico público não contém a planta nem hotspots privados. Ao retornar o foco à página, autorização/epoch são revalidados; reset ou revogação invalida a cena em memória. Nenhuma proteção pretende revogar bytes que um usuário já autorizado tenha copiado.

CP01, CP02, CP03, D39 e D40 podem ser concluídos sem abrir 3D. Abrir a cena ou consultar hotspot não concede progresso, checkpoint, milestone, licença ou recibo. Comparações de revision/epoch antes/depois no navegador e testes da autoridade comprovam independência. Não há overlay D22+D26, destino H-3 ou interpretação final nos dados da cena; não há dimensão crítica em labels. Fontes e textos privados ficam fora de bundles, source maps e SSR inicial.

## WebGL e falhas

Sem WebGL2: mensagem amigável e alternativa textual, registro e investigação continuam disponíveis. Erro de carregamento não altera progresso. Abertura pode ser cancelada; fetch abortado e runtime descartado ao sair. Perda real de contexto simulada com WEBGL_lose_context produz fallback, conserva os textos autorizados e oferece reabertura. A cena pode ser fechada, o canvas removido e uma nova tentativa iniciada. Nenhum loop permanente de loading ou captura permanente de gestos.

## Playtest e persistência

BD08 preservado. Migration `000014_bd_scene_observation` adiciona sceneId/hotspotId opcionais e eventos 3D_OPENED, 3D_CLOSED e 3D_HOTSPOT_OPENED somente à observação. Nenhuma tabela de conta, licença, progresso ou recibo foi alterada por essa migration. Modo permitido + opt-in/cookie + conta/licença + projeção autorizada são necessários. IDs do evento são deduplicados; timestamp e sessionId vêm do serviço. Sem câmera por frame, mouse movement, gaze, gravação ou analytics externo. O relatório BD08 mantém seu cálculo; eventos 3D não viram solução ou hint.

Preview permanece com Playtest OFF. Banco de teste/restore usa fixtures explicitamente isoladas; nenhum reset de preview ou consumo de novo activation code. O CP01 da conta TEST_FIXTURE existente foi confirmado pela interface para tornar o preview navegável; seu histórico anterior foi preservado. Isso é teste técnico com resposta conhecida, nunca evidência de player-blind físico.

## Performance medida

Budget registrado antes do primeiro build em `PERFORMANCE-BUDGET.md`: runtime <=400 KiB gzip; cena <=64 KiB; <=200 draw calls; <=25.000 triângulos; inicialização local <=8 s desktop / <=15 s mobile. Nenhum runtime/modelo pesado antes da abertura.

Build principal Turbopack: **564.294 bytes brutos / 138.431 bytes gzip (135,2 KiB)**, um chunk; scene JSON **6.219 bytes**. Harnesses webpack: três chunks somando **143.880 bytes gzip (140,5 KiB)**. **7 draw calls e 2.904 triângulos**. Textura genérica gerada em memória: 65.536 bytes RGBA, zero downloads de textura/GLB. Renderização sob demanda, sem loop ocioso.

Nos seis percursos portáteis, inicialização 198–375 ms. Preview principal: 333 ms mobile, 226 ms tablet, 155 ms desktop. Na janela de abertura do preview foram observados 15 requests: um de cena, um de runtime e treze prefetches normais de páginas Next; esses prefetches não contêm modelo/asset 3D. Antes da abertura: zero downloads pesados 3D. Números de browser local emulado, sem homologação de GPU/aparelho físico ou headset. Evidências: `performance.json`, `scene-host/results.json`, `scene-standalone/results.json` e `preview/results.json`.

## Inspeção visual e limites

Capturas A–J geradas para os três viewports nos dois modos; preview também capturado. Inspeção técnica das visões geral, funerária, hotspots, tablet/mobile e fallback. Corrigidos material excessivamente escuro e corte com bordas abertas antes do build final. Resultado técnico **PASS_WITH_OBSERVATION**: reconstrução conservadora em corte, com materiais simplificados e baixa fidelidade de detalhe arqueológico. Não é fotografia reconstruída nem réplica epigráfica. Não há interface CAD, tema gamer, efeitos fantásticos ou geometria secreta.

**SITE17_3D_VISUAL_REVIEW humano = NOT_TESTED.** CP01_PLAYER_BLIND, CP02_PHYSICAL_OVERLAY e CP03_PLAYER_BLIND reais permanecem **NOT_TESTED**. Nenhuma inspeção do agente foi registrada como aprovação humana do proprietário.

## Preparação VR

`bd-web-09/VR-READINESS.md` documenta escala, graph, câmera XR futura, interação independente do mouse, seleção, gaze, candidatos de teleportação a validar, standing/seated, snap turn e conforto. Não existe implementação WebXR. A aprovação técnica BD09 significa SITE 17 INTERACTIVE 3D READY, não VR READY nem PHYSICAL MASTER APPROVED.

## Preview e artefatos

Archive: http://127.0.0.1:3108/beyonddiscovery/archive/bd-101

Entrada: http://127.0.0.1:3108/beyonddiscovery/archive/bd-101/record/fa-04 → **Abrir reconstrução 3D**.

Credenciais de teste existentes: `C:/Users/giova/AppData/Local/Temp/bd-web07-preview-access/LEIA-ME.txt`. Nenhuma senha neste relatório.

Relatórios obrigatórios: este arquivo, `bd-web-09/SITE17-3D-SOURCE-MATRIX.md` e `bd-web-09/VR-READINESS.md`. Evidências completas no subdiretório `bd-web-09/evidence`. Próximo marco recomendado: BD-WEB-10 — WebXR & VR Compatibility, sujeito à validação real de dispositivo e conforto.

## Gates finais

| Gate                                       | Resultado / evidência                                                                                                                  |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| Lint / typecheck                           | PASS; evidence/lint.log e typecheck.log                                                                                                |
| Testes                                     | PASS, 363/363, 21 arquivos; evidence/test.log                                                                                          |
| Integração                                 | PASS, 363/363; evidence/integration.log                                                                                                |
| Build principal                            | PASS, 144 páginas estáticas; evidence/build.log                                                                                        |
| Builds host / standalone                   | PASS, mesmos 72 arquivos de produto; build-host.log, build-standalone.log                                                              |
| 3D browser                                 | PASS, três viewports em cada modo; scene-host/results.json e scene-standalone/results.json                                             |
| Teclado / falha HTTP / retry               | PASS, foco restaurado e progresso idêntico; preview/keyboard-and-failure.json                                                          |
| Preview                                    | PASS, três viewports, login/licença/cena/hotspot/refresh; preview/results.json                                                         |
| Guidance / hints                           | PASS, 7 percursos incluindo COMPLETE WITHOUT 3D; guidance/*/results.json                                                               |
| Playtest                                   | PASS, modos autorizados host/mobile e standalone/desktop; playtest/*/results.json                                                      |
| Account/licensing                          | PASS, 11 cenários; accounts/results.json                                                                                               |
| Segurança de produção                      | PASS, 5 cenários, incluindo rota de cena fail-closed; security/results.json                                                            |
| Arquivo/mídia                              | PASS, três viewports e regressões anteriores; production-host/browser-results.json                                                     |
| Hardening                                  | PASS, 8 cenários; production-host/hardening-browser-results.json                                                                       |
| Restart / multi-instance / backup / replay | PASS, 12 cenários e 9 inicializações; production-host/restart-recovery-results.json                                                    |
| Migrations / Prisma                        | PASS, 14 migrations; checksums anteriores preservados; production-host/migration-results.json, prisma-validate.log, migrate-status.log |
| Health / HMAC / account integrity          | PASS em test, restore e preview; respectivos JSONs de auditoria                                                                        |
| Cleanup de observação fictícia             | PASS, 13 fixtures removidas, contas/licenças/recibos idênticos antes/depois; cleanup-isolation.json                                    |
| Scanner BD06                               | PASS; extensão explícita de allowlist para Three.js/OrbitControls; portability.log                                                     |
| Fontes e baseline                          | PASS, 1.901 arquivos anteriores idênticos, 10 alterações esperadas, 7 fontes físicas idênticas; source-and-baseline.json               |
| Spoilers                                   | PASS, 24 chunks públicos, 0 source maps e nenhum texto privado/solução; spoiler-audit.json                                             |
| Contraste                                  | PASS, >=10,93:1 nos pares examinados; contrast.json                                                                                    |
| Git diff --check                           | PASS; diff-check.log                                                                                                                   |

Os testes anteriores foram preservados byte a byte. Harnesses de regressão foram copiados para BD09 para isolar saídas e usar o código final; as adaptações de copy já homologadas no BD08 permanecem. Scanner BD06 ganhou somente a dependência explícita da engine, sem retirar verificações de host, caminhos, cookies ou boundaries.

O preview terminou com 28 sessões, 43 epochs, 180 recibos e 200 operações, sem problema de integridade. A única progressão acrescentada à conta de preview foi a confirmação técnica de CP01. Contas/licenças existentes permaneceram íntegras. O snapshot permite revisar todas as alterações anteriores.

HEAD final: 04a01d269759aa299a10c05f04fc87a535e0af2a; branch codex/bd-web-09-site17-3d; commits neste marco: **0**. Nenhum deploy público.

Pendências reais: revisão visual humana do proprietário e playtests físicos independentes continuam NOT_TESTED. Testes em aparelhos móveis físicos e headset não foram realizados; BD09 comprova desktop/mobile/tablet em browser local emulado. Fidelidade interpretativa e divergência de orientação das fotos estão registradas na matriz. Nenhum desses resultados técnicos foi convertido em aprovação física ou VR.

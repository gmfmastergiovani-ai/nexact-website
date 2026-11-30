# BD-WEB-09R-R2 — RESULTADO

**FAIL — VISUAL_DIFFERENCE_GATE.** A leitura de grandes fotografias coladas foi suprimida, mas o resultado ficou genérico: paredes quase lisas, relevo não convincente e sarcófago ainda prismático. A regra de parada da seção 94 foi aplicada: nenhuma nova tentativa visual, nenhum R3 genérico e nenhum BD-WEB-10.

## Baseline e fontes

Branch inicial codex/bd-web-09r-r1-immersive-interior; HEAD inicial/final 04a01d269759aa299a10c05f04fc87a535e0af2a. Branch de trabalho codex/bd-web-09r-r2-archaeological-surfaces. Zero commits, tags, releases ou publicação. Backup prévio de 3590 arquivos, status/worktrees e hashes em evidence/baseline-location.json. Ambiente/migrations em evidence/environment.json: Node24.18, npm11.16, Next16.2.10, Three0.186, Prisma7.8, PostgreSQL18.4/14 migrations.

D05 R5/D06 R4 são autoridade geométrica; D07/D08/D09 originais reabertos são autoridade visual; D10/D13 apoio complementar. Quatro PDFs renderizados e sete fontes inspecionadas; hashes preservados. D01–D40 não alterados, D41 não criado. BD09R falhou pela maquete em corte; R1 fechou o interior mas manteve recortes fotográficos e sarcófago prismático.

## Estrutura, envelope e superfície

28 volumes, escala 1 unidade=1 metro, sceneId site17-main, origem, eixos, layout, unlock e hotspots preservados. Módulos estruturais, envelope, estações, UI e câmeras R1 byte-idênticos. Interior default e Archive preservados. R2 altera a representação secundária: 31 sólidos de pedra/envelope fundidos e 8 faces de relevo, total 39 entradas. Alturas continuam interpretativas. Limites gráficos de desgaste são inset, sem nova passagem, objeto ou arquitetura.

SURFACE-GEOMETRY-MANIFEST.md registra parentSurface, fonte, classe, método e maxDepthApproxVisual; esses valores não são medidas arqueológicas. Geometria subdividida por perfil, sem LOD dinâmico ou popping. Inscrições únicas nunca instanciadas. Objetos anteriores não aumentaram.

## Panel audit e material family

102 assets auditados individualmente: KEEP21 (Archive), TRANSFORM72, REPLACE9, REMOVE0. Os 102 arquivos históricos permanecem intactos. 24 novos WebP protegidos, oito regiões em três qualidades. Decisões em evidence/panel-audit.json.

Base weathered-limestone; variação tonal em world space; micro-normal neutro; roughness neutra contínua; escurecimento próximo ao piso e AO de contato anterior. R contém height proxy limitado, G detalhe tonal localizado de baixa amplitude, B suporte; sem albedo fotográfico opaco no Interior. Retificação dos originais, denoise leve, subtração luminosa de baixa frequência e tanh limitam o proxy. Sem extrusão individual de símbolos, espelhamento, síntese, tradução ou repetição de inscrições. PHOTO_DERIVED_RELIEF_APPROXIMATION, nunca profundidade calibrada.

RECTANGULAR_PHOTO_BOUNDARY_VISIBLE=NO; PHOTO_BOUNDARY=PASS restrito à ausência do recorte. ROUGHNESS_BOUNDARY_VISIBLE=NO; NORMAL_BOUNDARY_VISIBLE=NO como limite fotográfico. Isso não implica materialidade convincente: variação ampla/periódica e paredes demasiado lisas persistem.

## Ablação, relevo e close-ups

A BASE MATERIAL ONLY: base lisa. B BASE+MACRO: pouca diferenciação volumétrica percebida. C BASE+MACRO+RELIEF / PHOTO_DETAIL_OFF: relevo praticamente ilegível. D FINAL COMPOSITE: não recupera materialidade. **Ablação/PHOTO_DETAIL_OFF=FAIL.** BASE_SURFACE_ONLY também não alcança superfície arqueológica plausível.

Luz técnica deslocada em harness privado muda sombras gerais, mas não evidencia talha convincente. RELIEF_DEPTH=FAIL. Aumentar HIGH não resolveu; nenhuma nova tentativa após diagnóstico. Close-ups D07 wall, D08 wall, D09 wall, sarcófago, wall/floor e wall/ceiling: todos FAIL. Sarcófago tem espessura/cavidade e desgaste inset, mas ainda parece caixas; frente não parece foto colada, porém o relevo foi perdido. Encontros piso/teto mostram linhas de separação e leitura de peças montadas.

Photo-match R3: D07 PARTIAL, D08 PARTIAL, D09 PARTIAL apenas no reconhecimento arquitetônico/contextual; materiais/relevos NOT_REPRODUCIBLE nesta implementação. SURFACE_CONTINUITY=FAIL. Comparação BD09/BD09R/R1/R2 em evidence/visual-comparison; históricos sem close-up equivalente são explicitamente capturas de contexto. Sem retoque.

## Dez perguntas do gate visual

1. Predominantemente maquete? SIM.
2. Retângulos fotográficos identificáveis? NÃO.
3. Parede convincente em close-up? NÃO.
4. Relevo reage espacialmente de modo convincente? NÃO.
5. Material base arqueológico contínuo? NÃO, apesar de família tonal uniforme.
6. Sarcófago predominantemente prismático? SIM.
7. Encontros parecem montados? SIM.
8–10. D07/D08/D09 reconhecíveis? PARTIAL, arquitetura; decoração perdeu legibilidade.

TECHNICAL_VISUAL_GATE=FAIL. STANDARD falha; LOW também não é visualmente aceitável segundo o gate; HIGH não resolve.

## Performance

Close-up privado da antecâmara, mesma câmera nos três perfis; contabiliza submissão de sombras:

| Perfil | Triângulos | Draw calls | Materiais ativos | Texturas+sombras estimadas | Download |
|---|---:|---:|---:|---:|---:|
| LOW | 24254 | 16 | 13 | 10.22 MiB | 1.14 MiB |
| STANDARD | 102294 | 35 | 13 | 45.95 MiB | 3.56 MiB |
| HIGH | 189462 | 35 | 13 | 115.62 MiB | 6.86 MiB |

Scene payload 18441 bytes; runtime gzip 146679 bytes. Contagens por estações Player e os três viewports, tempos iniciais, materiais/relevo/final ready, memória decodificada e comparação BD09/BD09R/R1 em evidence/performance-r2.json. 12/13/13 texturas ativas no teste LOW/STANDARD/HIGH. Contadores DOM de materiais/texturas são estimativas; a medição direta traverseVisible é a autoridade. Memória GPU é estimativa RGBA+mipmaps+sombras, não memória total.

Geometria aumentou sem ganho visual proporcional: isso reforça FAIL, embora as medições estejam nos planning targets. LOW tem menor subdivisão e sombras desligadas. Sem LOD dinâmico; qualidade estável por seleção. KTX2/Basis não implementado: WebP máximo7MiB por perfil, memória estimada abaixo do teto; custo maior merece compressão futura, mas não explica nem justifica FAIL visual. Não usar mais polígonos indiscriminadamente. PHYSICAL_DEVICE_PERFORMANCE=NOT_TESTED; sem afirmação de GPU/headset/VR ready.

## Fairness, segurança e regressões

Sem medição, coordenadas UI, luz investigativa, wireframe, inspeção de materiais ou novas pistas. Nenhuma modificação em CP01–03, D39/D40, hints, narrativa ou authority. COMPLETE WITHOUT 3D preservado pelos percursos automatizados. Mesmo account/license/CP01, private/no-store, Vary Cookie, nosniff. Todos os 126 assets fora de public; oito proxies não ganham viewer/download dedicado. Scanners verificam chunks/SSR/props/metadata e fontes privadas. Debug/ablação/photo-match/luz técnica existem só nos bundles efêmeros de teste com conta legítima; não há query/flag comercial que os habilite.

Estado consolidado das 22 tarefas automatizadas: **PASS**; consultar evidence/regression-run.json para cada cenário. As suítes completas são 449 testes (423 anteriores preservados +26 novos), 24 arquivos. Primeira execução encontrou somente a importação BufferGeometryUtils ausente da allowlist BD06; adicionada especificamente, sem relaxar checks de host/imports. Logs finais test.log/integration.log determinam a repetição concluída.

Preview nominal: mobile390×844, tablet768×1024, desktop1440×900 PASS, sem overflow/console errors/requests externos inesperados. Login/licença/unlock, Interior/estações/sarcófago/hotspots, Archive, qualidade, fechar/refresh/reabrir verificados. Foco, teclado, Escape/Tab, reduced motion e fallback textual preservados. Context loss/retry preserva modo/estação/qualidade; materiais/geometria recarregam.

Falhas de features albedo/normal/roughness/AO/mask/geometria foram injetadas nos bundles privados. Como R/G/B são empacotados, falha HTTP derruba os canais juntos: teste separado de cada t01–t08 verifica fallback neutro, navegação e Archive. As imagens de falha comprovam execução, não qualidade visual. Nenhuma falha altera epoch/revision.

## Builds e preview

Build principal, host e standalone PASS. Host/standalone têm os mesmos208 arquivos de produto. Main usa .next-r2 para preservar cache e preview R1 durante a compilação; sem exclusão forçada. Nenhuma migration nova. Preview final ativo: http://127.0.0.1:3108/beyonddiscovery/archive/bd-101/record/fa-04 → Abrir reconstrução 3D. Autenticação/licença mantidas. Nenhum e-mail enviado ou código comercial criado.

## Human gates e decisão

CP01_PLAYER_BLIND, CP02_PHYSICAL_OVERLAY, CP03_PLAYER_BLIND e SITE17_ARCHAEOLOGICAL_SURFACE_REVIEW=NOT_TESTED. Gates humanos históricos preservados. Não há aprovação humana implícita.

**PARADA por seção94.** Nenhum BD-WEB-10, WebXR, VR, teleport, controllers ou headset. Não criar R3 automático. Próxima decisão humana deve escolher intervenção específica: validar em uma única região D08 a recuperação de formas rasas documentadas com segmentação/contornos supervisionados e amostragem suficiente; substituir variação periódica por material pétreo coerente não repetitivo; tratar o sarcófago com malha secundária contínua de borda/cavidade dentro do envelope congelado. Essa recomendação não foi executada.

A redução de contraste fotográfico eliminou o recorte à custa de reconhecimento; o proxy automático e a tesselação atual não entregaram a forma. Próxima intervenção precisa provar materialidade e relevo em ablação/close-up antes de ampliar para o sítio. Sem depender de sombras dramáticas ou aumento global de polígonos.

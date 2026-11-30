# BD-WEB-08 — Hints, player guidance & playtest refinement

**BD-WEB-08 — PASS: SISTEMA PRONTO PARA PLAYTEST.** Validação local concluída em 10/09/2026. Não significa playtest físico aprovado. Escopo completo: anexos 1–39 e continuação 40–65.

## Baseline

Relatório real BD-WEB-07 lido antes das alterações. Branch inicial codex/bd-web-07-account-licensing; HEAD inicial 04a01d269759aa299a10c05f04fc87a535e0af2a. Snapshot de 737 arquivos modificados/não rastreados em C:/Users/giova/AppData/Local/Temp/bd-web-08-baseline-20260910-192105/baseline.json, incluindo status, worktrees, espaço livre, versões, migrations e resposta do preview. Branch de trabalho codex/bd-web-08-player-guidance, mantendo o checkout com toda a fundação local não commitada. Nenhum reset de Git, commit, tag, release ou publicação.

Node 24.18.0, npm 11.16.0, Next 16.2.10, Prisma 7.8.0; PostgreSQL local existente 18.4, loopback 55432. Baseline de fontes inclui conta/licença, política de cookie, deployment config, answer policies, Field Archive, mídia, progress events e HMAC. As evidências BD07 são preservadas como referência anterior, sem serem apresentadas como teste novo.

## Hint policy e guidance

Nove textos em hints.server.ts, somente servidor. answer-policy.server.ts mantém a função de validação e reexporta hint; as respostas canônicas e versões permanecem intactas. Hints são reconstruídas pelos mesmos recibos legítimos e não concedem checkpoint. Não há Hint 4. O título e texto de pistas futuras não são enviados ao cliente; somente o nível legitimamente revelado aparece no snapshot.

Ordem 1→2→3 e confirmação de 3 mantidas na autoridade. O diálogo nativo oferece Tab, Shift+Tab, Escape, cancelamento e retorno ao botão. O reveal foca a última pista, com lista aria-live polite. Campo de resposta e botão de validação antecedem a assistência secundária. Instruções básicas não consomem pistas.

Erro: “A resposta ainda não corresponde à conferência.” Sucesso: “CONFERÊNCIA VALIDADA”. Nenhum feedback de proximidade. Histórico legítimo permanece após logout/login; reset limpa hints sem alterar licença. Textos antigos sobre “sem conta” foram corrigidos. Duração editorial alinhada à meta 120–150 minutos.

A auditoria completa de copy está em bd-web-08/HINT-COPY-AUDIT.md. CP01 exige leitura de P1/P2 e cálculo; CP02 exige manipulação física; CP03 exige exclusão fundamentada e formulação própria.

## Playtest model e privacidade

BD_PLAYTEST_MODE=on é necessário; OFF por padrão. Também é exigido BD_PLAYTEST_SECRET com pelo menos 32 caracteres e runtime permitido. development/test são recusados sob NODE_ENV=production. isolated-test exige banco local da allowlist BD07 em 127.0.0.1:55432. authorized-playtest exige adicionalmente BD_PLAYTEST_AUTHORIZED=1. Runtime comercial normal falha fechado mesmo se receber MODE=on.

Mesmo no modo permitido, só há observação após clicar “Iniciar observação deste playtest”. O aviso descreve os dados coletados. Conta/licença continuam exigidas; o modo não concede entitlement. Para participantes sem credenciais pessoais, o moderador pode preparar a licença de teste isolada já autorizada em BD07. Não existe email fixo ou segredo em query string para acesso.

Cookie HttpOnly host-only, SameSite=Lax e Secure no build de produção, path configurado por BD06. Capability aleatória, hash no banco. Label PT aleatório. O vínculo com investigação/epoch é HMAC com segredo próprio de playtest, sem accountId, email ou FK para progresso comercial. Trata-se de pseudonimização técnica, não promessa de anonimato irreversível. Não há IP, fingerprint, localização, mouse, gravação de tela ou biblioteca de analytics.

BdPlaytestSession, BdPlaytestEvent e BdPlaytestReview são tabelas separadas, migration aditiva 000013_bd_playtest. Nenhuma coluna de telemetria em ProgressReceipt. Eventos não contêm texto da resposta, senha, código, cookie, token ou notas. Tentativas são numeradas sob lock e deduplicadas por operação. Eventos observados: início, estágio, checkpoint visto, tentativa aceita/rejeitada, pistas 1/2/3, checkpoint concluído, milestone, primeiro acesso observado a registro, conclusão até D40 e abandono por encerramento explícito.

A observação de mutações ocorre depois da transação da autoridade: falha de telemetria não desfaz progresso. Uma falha nessa janela pode deixar lacuna; não se inventa recuperação de interação que não foi observada. Visitas a checkpoint/registro são discretas e deduplicadas, sem heartbeat. Limite de 5000 eventos por sessão. Uma observação por investigação/epoch; reinício requer encerramento explícito da observação anterior e novo opt-in. Perda do cookie de playtest não é recuperação silenciosa de tracking.

## Human gates e checklist físico

CP01_PLAYER_BLIND, CP02_PHYSICAL_OVERLAY e CP03_PLAYER_BLIND começam NOT_TESTED. A engine e a interface do jogador não alteram gates. Somente script local de revisão com --human-review e runtime autorizado aceita decisão explícita. O encerramento web registra intervenção e notas opcionais privadas; não define homologação física.

Checklist CP02: D22_PRINTED_100_PERCENT, D26_TRANSPARENCY, FIT_TO_PAGE_DISABLED, MAP_FRAME_ALIGNED, R4_ALIGNED, P12_ALIGNED, TRANSFER_LINE_UNAMBIGUOUS, H3_INTERCEPTED, DISTANCE_APPROX_125M, PRINTER_RECORDED e MECHANICAL_DIFFICULTY. Valores YES/NO/NOT_CHECKED. Impressora e notas opcionais são restritas à revisão; não saem no relatório agregado.

PHYSICAL_OVERLAY_VALIDATED = HUMAN DECISION. Nenhum playtest físico humano foi executado neste marco. Gates reais permanecem NOT_TESTED. Testes automatizados exercitam a gravação de estados exclusivamente em registros fictícios descartáveis; isso não é evidência física.

## Ferramentas operacionais

- scripts/bd-web-08-playtest-report.mjs: READ ONLY, --expeditionId, --from, --to, --sessions; JSON e --markdown. Sem resposta textual nem notas livres. --input aceita somente arquivo explicitamente marcado FICTIONAL TEST FIXTURES.
- scripts/bd-web-08-fixtures.mjs: cinco cenários fictícios em arquivo; não grava no preview.
- scripts/bd-web-08-playtest-review.mjs --session=UUID --input=ARQUIVO_PRIVADO --human-review: decisão do moderador e checklist.
- scripts/bd-web-08-playtest-cleanup.mjs --sessions=UUIDS --source=FIXTURE: dry-run por padrão. Para aplicar, --apply --confirm=PLAYTEST_ONLY. Apenas BdPlaytestSession e filhos por FK; não apaga contas, licenças ou recibos. Não define retenção comercial nem agenda limpeza.

Report inclui total/conclusão/abandono, duração média/mediana/min/max, distribuição, detalhes por checkpoint, tentativas, nível máximo de pista (faixas mutuamente exclusivas), intervenção e gates humanos. Duração-alvo analisa sessões concluídas não parciais. Tempo ativo é null: o tempo entre eventos inclui trabalho físico e pausas. Lacunas >=15 minutos são apenas sinais observáveis.

Thresholds iniciais configuráveis por --thresholds=JSON: mínimo 3 sessões; maioria 0,5; uso de Hint 2/3 0,4; esclarecimento/assistência 0,4; checkpoint médio 45 min; intervalo longo 15 min. RED: maioria não conclui, Hint 3 insuficiente, assistência direta frequente ou gate humano FAIL. YELLOW: uso elevado de Hint 2/3, tempo ou esclarecimento leve. GREEN: maioria conclui sem predomínio de pistas fortes. Amostra menor gera INSUFFICIENT_DATA. Sem respostas textuais, interpretação estrutural recorrente exige anotação humana. Nenhuma classificação altera puzzle, documento ou gate.

Fixtures: rápido sem hints; médio com Hint 1; travado com Hint 3; abandono CP02; conclusão assistida. Resultado esperado: 5 sessões, 4 concluídas, 1 abandonada, mediana 135 min, média 133,75 min. Nenhum desses números é resultado de jogador real.

## Verificação e limites

Resultados e capturas em bd-web-08/evidence. Todos os gates abaixo passaram no escopo indicado.

| Gate                                                           | Evidência / resultado                                                                                                                                      |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| npm run lint                                                   | PASS; evidence/lint.log                                                                                                                                    |
| npm run typecheck                                              | PASS; evidence/typecheck.log                                                                                                                               |
| npm run test -- --maxWorkers=2 --testTimeout=30000             | 329/329, 20 arquivos; evidence/test.log                                                                                                                    |
| npm run test:integration -- --maxWorkers=2 --testTimeout=30000 | 329/329, 20 arquivos; evidence/integration.log                                                                                                             |
| npm run build                                                  | PASS, 144 páginas estáticas; evidence/build.log                                                                                                            |
| Builds host e standalone                                       | PASS, mesmos 66 arquivos; evidence/build-host.log e build-standalone.log                                                                                   |
| Prisma validate / migrate status                               | PASS, 13 migrations em dia; evidence/prisma-validate.log e migrate-status.log                                                                              |
| Migration integrity                                            | 13 checksums iguais aos arquivos; índices/17 constraints do gate histórico presentes; evidence/production-host/migration-results.json                      |
| git diff --check                                               | PASS; evidence/diff-check.log                                                                                                                              |
| Prettier restrito                                              | 65 arquivos adicionados/alterados; evidence/format-scope.json                                                                                              |
| Copy + client bundle                                           | 9 pistas e 22 chunks públicos, sem vazamento; evidence/spoiler-audit.json                                                                                  |
| Guidance no navegador                                          | Host e standalone em 390×844, 768×1024 e 1440×900; mais percurso sem hints; evidence/guidance/*/results.json                                               |
| Playtest autorizado                                            | Host/mobile e standalone/desktop: início, visitas, tentativas, hints, conclusão, revisão e abandono explícito após reset; evidence/playtest/*/results.json |
| Account/licensing                                              | 11 cenários: cadastro/verificação/login/logout/reset de senha, ativação, claim, revogação, retomada e portabilidade; evidence/accounts/results.json        |
| Field Archive regressão                                        | 3 viewports, deep links, masking, mídia, teclado, filtros, reset, offline e homepage; evidence/production-host/browser-results.json                        |
| Hardening                                                      | 8 cenários; evidence/production-host/hardening-browser-results.json                                                                                        |
| Produção/CSRF/backend indisponível                             | 5 cenários; evidence/security/results.json                                                                                                                 |
| Restart/multi-instance                                         | 12 cenários, 9 inicializações, backup/restore histórico; evidence/production-host/restart-recovery-results.json                                            |
| Relatório fictício                                             | 5 sessões, 4 concluídas, 1 abandono, mediana 135 min; filtros verificados; evidence/fixture-report.json e fixture-filter-report.json                       |
| Limpeza isolada                                                | 6 registros de browser fictícios removidos; contas/licenças/recibos idênticos antes/depois; evidence/cleanup-isolation.json                                |
| Preview                                                        | 3 viewports, login, licença, hint, refresh, logout/login, arquivo e mídia; evidence/preview/results.json                                                   |
| Preview sem telemetria                                         | 0 sessões, 0 eventos; evidence/preview-playtest-off.json                                                                                                   |
| Contas e HMAC                                                  | Test, restore e preview sem inconsistências; evidence/accounts-integrity-_.json e progress-audit-_.json                                                    |
| Portabilidade e baseline                                       | PASS; evidence/portability.json e source-and-baseline.json                                                                                                 |

A auditoria final do preview verificou 28 investigações, 43 epochs, 179 recibos e 199 operações. A pista solicitada na validação da prévia foi mantida legitimamente, sem reset. O health check antigo ainda nomeia a migration de progresso 000011; o gate separado confirma o schema com 000013. O restore histórico testa fixtures anônimas das quatro tabelas de progresso; não substitui uma exportação comercial completa de contas/licenças, limitação já registrada no BD07.

### Revisão visual e acessibilidade

147 capturas de guidance e 48 do roteiro de playtest, além da regressão anterior e preview. Estados A–G produzidos; capturas representativas de mobile/tablet/desktop inspecionadas visualmente. Hierarquia questão → resposta → validar → pistas secundárias preservada. Nenhuma pista futura ocupa espaço ou recebe preview. O diálogo de Hint 3 cabe no celular e mantém o foco no modal.

Tab, Shift+Tab, Enter, Space, Escape, foco após reveal, foco de retorno após cancelamento, aria-live, labels sem resposta, reduced motion, ausência de overflow e botões >=44px verificados. Contraste da orientação: 6,37:1, superior a 4,5:1. A orientação ocupa a mesma largura do input, inclusive 296px no viewport de 390px. Verificação técnica e visual; nenhuma sessão humana com tecnologia assistiva foi presumida.

Network audit: nenhuma requisição externa/analytics; após estabilização não surgem requisições periódicas. Contagens incluem assets, navegação, autenticação, refresh e actions do roteiro completo. Pistas continuam texto sem biblioteca adicional. Logs técnicos verificados sem a resposta sintética de teste. Capturas automáticas são exclusivamente evidências com dados fictícios; o produto não grava telas de participantes.

### PREEXISTING versus INTRODUCED

PREEXISTING: 737 arquivos locais do baseline, conta/entitlement BD07, provider comercial de email pendente, e helper de backup/health histórico. Alterações locais não relacionadas preservadas; nenhum teste anterior foi removido ou reduzido.

INTRODUCED: 12 arquivos de produto novos, 10 arquivos de produto adaptados e schema aditivo (11 alterações sobre o baseline). Comparação confirma 667 arquivos protegidos intactos, zero ausentes e funções canônicas de resposta idênticas. Foram corrigidos durante a validação: foco antecipado ao DOM, colisão do nome de classe de guidance, projeção de revisão versus sequência e distinção entre ausência de revisão e ausência de intervenção. Nenhuma falha desses gates ficou aberta.

O harness BD08 copia os anteriores sem alterá-los: troca somente o destino das evidências, a expectativa da nova mensagem editorial e permite H-3 exclusivamente nas pistas de CP03, como este marco exige. Mantém a proibição no CP02 e todas as demais verificações.

### Preview e operação

URL real: http://127.0.0.1:3108/beyonddiscovery/ . Login: /beyonddiscovery/account/login. Conta licenciada de teste permanece disponível em C:/Users/giova/AppData/Local/Temp/bd-web07-preview-access/LEIA-ME.txt, fora do Git.

Launcher: C:/Users/giova/AppData/Local/BD-Web04-Postgres/start-preview-web08.ps1. Playtest OFF por padrão; o parâmetro explícito -Playtest habilita a oferta de observação no ambiente local permitido, mas o jogador ainda precisa clicar para iniciá-la. Segredo de playtest separado no arquivo privado playtest-runtime.json. Não iniciar outro processo na mesma porta; encerrar o launcher atual antes de trocar o modo. Testes auxiliares foram encerrados; preview mantido ativo.

Revisão operacional: copiar bd-web-08/MODERATOR-REVIEW-TEMPLATE.json para um arquivo privado, preencher somente depois do teste humano e chamar o script com --human-review. O relatório de banco exclui source FIXTURE por padrão; --source=FIXTURE permite analisar explicitamente dados fictícios. Sem revisão explícita, intervenção é NOT_REVIEWED; não se presume NO_INTERVENTION. reviewedAt registra revisão explícita, enquanto os três gates continuam com estados independentes.

### Decisão e Git

CP01_PLAYER_BLIND = NOT_TESTED. CP02_PHYSICAL_OVERLAY = NOT_TESTED. CP03_PLAYER_BLIND = NOT_TESTED. Checklist preparado; validação humana executada: NÃO.

Branch final codex/bd-web-08-player-guidance; HEAD final 04a01d269759aa299a10c05f04fc87a535e0af2a; commits criados: 0. Nenhum deploy público, domínio, release ou tag. Pendência para homologação física: executar o playtest real e obter as três decisões humanas.

Skills utilizadas: Next.js para fronteiras servidor/cliente; React best practices para revisão de componentes; agent-browser/agent-browser-verify para roteiro de verificação. CLI agent-browser indisponível, portanto execução por Playwright instalado com Edge headless. Nenhuma biblioteca pesada adicionada.

Não alterados: D01–D40, envelopes, respostas, narrativa, HMAC, epochs/revisions, idempotência, replay, rate limits de progresso/conta, permissões de mídia. Provider comercial de email permanece pendente conforme BD07 e não faz parte deste marco. Field Sheet é Markdown exclusivo do moderador e marcado spoiler-sensitive.

Próximo marco: executar playtest físico observado com os impressos reais, especialmente D22+D26, e registrar os três gates humanos antes de homologar o BD-101.

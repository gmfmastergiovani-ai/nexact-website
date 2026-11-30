# BD-WEB-04 — DURABLE PROGRESS PERSISTENCE & RECOVERY

Status: BD-WEB-04 PASS. Data: 2026-09-10.

## Baseline e escopo

Projeto: C:/Users/giova/OneDrive/Documentos/NEXACT Website.
BD-WEB-03 PASS confirmado em docs/BD-WEB-03-HARDENING-REPORT.md.
Branch inicial verificada: codex/bd-web-03-checkpoint-hardening.
HEAD verificado: 04a01d269759aa299a10c05f04fc87a535e0af2a.
Branch de trabalho: codex/bd-web-04-durable-progress.

Snapshot anterior às alterações, incluindo cópias, SHA-256, status, worktrees, versões, espaço e nomes das variáveis de ambiente:
C:/Users/giova/AppData/Local/Temp/bd-web-04-baseline-20260910-084317/baseline.json.
Node 24.18.0, npm 11.16.0, Next.js 16.2.10. Espaço inicial: 42.987.433.984 bytes.
Comparação dos 176 arquivos do snapshot: somente actions.ts, authority.server.ts e use-authority.ts foram alterados. O schema Prisma e o workflow CI receberam acréscimos; a formatação preexistente foi preservada.
Os demais worktrees, mudanças anteriores, PDFs D01–D40, conteúdo físico, narrativas, UI e políticas de resposta permanecem intactos. Não houve commit, deploy, release ou tag.

O anexo recebido termina na seção 36, em “http://127.0.0”. O preview usa a porta local 3108 do marco anterior.

## Implementação

A autoridade síncrona do BD-WEB-03 permanece como engine. DurableProgressAuthority executa a engine em uma unidade de trabalho de PersistentProgressRepository, que usa a infraestrutura PostgreSQL/Prisma existente. Não foi adicionada dependência npm ao projeto nem criado banco cloud.

Cada transação usa pg_advisory_xact_lock sobre o hash da chave da sessão, inclusive na criação. O bloqueio é compartilhado por processos e conexões independentes. A atualização do head exige CAS sobre revision + currentEpoch; unicidade e foreign keys reforçam sequência, idempotência e associação de época. Eventos, head, tentativas, epoch e operação são confirmados juntos. Uma falha reverte tudo; logs de aceitação só são emitidos depois do commit.

A transação carrega o head persistido, confere contagens/revisões/hashes, verifica HMAC e deriva novamente as transições. Prefixos de cadeias, localStorage e recibos enviados pelo cliente não estabelecem autoridade. Eventos antigos permanecem ligados às épocas encerradas por reset. A revisão global continua monotônica. Tentativas sobrevivem ao reset.

Timestamps são gravados/lidos em UTC, inclusive em conexões configuradas com outro fuso. eventJson é TEXT para preservar a ordem canônica das propriedades utilizadas pelos hashes do BD-WEB-03. A sequência canônica continua iniciando em zero.

## Schema e migração

Migração: prisma/migrations/000011_bd_durable_progress/migration.sql.

- BdExpeditionSession: hash do token, expedição, head, época atual, revisão, tentativas, timestamps, status e accountId nullable.
- BdProgressEpoch: revisão base/final, head, contagem e encerramento de cada época.
- BdProgressReceipt: evento, versão de política, sequência, hashes, assinatura e timestamps.
- BdIdempotencyRecord: chave única por sessão/época, digest do comando, status e revisão resultante.

Não se persiste cookie bruto, resposta completa, IP ou fingerprint.
As operações permanecem duráveis mesmo quando saem da janela de 128 itens carregados pela engine: uma repetição busca explicitamente a chave solicitada no banco.

PostgreSQL nativo 18.4 foi preparado em C:/Users/giova/AppData/Local/BD-Web04-Postgres, escutando somente 127.0.0.1:55432, sem serviço Windows.
Distribuição local isolada: @embedded-postgres/windows-x64@18.4.0-beta.17; o executável reporta PostgreSQL 18.4. O download EDB não respondeu; o pacote foi obtido fora do projeto. package.json e package-lock.json foram preservados.

Bancos isolados: bd_web04_test, bd_web04_restore e bd_web04_preview; schema public.
As 11 migrações foram efetivamente aplicadas. prisma validate e migrate status passaram.
scripts/bd-web-04-migration-check.mjs compara os checksums dos arquivos com _prisma_migrations e verifica constraints/índices no banco. O gate não utiliza SKIP_DB_MIGRATIONS.
O build usa a opção preexistente para não reaplicar migrações; sua aprovação é separada do gate de migração executado.

O novo job CI bd-durable-progress fornece PostgreSQL 18.4, aplica migrações e executa integração/health/audit. Foi preparado, mas não executado em GitHub neste marco.

## Configuração, sessões e operação

Autoridade durável é o padrão. Requer DATABASE_URL e BD_PROGRESS_SECRET estável de pelo menos 32 caracteres.
BD_PROGRESS_REPOSITORY=postgres é opcional quando se usa o padrão.
single-process-memory só é aceito explicitamente fora de produção; nunca é um fallback automático.
Configuração ausente ou indisponibilidade bloqueiam as ações autoritativas, mantendo a landing pública disponível.

O cookie funcional tem aleatoriedade de 256 bits, HttpOnly, SameSite=Lax, caminho /beyonddiscovery, Secure em produção e renovação de 30 dias. O banco usa SHA-256 da chave expedição + token. A sessão expira após 30 dias sem atividade. Uma sessão expirada não reativa autoridade; o cookie é encerrado e a UI orienta iniciar uma nova investigação.

Sessões expiradas e seus registros ficam disponíveis até 90 dias da última atividade. A retenção aplicada marca EXPIRED e, após esse prazo, remove a sessão e dependências. A manutenção usa o mesmo bloqueio da autoridade e revalida a expiração após adquirir o lock, em lotes máximos de 100 sessões. É necessário executar a manutenção periodicamente no ambiente operacional; não foi criado agendamento cloud. Repetir os lotes enquanto processed for positivo. O modo padrão só informa as contagens.

Histórico de resets de uma sessão ativa é mantido para auditoria durante sua vida útil; o descarte acompanha a política de inatividade da sessão. A política comercial/LGPD definitiva deve ser estabelecida antes do lançamento.

Com DATABASE_URL e BD_PROGRESS_SECRET fornecidos ao processo, comandos internos:

```text
node --conditions=react-server scripts/bd-web-04-audit.mjs
node --conditions=react-server scripts/bd-web-04-audit.mjs health
node --conditions=react-server scripts/bd-web-04-audit.mjs retention
node --conditions=react-server scripts/bd-web-04-audit.mjs retention-apply
node scripts/bd-web-04-migration-check.mjs
```

audit e retention são somente leitura por padrão. retention-apply é uma operação explícita de manutenção. BD_AUDIT_OUTPUT pode apontar para um relatório interno. Não há endpoint público de auditoria.
O health check confere migração, segredo, versão e leitura/escrita com rollback da sonda.
O audit verifica todas as épocas, encadeamento, assinatura, política, transições, head, revisões, idempotência, contagens globais e órfãos. Não repara registros.
Erros públicos são genéricos; diagnósticos técnicos não registram segredo, cookie ou resposta.

## Backup, restore e transição

Backup precisa incluir as quatro tabelas BD em um snapshot consistente e os registros de migração. O segredo deve ser guardado separadamente, com controle de acesso; não vai para tabelas nem para o relatório.
O teste local exporta JSON para arquivo privado temporário, lê esse arquivo, restaura as quatro tabelas num banco limpo com migrações aplicadas e recupera a mesma sessão/receipts/completion.

Perder BD_PROGRESS_SECRET impede validar recibos históricos. Trocar o segredo sem estratégia de versões também invalida as assinaturas existentes. signatureVersion 1 está preservada; uma rotação futura exige chaveiro/versionamento e migração deliberados.
Restaurar um backup anterior pode perder progressão legítima e ressuscitar uma época que já havia sido resetada. Deve-se tratar a restauração como recuperação operacional controlada, incluindo política para sessões/cookies; o cache do navegador não supre o histórico perdido.

Sessões antigas exclusivamente em memória não têm fonte durável verificável. Podem começar nova autoridade no novo repository. Cache v2/v3 ou recibos locais isolados nunca são promovidos para reconstruir essa autoridade. accountId nullable permite futura associação de conta sem reescrever os recibos.

## Ajustes encontrados durante os gates

A constraint de sequência foi ajustada ao contrato existente iniciado em zero; as migrações foram reaplicadas somente no banco de teste descartável. As transações usam UTC, com teste do timestamp real gravado e recuperação por uma conexão em outro fuso.

A renovação do cookie em Server Actions expôs um ciclo de recuperação no cliente: um objeto Expedition equivalente recebido por RSC recriava o efeito inicial. O hook agora mantém o callback atualizado por referência e vincula a inicialização à identidade da expedição. A renovação por atividade, a fila de recuperação, storage/focus/online e BroadcastChannel continuam funcionando. O fluxo de navegador aguarda a rede estabilizar em cada etapa e passou nos três viewports; os oito cenários entre abas também passaram.

No harness HTTP entre portas, o cookie Secure observado no navegador é encaminhado explicitamente; o cliente HTTP de teste não aplica a exceção de loopback do Chromium. O teste verifica status da ação, estado e recibos, além de HTTP 200. A janela de rate limit usa oito tentativas recentes. Backup/restore usam transação com timeout de 30 segundos, após um timeout local de 5 segundos ter revertido integralmente uma tentativa de restore.

Uma execução com concorrência padrão atingiu o timeout do teste preexistente intelligent-sync sob pressão de memória. A repetição integral com dois workers passou; nenhum teste ou critério preexistente foi alterado.

## Evidências e gates

Os gates abaixo foram executados no código final:

| Gate                                                             | Resultado                                                                                           |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| npm run lint                                                     | PASS                                                                                                |
| npm run typecheck                                                | PASS                                                                                                |
| npm run test -- --maxWorkers=2                                   | PASS — 263/263; 16 arquivos                                                                         |
| npm run test:integration -- --maxWorkers=2                       | PASS — 263/263; 16 arquivos                                                                         |
| PostgreSQL integration                                           | PASS — 24 testes novos; 239 anteriores preservados                                                  |
| npm run build                                                    | PASS — 143 páginas geradas                                                                          |
| git diff --check                                                 | PASS                                                                                                |
| Prettier escopado                                                | PASS — somente arquivos deste marco                                                                 |
| Schema / migração real                                           | PASS — 11 migrações, checksums iguais, quatro checks e índices presentes                            |
| Health interno                                                   | PASS — leitura/escrita com rollback                                                                 |
| Restart / duas instâncias                                        | PASS — 12 cenários, nove processos iniciados, portas 3111/3112                                      |
| Backup / restore                                                 | PASS — arquivo lógico lido e restaurado em bd_web04_restore; mesma sessão e completion              |
| Browser 390×844 / 768×1024 / 1440×900                            | PASS — 33 screenshots; zero overflow, console errors ou requests externos                           |
| Hardening entre abas                                             | PASS — oito cenários preservados                                                                    |
| Produção sem configuração / banco inacessível / memória proibida | PASS — quatro cenários fail-closed, landing disponível                                              |
| Bundle cliente final                                             | PASS — 21 arquivos JS/map, nenhum marcador sensível ou segredo                                      |
| Integridade do banco de teste                                    | PASS — uma sessão, quatro épocas, 13 recibos, 15 operações, zero inconsistências                    |
| Integridade do preview                                           | PASS — sete sessões, 13 épocas, 58 recibos, 64 operações, zero inconsistências                      |
| Preview reaberto                                                 | PASS — autoridade pronta; uma recuperação inicial e nenhuma requisição adicional após estabilização |

As duas execuções de 263 testes exercitam os mesmos 263 testes do projeto; não representam 526 testes distintos.
Além dos três viewports, passaram offline, falha de localStorage e preservação da homepage NEXACT.
A auditoria não modificou ou reparou as cadeias. O gate PostgreSQL também corrompeu eventType, sequence, previousReceiptHash e signature em fixtures isoladas e confirmou fail-closed, incluindo épocas antigas e truncamento do head.

Arquivos de evidência em docs/bd-web-04/evidence:
test-results.json, integration-results.json, migration-results.json, health-results.json, integrity-results.json,
restart-recovery-results.json, browser-results.json, hardening-browser-results.json, security-results.json,
preview-results.json e preview-integrity-results.json.
Logs de lint, typecheck e build em docs/bd-web-04.

Os scripts de navegador reutilizam Playwright/Edge disponíveis no ambiente; agent-browser não estava instalado. Nenhuma dependência de navegador foi adicionada ao produto.

## Preview e limites

Preview ativo e verificado: http://127.0.0.1:3108/beyonddiscovery/archive/bd-101.
O preview usa bd_web04_preview e segredo local estável fora do Git, separado das fixtures destrutivas dos testes.
Configuração local privada: C:/Users/giova/AppData/Local/BD-Web04-Postgres/runtime.json.
Launcher local: C:/Users/giova/AppData/Local/BD-Web04-Postgres/start-preview.ps1. Ele reutiliza o banco e o segredo estáveis e inicia o preview na porta 3108.
Não copiar essa configuração para produção.

A validação cobre processos locais independentes e PostgreSQL real. Não representa implantação cloud, ensaio de carga, alta disponibilidade, rotação de chave ou política comercial concluída.

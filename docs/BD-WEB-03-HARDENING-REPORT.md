# BD-WEB-03 — CHECKPOINT & UNLOCK ENGINE HARDENING

Data: 2026-09-10. Status: PASS.

## Baseline e escopo

Projeto oficial: C:/Users/giova/OneDrive/Documentos/NEXACT Website.
Baseline BD-WEB-02 PASS confirmado em docs/BD-WEB-02-RECONCILIATION-REPORT.md.
Branch inicial codex/bd-web-02; HEAD verificado 04a01d269759aa299a10c05f04fc87a535e0af2a.
Branch deste marco: codex/bd-web-03-checkpoint-hardening. Nenhum commit, publicação, tag ou release criado.

Baseline completo (branch, HEAD, status, worktrees, versões, espaço, cópias e SHA-256):
C:/Users/giova/AppData/Local/Temp/bd-web-03-baseline-20260910-080022/baseline.json.
Node v24.18.0, npm 11.16.0, Next.js 16.2.10. Espaço inicial: 43.609.640.960 bytes livres.
O repositório já tinha alterações locais do BD-WEB-00/01/02, em grande parte não rastreadas. Foram preservadas. A branch usa o checkout existente com snapshot completo; não foi criado worktree a partir de um HEAD que excluiria esses arquivos locais.

O pedido recebido termina na seção 27, permitindo implementação local/server-memory/dev. Não foi inferido escopo adicional.

## Gate documental

O usuário confirmou externamente a reunião/conferência D01–D40 e as revisões críticas: D05 R5, D06 R4, D16 R2, D17 R3, D18 R3, D22 R2, D25 R2, D27 R2, D29 R2, D30 R2, D36 R3, D37 R2, D38 R3, D39 R2 e D40 R2. Essa confirmação supera a limitação documental registrada no BD-WEB-02; não representa uma nova auditoria de PDFs realizada neste marco.

Nenhum PDF foi editado ou regenerado. Não há D41. Envelopes I D01–D14, II D15–D21, III D22–D40 preservados.

## Arquitetura e autoridade

Local experience state contém somente apresentação (started/revealed) e cache de recibos. Authoritative progress state é reconstruído no servidor a partir dos eventos aceitos. Completed, milestones, hints e completion nunca são importados de booleanos/arrays arbitrários do localStorage.

A sessão anônima utiliza token aleatório de 256 bits em cookie funcional HttpOnly, SameSite=Lax, restrito ao caminho /beyonddiscovery, com Secure em produção e duração de 30 dias. Cada expedição tem sua própria sessão. Sem marketing, fingerprinting, autenticação obrigatória ou tracking externo.

Abstrações: ProgressRepository, ReceiptStore, SessionResolver e ProgressAuthority. O SessionRecord prevê accountId opcional para futura associação autenticada. A engine recebe configuração e políticas por dependência; o teste BD-102 simulado reutiliza a mesma engine.

Adaptador atual: memória de um único processo Node, compartilhada no runtime. As mutações são síncronas, sem await entre leitura e atualização, serializando as transições dentro desse processo. Limite de 1.000 sessões e expiração por inatividade de 30 dias; não é um backend distribuído. Um adaptador persistente deverá fornecer transações/compare-and-swap e persistência do head/epoch antes do uso comercial com múltiplas instâncias.

## Recibos, eventos e state machine

ProgressReceipt: receiptId, sessionId público, expeditionId, epoch, progressVersion 1, sequence, issuedAt, previousReceiptHash, payloadDigest, event, signatureVersion 1 e assinatura HMAC-SHA-256.

A assinatura autentica todos os campos canônicos. Comparação de assinatura usa timingSafeEqual. O encadeamento inclui o hash do recibo anterior e o digest do evento; não inclui a resposta completa do jogador. A cadeia é verificada e os eventos reexecutados antes de derivar o estado. Cadeia autoritativa inválida falha fechada. Uma cópia local truncada, ausente ou adulterada é substituída pela autoridade; um prefixo assinado sozinho não é prova de que representa o head atual.

Eventos: CHECKPOINT_ACCEPTED, MILESTONE_CONFIRMED, HINT_REVEALED, EXPEDITION_RESET, EXPEDITION_COMPLETED.
Funções centrais: canAttemptCheckpoint, canConfirmMilestone, canUnlock, validateTransition e deriveProgress.
Unlocks são derivados de checkpoints/milestones; não são armazenadas flags documentais redundantes.

Sequência preservada:
D01–D14 → CP01 → D15–D21 → leitura Envelope II → D22–D26/CP02 → D27–D38/CP03 → D39 → leitura D39 → D40 → leitura D40 → conclusão.
Leituras continuam sendo milestones de confirmação física, não puzzles digitais.

## Idempotência, replay e concorrência

Cada mutação inclui epoch, revision e idempotency key. O servidor vincula a chave ao digest do comando. Reenvio igual retorna estado atual sem emitir evento extra; chave reutilizada para payload diferente é rejeitada. Checkpoints/milestones já aprovados e hints já reveladas também são idempotentes. Há até 128 chaves recentes por sessão, sem armazenar a resposta em texto nesses registros.

Revision conflitante exige reconciliação; a UI recebe o snapshot atual. Reset confirmado pode prevalecer sobre uma revisão mais recente da mesma epoch, troca a epoch e inicia uma nova cadeia com EXPEDITION_RESET. Pedidos da epoch antiga são rejeitados, inclusive o replay de um reset antigo. O contador de tentativas sobrevive ao reset.

A UI aplica somente snapshots recebidos do servidor e ignora revisões antigas da mesma sessão. BroadcastChannel/storage/focus/online apenas solicitam nova leitura ao servidor; nunca são autoridade. Atualizações recebidas durante uma recuperação são enfileiradas para nova leitura, evitando perder o último estado entre abas.

Reset completo ocorre primeiro no servidor. Só após sucesso são removidos o cache v2 da expedição e o estado local anterior; o cache v3 é substituído pela nova epoch. Outras expedições e preferências globais permanecem intactas. Limpar apenas cache local não apaga autoridade: o próximo refresh recupera o progresso do servidor.

## Políticas de resposta e hints

CP01 preserva o parsing decimal explícito, intervalo inclusivo 1,35–1,45 e unidades m/metro/metros. Rejeita notação científica, hexadecimal, múltiplos valores, números malformados e payloads inesperados.
CP02 preserva H-3/H3, caixa e espaços seguros; nenhum cálculo de overlay.
CP03 tem registro server-only versionado: approvedPhrases, rejectedAmbiguousPhrases e justificativa. Matching por equivalências explícitas; sem LLM remoto, regex semântica ampla ou aceitação de “as linhas se cruzam”/“cruzamento” isolados. Inclui formulações explícitas de relações diferentes/independentes chegando ao mesmo ponto.

Cada checkpoint declara answerPolicyVersion. Recibos guardam a versão utilizada. acceptedAnswerPolicyVersions permite preservar versões históricas explicitamente durante mudanças; uma versão desconhecida é rejeitada. Atualizar uma política exige manter esse histórico ou fornecer migração deliberada.

Hints permanecem server-only, três níveis, ordem sequencial e confirmação explícita no nível 3. Eventos duplicados não repetem dicas nem aprovam checkpoints. A conclusão da expedição não concede níveis de hint automaticamente; dicas ainda podem ser consultadas progressivamente.

## Recuperação e offline

Refresh, fechamento/reabertura com cookie preservado, perda/corrupção de cache, cadeia incompleta e resposta perdida recuperam o estado do servidor enquanto o processo e a sessão continuarem disponíveis. Conquistas v2 sem recibos não são promovidas: não há prova de legitimidade. Preferências locais são filtradas pelas regras da autoridade. Cache v3 é uma mudança necessária de formato, não uma renomeação estética do schema v2 do DTO de apresentação.

Durante falha de rede, não há PASS inventado. A resposta fica em memória na tela para nova tentativa. O estado já validado na tela permanece acessível. Após reload totalmente offline, o cliente não consegue verificar HMAC sem expor o segredo: não promove cache persistido a autoridade. Esta limitação é explícita; suporte offline verificável após reload exigiria assinatura assimétrica/cache confiável e uma política de revogação.

Reinício do servidor, expiração da sessão ou perda do cookie impedem recuperar a autoridade em memória. Recibos locais antigos não são usados para ressuscitar uma epoch potencialmente revogada. Isso evita replay, mas perde progresso legítimo nesse adaptador. Persistência durável do servidor é necessária para eliminar essa limitação; não é anunciado como serviço comercial durável.

## Proteção contra abuso e privacidade

Janela de 60 segundos, até 8 tentativas de checkpoint por sessão/expedição. Relógio injetável; testes controlam avanço de tempo. Resposta genérica para erro, sem indicar proximidade da solução. Dicas e recuperação não consomem o orçamento normal de respostas.

O limite é básico: uma pessoa pode limpar cookies/criar outra sessão. Não há IP tracking, CAPTCHA ou fingerprinting. Proteção distribuída contra abuso está fora do adaptador em memória.

Logs estruturados: checkpoint_attempt, checkpoint_accepted, checkpoint_rejected, rate_limited, milestone_confirmed, receipt_invalid, progress_recovered, reset e hint_revealed. Campos: escopo, evento, expeditionId e revision. Sem respostas completas, assinaturas, segredo, cookie ou dados pessoais. Desativado logging.serverFunctions do Next para evitar que o próprio framework imprima argumentos das ações em desenvolvimento.

Políticas e hints usam import server-only. Nenhum fixture de teste é importado pelo runtime. Catálogo público contém somente versões numéricas e metadados, não respostas. O objetivo é impedir spoilers casuais; não se promete impedir engenharia reversa de todo conteúdo visual já entregue.

## Configuração operacional

Desenvolvimento: segredo aleatório efêmero de 32 bytes criado somente no servidor; nenhuma alteração em .env.local e nenhum segredo gravado no repositório.
Testes: segredo isolado explicitamente identificado nos testes.
Produção: BD_PROGRESS_SECRET com pelo menos 32 caracteres de entropia apropriada, fornecido pelo ambiente seguro, nunca NEXT_PUBLIC_*. Ausência ou valor curto falha fechada para emitir/verificar progresso.
Produção exige também BD_PROGRESS_REPOSITORY=single-process-memory para aceitar explicitamente o adaptador limitado atual; caso contrário falha fechada até haver um adaptador persistente apropriado. Não usar essa opção como promessa de durabilidade/distribuição.

Pré-build foi executado com NEXACT_SKIP_DB_MIGRATIONS=1 e URLs PostgreSQL locais de CI, sem migração real. Nenhum serviço cloud, banco novo, dependência, conta NEXACT ID, 3D ou VR foi adicionado.

## Testes e evidências

- Suíte completa: 239 testes / 15 arquivos aprovados.
- Integração: 239 testes / 15 arquivos aprovados.
- TypeScript e lint: verificação final registrada abaixo.
- Browser funcional: scripts/bd-web-03-browser-check.mjs.
- Browser hardening: scripts/bd-web-03-hardening-browser-check.mjs.
- Evidências: docs/bd-web-03/evidence/.

O snapshot dos validadores BD-WEB-02 permanece exclusivamente em tests/fixtures/bd-web-02-actions.ts para conservar as assertions históricas; esses testes não são apresentados como prova da nova autoridade. Os 73 novos testes executam a engine/políticas reais, além dos testes HTTP/browser contra Server Actions reais.

Roteiro browser funcional: mobile/tablet/desktop, três checkpoints, erros/acertos, hints, cancelamentos, milestones, D39 antes de D40, conclusão, persistência, reset, deep links e homepage NEXACT. Roteiro adicional: cache v2/v3 adulterado, duplicação da mesma request HTTP, duas abas, recibo local ausente, replay HTTP após reset, hint concorrente com reset, resposta perdida, reload durante submissão e cookie HttpOnly.

A confirmação de milestone agora é assíncrona; o roteiro aguarda o fechamento da confirmação após a resposta do servidor. O cenário offline usa o elemento de resultado do formulário para distinguir mensagem de envio e mensagem geral de recuperação.

## Arquivos

Alterados neste marco: next.config.ts; src/features/beyond-discovery/{model.ts,registry.ts,actions.ts,Experience.tsx}; tests/integration/beyond-discovery-canonical.test.ts.
Novos: src/features/beyond-discovery/{authority-model.ts,machine.ts,receipts.server.ts,authority.server.ts,answer-policy.server.ts,use-authority.ts}; tests/fixtures/bd-web-02-actions.ts; tests/integration/beyond-discovery-hardening.test.ts; scripts/bd-web-03-browser-check.mjs; scripts/bd-web-03-hardening-browser-check.mjs; docs/bd-web-03/evidence/*; este relatório.

A identidade visual, FieldArchive, ExpeditionProgress, rotas, assets e documentos físicos foram preservados. A alteração em next.config.ts trata apenas do log automático de argumentos de Server Actions.

## Limites e próximo passo

Adaptador de memória aceito pelo escopo atual, sem persistência entre reinícios ou entre servidores. Cache offline após reload não é autoridade. Rate limit é por sessão anônima. A dívida global de Prettier em 29 arquivos preexistentes não foi incorporada a este marco.

Próxima etapa recomendada: adaptador persistente transacional e recuperação durável antes de rollout comercial, com eventual associação NEXACT ID mantendo eventos/epochs legítimos. Refinar CP03 somente com exemplos aprovados de playtest e versões históricas explícitas.

## Resultado final

BD-WEB-03 — PASS no escopo local/server-memory autorizado.

- npm run test: PASS, 239 testes / 15 arquivos.
- npm run test:integration: PASS, 239 testes / 15 arquivos.
- Após o ajuste final para hints pós-conclusão: suíte real de hardening reexecutada, 73 testes PASS.
- npm run build: PASS no código final, 143 páginas; TypeScript do build aprovado.
- npm run lint: PASS, zero erros. npm run typecheck: PASS, código de saída 0 na verificação final separada.
- Prettier nos arquivos alterados/adicionados: PASS.
- git diff --check: PASS; avisos LF/CRLF não são falhas.
- Browser funcional: PASS em mobile 390×844, tablet 768×1024 e desktop 1440×900, 33 capturas, sem overflow horizontal/erros de console/requests externos no fluxo BD.
- Browser hardening: 8 cenários PASS, incluindo duas abas, request HTTP duplicada, replay HTTP após reset e recuperação após perda de resposta/reload.
- Produção sem BD_PROGRESS_SECRET: PASS — recusou autoridade e manteve checkpoints bloqueados.
- Auditoria de 21 assets JS/maps públicos em .next/static: zero ocorrências dos marcadores sensíveis verificados. A auditoria não é uma prova de ausência de toda forma possível de engenharia reversa.

Evidências: browser-results.json, hardening-browser-results.json e production-security-results.json em docs/bd-web-03/evidence. Script adicional: scripts/bd-web-03-production-check.mjs. Todos usam Playwright/Edge disponível no ambiente; o CLI agent-browser não estava disponível.

Preview de desenvolvimento mantido: http://127.0.0.1:3108/beyonddiscovery/archive/bd-101.
O servidor de produção temporário na porta 3109 foi usado somente para o teste fail-closed.

HEAD final: 04a01d269759aa299a10c05f04fc87a535e0af2a.
Branch final: codex/bd-web-03-checkpoint-hardening.
Commits novos: zero.

A comparação SHA-256 com o snapshot confirmou que, entre os arquivos locais preexistentes, somente Experience.tsx, actions.ts, model.ts, registry.ts e o teste canônico foram alterados. next.config.ts recebeu apenas logging.serverFunctions=false em relação ao HEAD. O relatório BD-WEB-02, os assets e demais arquivos anteriores foram preservados.

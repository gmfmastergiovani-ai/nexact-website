# BD-WEB-07 — Conta, licenças e ativação

**BD-WEB-07 PASS — ACCOUNT, EXPEDITION LICENSING & ACTIVATION**. Validação local concluída em 10/09/2026. Escopo do anexo recebido, encerrado no início de “37. UX DO CÓDIGO / Não fazer”.

## Modelo entregue

Uma unidade física → um código aleatório → um resgate → uma Expedition License → uma conta Beyond Discovery. Código não é senha. Depois da ativação, o usuário entra com e-mail e senha pessoal. Conta, sessão, licença e progresso são entidades distintas; nenhum vínculo comercial com NEXACT Account, ID, customer ou subscription foi criado.

Rotas relativas ao mount BD: `/account` (Minhas expedições), `/account/register`, `/account/login`, `/account/activate`, `/account/forgot`, `/account/resend`, `/account/verify`, `/account/reset`, `/account/password`. Marketing e catálogo continuam públicos. Páginas de expedição/checkpoint/registro, Server Actions e mídia protegida exigem conta ativa, email confirmado e licença ativa; negar somente pela UI não é suficiente e não foi a solução adotada.

A biblioteca lista apenas licenças da própria conta, com data e estado; uma licença revogada mantém histórico e perde o acesso. Não há transferência entre contas nem painel administrativo público. Textos jurídicos finais não foram inventados.

## Identidade e credenciais

`BdAccount.id` é estável e independe do email. Email usa trim, normalização Unicode NFC e lowercase; normalizedEmail é único e a relação com email é reforçada por CHECK no banco. Estados: PENDING_VERIFICATION, ACTIVE, SUSPENDED, CLOSED. ACTIVE exige emailVerifiedAt. Contas suspensas/fechadas não autenticam nem acessam conteúdo licenciado.

Senha pessoal: 10–256 pontos de código, limite adicional de 1024 bytes UTF-8. Espaços e Unicode são preservados; não há trim, truncamento silencioso ou imposição de maiúscula/número/símbolo. Hash `bd-scrypt-v1`, N=32768, r=8, p=3, salt aleatório de 128 bits e derivação de 64 bytes; maxmem explícito de 64 MiB. Comparação timingSafeEqual. Nenhuma dependência nativa nova. Hash versionado permite evolução posterior.

Sessão autenticada: token CSPRNG de 256 bits, apenas SHA-256 do token no banco; cookie `bd-account-session`, HttpOnly, Secure em produção, SameSite=Lax, host-only, path obtido da configuração BD06. Validade fixa de 30 dias. Login emite token novo e invalida o token anterior do mesmo navegador; logout revoga no servidor. Troca/reset de senha invalida todas as sessões antigas. Senhas e tokens de conta não são gravados em localStorage.

As operações usam limites compartilhados no PostgreSQL: cadastro 5/email/15min e 100 globais/min; login 10/email/15min e 150 globais/min; envio de instruções 5/email/15min e 100 globais/min; token 8/token/15min e 100 globais/min; ativação e associação 20/conta/15min; troca de senha 5/conta/15min. Identificadores dos buckets são hashes; dados de credenciais não entram no audit. Limites globais também impedem contornar a proteção do hash de senha com tokens aleatórios. Limites são P0, explícitos, sem depender de IP fornecido pelo cliente. A tabela de buckets possui expiresAt e índice para futura rotina operacional de limpeza; nenhuma automação foi criada.

Server Actions preservam a proteção de origem do Next e fazem conferência adicional Origin/Host. Falhas de login e ativação são genéricas. Cadastro, reenvio e recuperação não revelam se o email existe. Formulários permitem password managers e colagem de códigos. Email longo quebra linha em mobile.

## Email e recuperação

Confirmação obrigatória antes do primeiro resgate. Token de confirmação: 256 bits, uso único, hash no banco, 24 horas. Reset: 256 bits, uso único, hash no banco, 45 minutos. Reenvio invalida tokens anteriores da mesma finalidade. Consumo é transacional e serializado por conta. Reset de senha não confirma automaticamente email pendente. Avisos de segurança usam a mesma interface.

`EmailProvider` recebe verification/reset/security e usa transactionalFrom, replyTo e supportEmail da configuração BD06. **Nenhum provider real de envio foi configurado e nenhum email foi enviado externamente.** O adaptador atual falha fechado fora do desenvolvimento isolado. Cadastro continua pendente até confirmação; falta de envio não libera resgate.

O provider `development-file` exige BD_RUNTIME_ENV=isolated-test, banco local permitido e diretório absoluto dentro de TEMP, fora do repositório. Mensagens de teste ficam em arquivos privados; tokens nunca são mostrados pela UI de produção. Para envio comercial, implementar/configurar um adaptador real da interface e os domínios/endereço de remetente; não reutilizar infraestrutura comercial NEXACT nem inventar SMTP.

## Códigos, lotes e transação

Formato de produção preparado: `BD101-` seguido de seis grupos de quatro símbolos. Alphabet de 31 símbolos, sem O/0/I/1/L. Cada símbolo usa randomInt do Node, sem viés de módulo; 24 símbolos fornecem aproximadamente 118,90 bits de entropia efetiva. Prefixo não acrescenta entropia. Normalização é case-insensitive e remove espaços/hífens permitidos, com limite de entrada; não usa Math.random ou IDs previsíveis.

Somente codeHash é persistido. Namespace TEST usa prefixo BDTEST e source TEST_FIXTURE, recusados no runtime de produção. Não foram gerados códigos comerciais reais nesta tarefa. Código consumido nunca é exibido permanentemente na conta.

Resgate: autenticação e rate limit → lock da conta → nova verificação de sessão/conta/email → consulta do hash e expedição → verificação de licença existente → UPDATE condicional AVAILABLE → criação de licença → audit → commit. Uma disputa pelo mesmo código tem somente um vencedor. Dois códigos simultâneos da mesma expedição na mesma conta produzem apenas uma licença; o segundo continua AVAILABLE. Licença revogada não é substituída por consumo automático de outro código: requer tratamento administrativo futuro.

O banco impõe unique activationCodeId e unique accountId+expeditionId, FKs, CHECKs e dois constraint triggers diferidos. No commit, código REDEEMED precisa ter licença correspondente à conta/expedição/source; código AVAILABLE/REVOKED não pode ter licença. Falha em qualquer etapa reverte código, licença e audit juntos. Revogar licença mantém o código REDEEMED e todo histórico. `revokeCode` e `revokeLicense` são operações internas testáveis, sem exportação em Server Actions públicas.

CLI: `node scripts/bd-generate-activation-codes.mjs --expedition=BD-101 --quantity=2 --batch=REFERENCIA --test=true --output=CAMINHO_ABSOLUTO_FORA_DO_REPOSITORIO`. O diretório não pode ser o repositório ou public; arquivo criado com flag wx, sem sobrescrever. Não incluir códigos utilizáveis no Git, logs ou relatórios. O arquivo exportado é material sensível de impressão; proteger acesso e distribuição. Quantidade permitida: 1–10000. Um erro de exportação exige conferência operacional do lote antes de usá-lo; hashes não permitem recuperar códigos em texto. A CLI foi testada com namespace TEST e saída privada em TEMP.

## Licença, progresso e retenção

Licença de unidade física não tem expiresAt nem prazo automático de 6/12/24/36 meses. Direito por prazo indeterminado enquanto o serviço/arquivo correspondente for mantido. Expiração de sessão não expira licença. Nada no reset de senha, logout ou reset da investigação remove o direito.

`BdExpeditionSession.accountId` ganhou relação opcional com BdAccount e unicidade por conta+expedição; sessões anônimas continuam possíveis no mecanismo isolado de regressão. A conta pode possuir várias expedições; a estrutura não é exclusiva de BD-101.

Associação é explícita na biblioteca, exige sessão autenticada, licença e cookie funcional do navegador. O cliente envia somente expeditionId; não pode escolher sessionId/token arbitrário. Servidor valida estado, prazo anônimo, ownership, epoch, revisões, contagens, hashes e assinatura HMAC da cadeia. Associação atualiza accountId e audit; não reemite recibos, não altera tokenHash histórico, IDs, epochs ou eventos. Se a conta já possui outra investigação nessa expedição, a operação preserva ambas sem mesclar/sobrescrever.

Novos logins resolvem a investigação por accountId+expeditionId. O repositório revalida sessão, conta e licença sob lock antes de qualquer operação. Cookie antigo de sessão anônima não dá acesso a progresso já vinculado a outra identidade. A retenção anônima exclui accountId não nulo e verifica novamente ownership sob lock; progresso da conta não é apagado por inatividade da sessão técnica. Reset da investigação conserva a mecânica de epochs anterior.

O hook existente não persiste no cache toda recuperação inicial; em um navegador novo a fonte de verdade é o servidor. O harness confirma o estado visível e compara os recibos persistidos, sem exigir cache prévio e sem alterar esse comportamento.

## Portabilidade e bancos

BD06 preservado: helpers, metadata, assets, CSS próprios e adaptadores. Novas rotas constam do route-map. Nenhum hostname NEXACT foi adicionado ao domínio BD. Host autenticado em 3116 (/beyonddiscovery) e standalone em 3117 (/) usam os mesmos 54 arquivos do produto, com builds independentes. Um novo contexto faz login novamente no standalone e recupera licença/progresso; nenhum cookie de conta é copiado. Portas diferentes não são domínios de cookie distintos; essa limitação do teste local é explícita.

Migration aditiva 000012_bd_account_licensing, aplicada aos bancos locais existentes test/restore/preview. Oito tabelas novas: BdAccount, BdAccountSession, BdAccountToken, BdActivationBatch, BdActivationCode, BdExpeditionLicense, BdAccountAudit e BdAuthRateLimit. Somam-se às quatro tabelas de progresso. Nenhum banco novo ou migration histórica foi alterado.

Futura migração real de banco/domínio deve exportar snapshot consistente de conta, lotes, códigos, licenças, sessões/tokens, audit e progresso; incluir suas dependências e manter eventJson e assinaturas exatamente. Importar contas e lotes antes de códigos/licenças; manter triggers diferidos até o commit da transação completa. Progresso precisa da conta correspondente antes de importar o vínculo. Não copiar o cookie entre domínios: reautenticar com email/senha. Segredo HMAC e verificador de senha devem ser preservados com transporte seguro. O backup antigo de apenas quatro tabelas não basta para dados comerciais vinculados a contas.

## Ambientes e preview

Runtime normal, inclusive produção: sem licença válida, acesso negado. BD_RUNTIME_ENV=isolated-test só é reconhecido com host 127.0.0.1, porta 55432 e banco exatamente bd_web04_test, bd_web04_restore ou bd_web04_preview. A otimização NODE_ENV=production de um harness não o transforma em ambiente comercial; a exceção é explícita, local e restrita por banco.

BD_TEST_LEGACY_ENTITLEMENT=1 existe exclusivamente para reexecutar os harnesses históricos no banco de teste, sem imprimir códigos reais. Não fica ativo no preview autenticado. A conta de teste do preview possui licença real no modelo de dados, mas com source TEST_FIXTURE e código BDTEST. Não há email/pessoa hardcoded para liberar acesso.

Preview: http://127.0.0.1:3108/beyonddiscovery/account/login. Credenciais de teste em C:/Users/giova/AppData/Local/Temp/bd-web07-preview-access/LEIA-ME.txt. Arquivo privado, fora do Git. Email de teste em TEMP/bd-web07-preview-access/mail. Launcher local: AppData/Local/BD-Web04-Postgres/start-preview-web07.ps1. Banco preview preservado; sem reset ou limpeza de fixtures nele. Nenhuma publicação, alteração de DNS ou domínio ocorreu.

## Baseline e evidências

Snapshot anterior: C:/Users/giova/AppData/Local/Temp/bd-web-07-baseline-20260910-163654/baseline.json. Branch inicial codex/bd-web-06-portable-architecture, HEAD 04a01d269759aa299a10c05f04fc87a535e0af2a. Branch atual codex/bd-web-07-account-licensing. Mudanças locais anteriores foram preservadas. Node 24.18.0; npm 11.16.0; Next 16.2.10; PostgreSQL 18.4; Prisma 7.8.0. Preview inicial respondeu 200. Worktrees e espaço livre estão no snapshot.

Resultados finais em `docs/bd-web-07/evidence`:

| Gate                                                                 | Resultado                                                                                        | Evidência                                      |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| Lint e TypeScript                                                    | PASS                                                                                             | lint.log, typecheck.log                        |
| Testes e integração                                                  | PASS — 313 testes, 19 arquivos em cada execução                                                  | test.log, integration.log                      |
| Build principal                                                      | PASS — 144 páginas estáticas                                                                     | build.log                                      |
| Builds host + standalone                                             | PASS — 54 arquivos de produto idênticos                                                          | source-and-baseline.json                       |
| Conta, resgate, associação, reautenticação entre modos e recuperação | PASS — 12 cenários                                                                               | accounts/results.json                          |
| Regressão do arquivo e CP01–03                                       | PASS — 3 viewports, 63 capturas                                                                  | production-host/browser-results.json           |
| Cache forjado, concorrência, replay e epochs                         | PASS — 8 cenários                                                                                | production-host/hardening-browser-results.json |
| Reinício, múltiplas instâncias e restore histórico                   | PASS — 12 cenários, 9 inicializações                                                             | production-host/restart-recovery-results.json  |
| Runtime de produção, backend indisponível e CSRF                     | PASS — 5 cenários                                                                                | security/results.json                          |
| Migration                                                            | PASS — 12 migrations, checksums preservados                                                      | production-host/migration-results.json         |
| Integridade de contas/códigos/licenças                               | PASS — test, restore e preview, sem inconsistências                                              | accounts-integrity-bd_web04_*.json             |
| Auditoria de recibos/HMAC                                            | PASS — três bancos, sem inconsistências                                                          | progress-audit-bd_web04_*.json                 |
| Saúde do preview                                                     | PASS — probe transacional revertido                                                              | progress-health-preview.json                   |
| Portabilidade e baseline                                             | PASS — 534 arquivos protegidos intactos, 8 alterações previstas, nenhum dos 612 arquivos ausente | portability.json, source-and-baseline.json     |
| Preview com conta licenciada                                         | PASS — login, mídia, refresh e homepage em 3 viewports                                           | preview/results.json                           |
| Diff                                                                 | PASS                                                                                             | diff-check.log                                 |

A auditoria final do preview examinou 28 investigações, 43 epochs, 178 recibos e 198 operações. O diagnóstico histórico de saúde ainda identifica a migration de progresso 000011; o gate de migrations separado confirma a adição 000012 de contas/licenças. O teste de restore histórico usa fixtures anônimas e não constitui prova de exportação completa de contas comerciais.

O PASS cobre a implementação e os testes locais do trecho recebido. **Envio real de email segue sem configuração**, conforme a alternativa de provider de desenvolvimento autorizada; não é uma liberação comercial. O anexo termina incompleto em “Não fazer” na seção 37; nenhum requisito posterior foi presumido. Nenhuma publicação, release, tag ou commit foi criado.
Nenhum PDF, D01–D40, D41, narrativa, código CAMPO-42, formato ProgressReceipt/HMAC ou política matemática de checkpoint foi alterado. A única mudança de acesso intencional é a exigência de conta+licença fora dos testes isolados.

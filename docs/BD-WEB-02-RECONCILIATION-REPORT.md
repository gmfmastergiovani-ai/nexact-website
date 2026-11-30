# BD-WEB-02 — RECONCILIATION REPORT

Data: 2026-09-09; revalidação final em 2026-09-10. Escopo: fundação canônica do Expedition Archive BD-101.

## Resultado

Status geral: PASS. Implementação, testes, build e preview aprovados. Em 2026-09-10, C: apresentou cerca de 46,8 GB livres; o bloqueio anterior ENOSPC/OS 112 foi resolvido. O servidor de desenvolvimento Next.js/Turbopack está ativo na porta 3108, iniciado com npm run dev -- --hostname 127.0.0.1 --port 3108. O roteiro completo passou novamente nesse servidor.

Preview: http://127.0.0.1:3108/beyonddiscovery
Expedição: http://127.0.0.1:3108/beyonddiscovery/archive/bd-101

Não houve publicação, release, tag ou commit.

## Baseline

Projeto: C:/Users/giova/OneDrive/Documentos/NEXACT Website.
Branch inicial: codex/bd-web-01.
HEAD inicial e final: 04a01d269759aa299a10c05f04fc87a535e0af2a.
Branch de trabalho: codex/bd-web-02.

O projeto já continha mudanças locais: layout.tsx modificado; páginas Beyond Discovery, features, SiteChrome, assets, relatórios, scripts e testes BD-WEB-00/01 não rastreados. Antes das alterações, arquivos e hashes SHA-256 foram preservados em C:/Users/giova/AppData/Local/Temp/bd-web-02-baseline-20260909-220957/baseline.json, acompanhado das cópias. Esse snapshot é a referência para distinguir este marco do trabalho anterior; git diff isoladamente não representa todos os arquivos previamente não rastreados.

Stack: Next.js 16.2.10, React 19.2.7, TypeScript 6.0.3, Tailwind 3.4.19, Vitest 4.1.10; npm/package-lock.json. Scripts existentes: dev, start, lint, typecheck, test, test:integration, format:check e build. Nenhuma dependência foi adicionada.

Auditoria: landing, Archive, shell, checkpoint, Field Archive, Media, Hints, Progress e Reset já existiam. A configuração e persistência anteriores eram demonstração, incluindo CAMPO-42 e estado local v1. Foram preservadas em legacy, sem governar as rotas canônicas.

## Fonte canônica e limites documentais

A configuração usa o contrato BD-WEB-02 fornecido pelo usuário: D01–D40; Envelope I D01–D14, II D15–D21, III D22–D40. Não existe D41 na configuração.

Na estrutura física examinada foram localizados D01–D14, mas não os PDFs D15–D40. Portanto, este relatório valida a implementação do contrato fornecido; não certifica uma auditoria independente do conteúdo desses PDFs. As orientações desbloqueadas são genéricas e remetem à mesa, sem inventar trechos narrativos ou disponibilizar documentos digitais.

Nenhum PDF, BD-OPS ou documento físico foi editado/regenerado.

## Implementação e progressão

Modelo declarativo Expedition com stages, checkpoints, unlockRule, archiveEntries, mediaEntries, milestones e completion. A engine aplica regras compartilhadas de checkpoint/marco; a UI não decide individualmente a sequência documental.

Cinco estágios: Arquivo inicial, Conferência, Investigação externa, Interpretação e Encerramento. Estados LOCKED, AVAILABLE, IN_PROGRESS, COMPLETED e REVEALED. O usuário vê cinco estágios, não quarenta tarefas.

Sequência:

1. Inicial: D01–D14 e CP-01.
2. CP-01 correto: orientação D15–D21.
3. Confirmação de leitura física do Envelope II: D22–D26 e CP-02.
4. CP-02 correto: D27–D38 e CP-03.
5. CP-03 correto: D39.
6. Confirmação de leitura D39: D40.
7. Confirmação de leitura D40: expedição concluída.

As confirmações de leitura são marcos declarativos, não novos puzzles. D40 não é liberado simultaneamente a D39.

Field Archive mascara títulos, referências e conteúdo futuro. Media contém somente acervo planejado, sem áudio demonstrativo na experiência canônica. Tipos preparam imagem, áudio, vídeo, experience3d, sceneId, hotspots e flags desktop/mobile/VR; nenhum runtime 3D/WebXR foi implementado. VR não é obrigatório.

## Checkpoints e hints

CP-01: D05 + D06; aceita 1,4 / 1.4 / 1,40 / 1.40 e intervalo inclusivo 1,35–1,45 m. Parsing decimal explícito, unidade opcional m/metro/metros. Rejeita entradas malformadas, notação científica, hexadecimal e valores fora da faixa.

CP-02: D22 R2, D24, D25 R2 e D26 físico. Aceita H-3, H3 e caixa indiferente, com espaços razoáveis. Não calcula, desenha ou substitui a sobreposição. Libera D27 e investigação subsequente.

CP-03: D35–D38. Normaliza acentos, caixa, espaços e pontuação final; aceita convergência e lista explícita de paráfrases inequívocas sobre referências independentes encontrando o mesmo ponto/relação. Rejeita direção, mapa, caminho, seta, ponto, negações e alternativas ambíguas. Limite: a lista é determinística e não cobre toda frase possível; ampliar exemplos a partir de playtests no próximo marco.

Cada checkpoint possui três dicas progressivas, carregadas por Server Action. A terceira exige confirmação e permite cancelamento. Dicas não incluem literalmente as respostas. Respostas e conjuntos de dicas ficam no módulo server, fora do catálogo e bundle cliente; feedback incorreto é genérico.

## Persistência e isolamento

Storage adapter substituível, versão 2, chave beyond-discovery:canonical:v2:<expeditionId>. Parser filtra IDs desconhecidos, saltos incompatíveis com regras, dados corruptos e expedição divergente. Estado v1 não é convertido em conquistas canônicas. Reset remove somente a chave da expedição, mediante confirmação, e preserva outras expedições/legado.

UI trata indisponibilidade de storage e falha de rede; invalida respostas assíncronas antigas após reset. Sem conta/autenticação.

Limite deliberado de P0: progresso local e marcos não são assinados; adulteração intencional de localStorage/requisições não constitui barreira de segurança. Guards verificam a coerência dos pré-requisitos recebidos, mas não autenticam conquistas. Hardening comercial exige persistência/recibos no servidor e proteção de abuso. A ausência de respostas no bundle evita spoilers casuais, não substitui controle de acesso.

## Legado e preservação

Cópias anteriores em src/features/beyond-discovery/legacy, incluindo Landing e Archive. Rotas atuais não importam a implementação legacy. Os dois testes antigos mantêm as assertions da demonstração com imports e leituras de fonte repontados para essas cópias. Novos testes verificam a experiência canônica; não foi excluída cobertura antiga para obter aprovação.

Comparação com o snapshot: as alterações de arquivos preexistentes deste marco se concentram em landing/caption, CSS BD, sete módulos da feature e dois testes BD. Layout raiz, SiteChrome, assets e relatórios anteriores foram preservados.

## Comandos e resultados

| Gate                                     | Resultado                                                                                          |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| npm run lint                             | PASS, zero erros                                                                                   |
| npm run typecheck                        | PASS                                                                                               |
| npm run test                             | PASS: 166 testes, 14 arquivos                                                                      |
| npm run test:integration                 | PASS: 166 testes, 14 arquivos                                                                      |
| npm run build                            | PASS: 143 páginas estáticas                                                                        |
| git diff --check                         | PASS; aviso de conversão LF/CRLF preexistente                                                      |
| npm run format:check                     | FAIL: 29 arquivos preexistentes fora da formatação                                                 |
| node scripts/bd-web-02-browser-check.mjs | PASS no preview de produção: mobile, tablet, desktop; recuperação offline/storage; homepage NEXACT |

Build com NEXACT_SKIP_DB_MIGRATIONS=1 e URLs PostgreSQL locais de CI, sem migração real. O build passou antes da tentativa de dev. A falha posterior de next dev é ambiental e não substitui o resultado do build.

A dívida de Prettier é preexistente, incluindo docs/bd-web-00/evidence/browser-results.json e os 28 arquivos já apontados no marco anterior; não foi expandido o escopo para reformatá-los. Arquivos deste marco formatados separadamente.

Os 66 testes canônicos cobrem intervalos/normalização, respostas incorretas, IDs inválidos, guards, cadeia de desbloqueios, D39 antes de D40, estados, hints progressivas, persistência/reset/isolamento, parser e ausência de dependência legacy/spoilers no SSR.

## Evidência de navegador e revisão visual

Roteiro: scripts/bd-web-02-browser-check.mjs.
Resultados: docs/bd-web-02/evidence/browser-results.json.
Capturas: docs/bd-web-02/evidence/{mobile,tablet,desktop}-*.png.

Viewports: 390×844, 768×1024, 1440×900. Cada viewport percorre landing, Archive, shell inicial, deep link bloqueado, respostas corretas/incorretas CP01/02/03, três dicas por CP, cancelamentos, marcos físicos, D27/D39/D40, conclusão, reload e reset isolado. Sem overflow horizontal, erros de console ou solicitações externas no fluxo BD; alvos de interação principais com altura mínima de 44 px. Cenários adicionais: IDs inexistentes, falha de rede, storage indisponível e homepage NEXACT.

A primeira captura initial podia ocorrer antes de a transição do Archive terminar. O roteiro foi corrigido para aguardar URL e painel de estágios, com nova execução das capturas. Revisão visual das telas verificou hierarquia editorial, mobile em coluna, desktop em duas colunas, conteúdo reservado, checkpoint e conteúdo desbloqueado/reset. A navegação real também foi aberta no browser do Codex, da landing ao Archive e shell.

O disco C: chegou a zero bytes. Foram removidos somente arquivos gerados da compilação dev fracassada, após validar o caminho absoluto, e encerrados os processos correspondentes. O build de produção foi preservado. Na execução de 2026-09-09, next start manteve o preview local enquanto next dev estava bloqueado. Em 2026-09-10, next dev foi iniciado e validado com sucesso; o bloqueio está encerrado. Nenhum arquivo pessoal foi removido para liberar espaço.

## Arquivos deste marco

Alterados:

- src/app/beyonddiscovery/page.tsx
- src/app/beyonddiscovery/visual.css
- src/features/beyond-discovery/model.ts
- src/features/beyond-discovery/registry.ts
- src/features/beyond-discovery/progress.ts
- src/features/beyond-discovery/actions.ts
- src/features/beyond-discovery/Experience.tsx
- src/features/beyond-discovery/ExpeditionProgress.tsx
- src/features/beyond-discovery/FieldArchive.tsx
- tests/integration/beyond-discovery.test.ts
- tests/integration/beyond-discovery-visual.test.ts

Adicionados:

- src/features/beyond-discovery/storage.ts
- src/features/beyond-discovery/legacy/{actions.ts,Experience.tsx,ExpeditionProgress.tsx,FieldArchive.tsx,model.ts,progress.ts,registry.ts,Landing.tsx,Archive.tsx}
- tests/integration/beyond-discovery-canonical.test.ts
- scripts/bd-web-02-browser-check.mjs
- docs/bd-web-02/evidence/* (capturas e resultados)
- docs/BD-WEB-02-RECONCILIATION-REPORT.md

## Pendências reais e próximo marco

Bloqueio de espaço e servidor dev: resolvido em 2026-09-10. 2. Conferir conteúdo D15–D40 quando esses arquivos estiverem disponíveis; esta entrega segue o contrato do usuário. 3. Dívida global preexistente de formatação em 29 arquivos. 4. BD-WEB-03 — Checkpoint & Unlock Engine Hardening: autoridade de progresso no servidor quando necessária, proteção contra abuso, recuperação/sincronização e refinamento de paráfrases CP-03 a partir de playtests.

Git: codex/bd-web-02; HEAD inalterado 04a01d269759aa299a10c05f04fc87a535e0af2a; zero commits novos.

## Revalidação final — 2026-09-10

PASS — servidor de desenvolvimento ativo e preview navegável na porta 3108.

O comando npm run dev -- --hostname 127.0.0.1 --port 3108 iniciou Next.js 16.2.10/Turbopack em 2,4 s. A primeira navegação automatizada excedeu 20 s durante a compilação inicial; a landing abriu normalmente após essa compilação. O roteiro agora admite 60 s para navegações e mantém 20 s para interações. A medição de alvos de toque foi limitada aos controles da aplicação, excluindo o botão de ferramentas de desenvolvimento do Next.js, que não integra o produto. Nenhum código funcional da aplicação mudou nesta retomada.

O executável agent-browser não estava disponível; a verificação utilizou o roteiro Playwright existente com Edge e navegação visual adicional no browser do Codex. A execução final do roteiro terminou com código 0: mobile 390×844, tablet 768×1024 e desktop 1440×900, 11 capturas por viewport, fluxo completo aprovado, zero erros de console e zero solicitações externas no fluxo BD. Recuperação offline/storage e homepage NEXACT também passaram. As capturas foram renovadas e as telas de checkpoint mobile e desbloqueio desktop inspecionadas visualmente.

Resultado dev: docs/bd-web-02/evidence/browser-results.json. Resultado de produção anterior preservado: docs/bd-web-02/evidence/browser-results-production.json. Os 166 testes, lint, typecheck e build aprovados na execução anterior continuam sendo a evidência desses gates; não foram repetidos porque esta retomada alterou somente o roteiro de verificação, as evidências e este relatório. A dívida global de formatação e os limites documentais/de segurança P0 permanecem registrados acima.

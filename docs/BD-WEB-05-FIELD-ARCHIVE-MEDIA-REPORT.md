# BD-WEB-05 — Field Archive & Progressive Media Experience

Status: BD-WEB-05 PASS. Data: 2026-09-10. Nenhuma publicação, release ou tag.

## Baseline

Projeto: C:/Users/giova/OneDrive/Documentos/NEXACT Website.
BD-WEB-04 PASS conferido em docs/BD-WEB-04-DURABLE-PROGRESS-REPORT.md.
Branch inicial: codex/bd-web-04-durable-progress.
HEAD: 04a01d269759aa299a10c05f04fc87a535e0af2a.
Branch de trabalho: codex/bd-web-05-field-archive-media.
Snapshot anterior às alterações: C:/Users/giova/AppData/Local/Temp/bd-web-05-baseline-20260910-124426/baseline.json; cópias e SHA-256 de 249 arquivos locais.
Espaço livre: 40.795.914.240 bytes. Node 24.18.0, npm 11.16.0, Next 16.2.10.
PostgreSQL 18.4 ativo em 127.0.0.1:55432. Health passou com write probe revertido; onze migrações aplicadas, incluindo 000011_bd_durable_progress.
Preview anterior respondeu HTTP 200 na porta 3108. Banco de preview separado de bd_web04_test e bd_web04_restore.

Antes do marco: FieldArchive mostrava seis orientações físicas; Media mostrava um registro planejado sem asset. Registry público declarava stages, unlockRule e spoilerLevel. A autoridade persistente derivava checkpoints e milestones de recibos HMAC. Essa engine e o registry de progressão foram preservados.

## Arquitetura e autoridade

archive-model.ts estende o ArchiveEntry existente; evita duplicar expeditionId, entryId, stage, unlockRule, spoilerLevel, conteúdo e referência física. Acrescenta categoria, proveniência, relações e união discriminada de mídia.

archive-catalog.server.ts contém onze registros editoriais. A barreira server-only impede sua inclusão em módulos cliente. projectFieldArchive recebe apenas um snapshot obtido da autoridade e usa permits, a regra existente. Cada registro bloqueado é reduzido a entryId opaco + state. Título, categoria, conteúdo, referência, legenda, asset, relações e spoilerLevel não são enviados.

archive-actions.ts aceita somente expeditionId e chama recoverProgress do BD-WEB-04. Nenhum progresso, resposta ou estado de desbloqueio enviado pelo cliente é aceito. Não há nova tabela, migração, checkpoint, receipt ou conquista.

use-authority.ts apenas expõe epoch:revision já instalados pela autoridade. ArchiveRoom consome a projeção; respostas de uma revisão/época anterior são descartadas. Mudanças de progresso removem a projeção antiga imediatamente, até a nova consulta. Os listeners existentes de abas, focus, online e BroadcastChannel continuam recuperando a mesma autoridade.

Páginas /record/fa-NN usam título e metadata genéricos no SSR. RecordExperience recupera a sessão real antes de consultar o registro. Digitar URLs, mudar query strings, forjar localStorage ou React state não fornece o catálogo privado.

GET /media/fa-02 exige cookie de sessão válido e nova autorização no servidor; usa allowlist explícita, sem construir caminhos a partir do pedido. Respostas são private, no-store, Vary: Cookie e nosniff. O asset inicial preexistente também é usado pela landing e não contém spoiler; não se alega que seu arquivo público original seja secreto. Futuras mídias restritas devem permanecer fora de public e ser acrescentadas explicitamente à allowlist protegida.

## Registros

| ID    | Registro                 | Regra            | Função                                                |
| ----- | ------------------------ | ---------------- | ----------------------------------------------------- |
| fa-01 | Acervo Ellison           | Inicial          | Contexto de consulta e identificação do acervo        |
| fa-02 | A mesa de investigação   | Inicial          | Imagem editorial e observação dos materiais           |
| fa-03 | Ler uma expedição        | Inicial          | Separar registro documental de interpretação          |
| fa-04 | Caderno de conferência   | CP-01            | Contextualizar a revisão física do Envelope II        |
| fa-05 | Campanha externa         | Envelope II lido | Contextualizar diferentes suportes físicos            |
| fa-06 | Referência R-4           | Envelope II lido | Índice de consulta, sem overlay ou posição resolvida  |
| fa-07 | Registro H-3             | CP-02            | Retomar a referência já identificada                  |
| fa-08 | Fragmentos S1 / S2 / S3  | CP-02            | Indexar referências sem concluir a relação            |
| fa-09 | Convergência reconhecida | CP-03            | Registrar a interpretação verificada, remetendo a D39 |
| fa-10 | Interpretação confirmada | D39 lido         | Registrar a leitura, remetendo a D40                  |
| fa-11 | Expedição arquivada      | D40 lido         | Consolidar o percurso legitimamente disponível        |

O conteúdo é comentário editorial complementar baseado nos conceitos e referências do briefing; não contém citações históricas inventadas, transcrições de PDFs ou novos fatos de campo. “Edição digital · 2026” identifica a edição digital, não a data de produção de um documento histórico. D01–D40, revisões críticas, envelopes, narrativa e respostas não foram editados. CAMPO-42 permanece no material legado.

As seis orientações físicas anteriores continuam em “De volta à mesa”, preservando os IDs e a integração com a progressão.

## Assets e experiência

Única imagem usada: public/beyond-discovery/expedition-table.png, 1672 × 941, 2.238.608 bytes. Reutilizada sem alterações. Legenda informa explicitamente que é composição ilustrativa, não fotografia histórica nem registro do Site 17.
O WAV test-record-01.wav foi auditado: fixture sintética de três segundos. Não é usado neste arquivo. Não há áudio ou vídeo canônico adequado disponível, nem players vazios.

ArchiveRoom apresenta fichas editoriais, filtros apenas de categorias disponíveis, índice recolhível de registros reservados e percurso de investigação com eventos futuros mascarados. Related records contém somente relações disponíveis. A conclusão mostra Expedition archived e o conjunto consolidado. Novos registros produzem aviso editorial discreto.

ArchiveViewer é carregado dinamicamente ao abrir um registro. Imagens são lazy, mantêm proporção e usam Next Image unoptimized para que a rota autenticada não atravesse um cache compartilhado de otimização. Nenhuma mídia futura é pré-carregada.

Viewer: zoom 100–300%, pan limitado, botões, teclado +/−/0 e setas, arraste e pinch por Pointer Events. Diálogo modal com Escape, ciclo explícito de Tab/Shift+Tab, restauração de foco e bloqueio do scroll de fundo. Reduced motion elimina transições da camada nova. Categorias, controles, relações e timeline possuem alvos de ao menos 44 px.

Contratos futuros: IMAGE, PANORAMA (consulta bidimensional), DOCUMENT_FRAGMENT explicitamente configurado, AUDIO com transcript obrigatório, VIDEO com transcript/captions obrigatórios e EXPERIENCE_3D com sceneId, hotspots e desktop/mobile/VR flags. Nenhuma cena 3D, WebGL, WebGPU, WebXR, áudio artificial, vídeo artificial ou recorte automático de PDF foi produzido.

## Verificação

| Gate                                         | Resultado                                                                                   |
| -------------------------------------------- | ------------------------------------------------------------------------------------------- |
| npm run lint                                 | PASS                                                                                        |
| npm run typecheck                            | PASS                                                                                        |
| npm run test -- --maxWorkers=2               | PASS — 277 testes em 17 arquivos                                                            |
| npm run test:integration -- --maxWorkers=2   | PASS — 277 testes em 17 arquivos                                                            |
| npm run build                                | PASS — compilação, TypeScript e 143 páginas estáticas; rotas privadas dinâmicas             |
| Prettier nos arquivos alterados/adicionados  | PASS                                                                                        |
| git diff --check                             | PASS                                                                                        |
| PostgreSQL / migrações                       | PASS — health, onze checksums, quatro constraints e índices requeridos                      |
| Browser 390×844, 768×1024, 1440×900          | PASS — percurso completo e 63 capturas                                                      |
| Viewer                                       | PASS — zoom 100–300%, setas, pan, pinch mobile, Tab/Shift+Tab, Escape e restauração de foco |
| Spoilers e rede                              | PASS — SSR, catálogo, relações, links diretos, nenhum asset bloqueado solicitado            |
| Concorrência entre abas                      | PASS — oito cenários                                                                        |
| Reinício / multi-instance / backup e restore | PASS — 12 cenários, nove inicializações reais de processos                                  |
| Segurança em produção                        | PASS — quatro cenários sem configuração/banco/memória; falha fecha o acesso                 |
| Bundle de produção                           | PASS — 23 arquivos JS/map, zero marcadores privados ou segredos                             |
| Integridade do banco de teste                | PASS — uma sessão, quatro épocas, 12 recibos, 16 operações, zero inconsistências            |
| Integridade do preview                       | PASS — 21 sessões, 36 épocas, 178 recibos, 198 operações, zero inconsistências              |
| Preview final                                | PASS — autoridade, mídia, CP-01, refresh e zero consultas adicionais em repouso             |

Os 277 testes incluem os 263 anteriores e 14 novos. A execução de integração repete os mesmos 277 testes; não são 554 testes distintos. Os 24 testes PostgreSQL reais continuam habilitados, sem skip, em bd_web04_test.

scripts/bd-web-05-browser-check.mjs preserva os cenários anteriores e acrescenta arquivo, filtros, viewer, teclado, touch, metadata, links diretos antes/depois do unlock e reset. CP-01/02/03, Envelope II, D39, D40, completion, hints, cancelamentos, offline e falha de storage passaram. O fluxo normal apresentou zero overflow, zero console error e zero requests externos. Requisições negativas explícitas de teste retornaram o bloqueio esperado.

Os scripts BD-WEB-05 de hardening, restart/recovery e segurança reutilizam os cenários anteriores com saída separada. Reinício compara também o catálogo antes/depois do processo. O restore foi feito somente no banco isolado bd_web04_restore, inicialmente vazio, mantendo bd_web04_preview intacto.

Revisão visual efetiva: mobile e tablet inicial/viewer; desktop inicial/conclusão; registros pós-CP-01, campanha externa e interpretação. Capturas de cada desbloqueio enquadram o registro liberado. Todos os três tamanhos foram inspecionados visualmente, além dos testes DOM. Não há tabela horizontal nem player vazio.

O primeiro ensaio identificou um ciclo incompleto de foco no diálogo nativo; corrigido e revalidado com Tab e Shift+Tab. Seletores de related records foram limitados ao diálogo para eliminar ambiguidade do teste. O primeiro smoke da inicialização em produção ocorreu antes de a porta escutar; foi repetido após readiness e passou. Nenhuma dessas falhas ficou pendente.

Evidências em docs/bd-web-05/evidence: baseline.json, baseline-comparison.json, test-results.json, integration-results.json, browser-results.json, hardening-browser-results.json, restart-recovery-results.json, security-results.json, archive-bundle-results.json, health-results.json, migration-results.json, preview-results.json e preview-integrity-results.json.
Logs de lint, typecheck, testes, formatação e build em docs/bd-web-05.

Comparação SHA-256: 245 dos 249 arquivos do baseline permaneceram idênticos. Somente layout.tsx do Beyond Discovery, Experience.tsx, FieldArchive.tsx e use-authority.ts receberam a integração. Registry, políticas de resposta, engine, recibos, repositório PostgreSQL, schema, migrações, testes anteriores, assets e relatórios anteriores permanecem iguais ao baseline.

## Limites e próximos passos

A mídia disponível neste marco é uma composição editorial inicial. Os registros posteriores são textuais; fotografias de campo, áudio, vídeo, fragmentos autorizados e reconstruções dependem de assets canônicos futuros. Não há conteúdo artificial para preencher esses espaços.
O gate local não equivale a publicação cloud, auditoria formal WCAG, teste de carga ou runtime 3D.
Não houve edição de package.json/package-lock, políticas de resposta, schema/engine, PDFs ou fontes físicas.

## Preview durável

URL verificada: http://127.0.0.1:3108/beyonddiscovery/archive/bd-101.

Servidor local ativo com next start, build de produção e banco bd_web04_preview. O PostgreSQL nativo e o segredo estável do BD-WEB-04 são reutilizados, sem valores privados no repositório.
Launcher: C:/Users/giova/AppData/Local/BD-Web04-Postgres/start-preview-web05.ps1.
O launcher anterior foi preservado.

scripts/bd-web-05-preview-check.mjs confirmou autoridade pronta, abertura da imagem, desbloqueio após CP-01 e persistência após refresh. Foram duas consultas iniciais de servidor (progresso e catálogo), e nenhuma consulta adicional após estabilizar. A auditoria final do preview foi somente leitura e não reparou nem apagou dados.

Próximos passos: incorporar mídia canônica aprovada com legendas e proveniência; manter assets restritos fora de public e servir pela autorização existente; validar transcrições/captions quando áudio ou vídeo reais forem adicionados; tratar runtime 3D como marco separado.

**BD-WEB-05 PASS — FIELD ARCHIVE & PROGRESSIVE MEDIA EXPERIENCE.**

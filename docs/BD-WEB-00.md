# BD-WEB-00 — Digital Experience Foundation

## A. Baseline

Projeto localizado: **NEXACT Website**, repositório `nexact-platform`, responsável por `https://nexact.com.br` conforme metadata, CI/CD e configuração local Vercel. A raiz local exata pode ser consultada com `git rev-parse --show-toplevel`; a tarefa também registra o link absoluto para este relatório.

Stack preservada: Next.js 16.2.10 (App Router), React 19.2.7, TypeScript 6.0.3, Tailwind 3.4.19, Vitest 4.1.10; Node local 24.18.0. Nenhuma dependência adicionada/atualizada, nenhuma stack recriada.

Branch inicial `main`; HEAD `04a01d269759aa299a10c05f04fc87a535e0af2a`; worktree inicialmente limpo. Criada branch local `codex/bd-web-00`; mesmo HEAD, sem commit, tag, push ou release. Não havia AGENTS.md aplicável no projeto/ancestrais examinados. O projeto Beyond Discovery / BD-OPS-00 permaneceu integralmente sem alterações nesta tarefa.

Infraestrutura existente: Vercel, projeto vinculado `nexact-platform-xhz7`; deploy de produção associado a main. Nenhuma operação remota Vercel foi executada. Layout corporativo anterior tinha Header/Footer globais, fonte sans-serif, cores azul/ciano, assets próprios e metadata NEXACT.

## B. Arquitetura

- `src/features/beyond-discovery/model.ts`: contratos de expedição, checkpoint e mídia.
- `registry.ts`: catálogo público P0, caminhos estáveis, configuração de BD-101 e conteúdo explicitamente fictício.
- `actions.ts`: server actions de validação e entrega de dicas. A resposta fictícia não entra no bundle do cliente.
- `progress.ts`: estado versionado, parsing defensivo, chaves por expedição e progressão.
- `Experience.tsx`: engine de interação reutilizável para qualquer entrada do catálogo.
- `src/app/beyonddiscovery/`: layout, CSS com escopo, landing, archive, rotas parametrizadas, error e not-found.
- `src/components/layout/SiteChrome.tsx`: suprime exclusivamente o header/footer corporativo no prefixo Beyond Discovery. A alteração compartilhada em `src/app/layout.tsx` se limita a esse wrapper.
- `public/beyonddiscovery-mark.svg`: marca vetorial inicial leve, sem imagem externa.
- `tests/integration/beyond-discovery.test.ts`: 20 testes novos.
- `scripts/bd-web-browser-check.mjs`: harness reproduzível com evidência visual e interações reais.
- `docs/bd-web-00/`: evidências de build, gates e navegador.

Engine, configuração e conteúdo estão separados. Adicionar expedição futura requer cadastro e conteúdo próprio, sem duplicar páginas. Somente BD-101 foi cadastrado. O prefixo está expresso em helpers e no roteamento Next; mudança de domínio pode preservar o caminho. Para mudar também o prefixo, atualizar pasta de rotas, links da identidade e helpers, mantendo redirects para QR antigos.

### Limite de proteção de respostas

A resposta e os três textos de dicas estão em módulo `"use server"`. Validação incorreta retorna apenas estado e instrução neutra. Dicas chegam individualmente por server action, somente após interação, e são então guardadas no navegador para retomada. O teste de navegador verifica ausência da resposta no HTML/RSC inicial e em todos os scripts carregados antes das dicas.

**P0 não é um mecanismo de autorização de conteúdo canônico.** Progresso local é editável, desbloqueios/epílogos demonstrativos constam na configuração pública e as actions de hints não autenticam sequência narrativa. Isso é permitido somente porque todo esse conteúdo é fictício. Antes de inserir respostas, dicas ou mídias sensíveis reais: manter soluções no servidor, validar autorização/progresso por sessão no servidor, entregar conteúdo protegido sob demanda e usar armazenamento privado para mídia. Nunca confiar no localStorage nem em esconder botões como proteção. Não há DRM e não há login nesta fase.

## C. Rotas

- `/beyonddiscovery`
- `/beyonddiscovery/archive`
- `/beyonddiscovery/archive/bd-101`
- `/beyonddiscovery/archive/bd-101/checkpoint/01`

Expedições/checkpoints inexistentes e caminhos desconhecidos apresentam fallback Beyond Discovery, retorno ao archive e nenhum desbloqueio. Metadata própria, favicon e robots noindex durante P0; noindex não é controle de acesso. Nada foi adicionado ao sitemap público.

## D. Funcionalidades

Checkpoint com estados idle, validating, incorrect, correct e unlocked; resposta normalizada (trim/caixa), limite de 100 caracteres, labels, estado anunciado e mensagem de conectividade. Não revela solução após erro.

Três hints configuráveis: ORIENTATION, RELATION, PARTIAL SOLUTION, com confirmação antes do terceiro e sem penalização. Foco dirigido à região de dicas após revelação.

Progresso em `beyond-discovery:p0:v1:BD-101`, incluindo checkpoints, hints e escolha de final. Retoma ao recarregar e sincroniza eventos entre abas. Conteúdo inválido/versão desconhecida é descartado com segurança. Se o navegador impedir escrita, informa a limitação e mantém a sessão atual em memória.

Reset exige confirmação; cancelamento preserva dados. Remove apenas a chave da expedição, bloqueia respostas assíncronas iniciadas antes do reset e não usa localStorage.clear.

Desbloqueio demonstrativo após checkpoint 01, espaço de mídia com source null, e escolhas PUBLISH/PRESERVE sem epílogos canônicos. O modelo suporta audio/video/image/document/future; não há players reais sem fonte, downloads falsos ou botões que prometam mídia inexistente.

### Offline, performance e privacidade

Não existe PWA/service worker. Progresso já carregado é local; validação e novas dicas requerem conexão e exibem erro recuperável. Evolução: cache versionado do shell e metadados públicos, estratégia explícita de atualização e validação offline apenas quando compatível com a proteção de spoilers; nunca cachear soluções reais indiscriminadamente.

Sem fontes remotas, imagens pesadas ou bibliotecas novas; arte vetorial decorativa inline e fontes do sistema. Landing/archive são estáticos; lógica interativa concentra-se nas rotas da expedição. Mídias futuras devem ser carregadas sob demanda com dimensões estáveis, Next Image quando aplicável e preload conservador para áudio/vídeo.

Nenhum analytics, tracking, formulário pessoal ou serviço terceiro adicionado. Não foi encontrado coletor de analytics no layout global/componentes de navegação; nenhuma requisição a terceiro foi observada nas rotas Beyond Discovery testadas. Respostas seguem apenas para actions na mesma origem. Logs técnicos HTTP do servidor/host podem existir; não foi implementado logging de respostas. Telemetria futura exige finalidade clara, transparência e minimização de dados.

## E. Fixture BD-101

Marcada no código: **P0 FIXTURE — NOT CANONICAL GAME CONTENT**; a interface também informa que é demonstração fictícia.

Um checkpoint 01 chamado Conferência de campo solicita código fictício `CAMPO-42`. O terceiro hint o revela deliberadamente. Acerto libera uma nota de teste sem fatos narrativos, um registro de documento sem arquivo associado e seleção demonstrativa PUBLISH/PRESERVE. Esses identificadores de finais vêm do pedido; nenhum conteúdo de final foi inventado.

Título, série e duração 120–180 minutos vêm do pedido. Player count está em definição. Não foram lidos/importados documentos Master, produzidos artefatos físicos nem adicionadas soluções reais do BD-101.

## F. Visual e evidências

Identidade inicial: papel claro, verde de arquivo, acento terroso, tipografia serifada nos títulos, cartografia abstrata vetorial. Nenhuma estética corporativa NEXACT visível na experiência. A página NEXACT mantém seus controles e título próprios.

Harness: Playwright já disponível no ambiente + Microsoft Edge headless. Agent-browser não estava instalado; não foi instalado pacote substituto. Viewports: smartphone 390×844, tablet 768×1024 e desktop 1440×1000, com reduced motion.

Em cada viewport: quatro rotas válidas, ausência de overflow, controles críticos >=44px, h1/main únicos, labels, nomes acessíveis, foco por teclado, console, ausência de chamadas externas, três hints, erro/acerto, unlock, final, reload e reset. Testes adicionais: rotas inexistentes, erro offline, armazenamento indisponível e preservação da home NEXACT. Screenshots em `bd-web-00/evidence/`; resultados em `browser-results.json`. Falhas HTTP esperadas nos caminhos 404 e no cenário offline não são confundidas com erros em rotas válidas.

A validação é baseline funcional/visual; não certificação integral WCAG nem teste em hardware móvel físico.

## G. Gates

Comandos executados e resultados:

| Gate                             | Resultado                                                                          |
| -------------------------------- | ---------------------------------------------------------------------------------- |
| npm run test                     | 87 testes, 12 arquivos, PASS; 20 testes novos                                      |
| npm run test:integration         | 87 testes, PASS                                                                    |
| npm run typecheck                | PASS                                                                               |
| npm run lint                     | PASS, zero warnings                                                                |
| Formatação dos arquivos do marco | PASS                                                                               |
| npm run format:check global      | FAIL preexistente: 28 arquivos fora do marco                                       |
| npm run db:validate              | PASS, schema Prisma válido                                                         |
| npm run assets:validate          | PASS, zero erros; 27 warnings e 26 infos preexistentes                             |
| npm run security:scan            | PASS no conjunto rastreado pelo scanner existente                                  |
| npm run security:audit           | Exit 0 no limiar critical; 16 vulnerabilidades preexistentes (4 moderate, 12 high) |
| npm run build                    | PASS, migrações desativadas                                                        |
| Browser                          | Ver evidência JSON e screenshots                                                   |
| git diff --check                 | Sem erros de whitespace                                                            |

O scanner existente usa git ls-files: arquivos novos ainda não rastreados não entram nesse gate. Os arquivos novos foram revisados quanto a segredos e importações client/server; não contêm credenciais.

Não foram reduzidos gates, alteradas dependências ou executado audit fix. Package.json e lockfile permanecem intactos. Os 28 arquivos com problemas de formatação já estavam no HEAD e não foram alterados pelo marco; logo o gate global não pode ser declarado verde.

### Reproduzir localmente

Na raiz NEXACT Website, PowerShell:

```powershell
$env:NEXACT_SKIP_DB_MIGRATIONS = '1'
$env:NEXT_TELEMETRY_DISABLED = '1'
npm run test
npm run lint
npm run typecheck
npm run build
node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3107
```

O build usa infraestrutura já existente; a flag impede migração de banco. A funcionalidade Beyond Discovery não precisa de banco ou novas variáveis secretas.

Em outro terminal, com Playwright disponível no ambiente:

```powershell
# Se Playwright não estiver no projeto, aponte para o módulo fornecido pelo ambiente:
$env:BD_PLAYWRIGHT_MODULE = '<caminho absoluto do módulo playwright>'
node scripts/bd-web-browser-check.mjs
```

Não há instalação obrigatória no projeto. O harness usa msedge headless e salva apenas evidências locais.

## H. Deployment

**Nenhum deployment**, público ou preview. Somente build e servidor local em loopback para teste. Sem push, PR, tag, release, migração de banco, envio a terceiros ou alteração de domínio. A publicação deverá seguir autorização explícita e o workflow NEXACT existente.

## I. Pendências reais

1. Resolver a dívida preexistente de formatação (28 arquivos) para que o gate global volte a passar.
2. Tratar as 16 vulnerabilidades preexistentes em trabalho próprio, respeitando compatibilidade e gates; não houve atualização de dependências neste marco.
3. Antes de conteúdo canônico, implementar autorização server-side de progresso/entrega de conteúdos e substituir as fixtures com revisão de spoilers. Mídia real e offline completo continuam fora do escopo P0.

## J. Decisão

BD-WEB-00 PARTIAL — implementação P0 funcional; gate global de formatação bloqueado por 28 arquivos preexistentes fora do marco.

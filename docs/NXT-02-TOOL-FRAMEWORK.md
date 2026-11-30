# NXT-02 — Tool Framework

**Status:** concluído (100%); a suíte global mantém somente a falha externa já registrada no NXT-01  
**Data:** 28 de setembro de 2026  
**Escopo:** framework reutilizável e fixtures internas, sem engines produtivas  
**Progresso estimado do programa NXT:** 30% — especificação, fundação e framework concluídos; ondas funcionais, workspace, integrações e hardening permanecem.

## Resultado do marco

O NXT-02 introduz uma infraestrutura comum para ferramentas escalares, tabulares e baseadas em arquivo. Os cinco shells da primeira onda adotam a estrutura visual do framework, mas permanecem desabilitados, com status `coming-soon`, `noindex` e sem qualquer engine.

Não foram adicionados parser DXF, banco, migration, autenticação, analytics, publicação, deploy ou release.

## Arquitetura efetivamente implementada

```text
src/modules/tools/framework/
├── contracts.ts              # contratos e versões
├── pipeline.ts               # engine pura: parse → normalize → validate → process → format
├── parsing.ts                # parsing numérico pt-BR e tabelas delimitadas
├── units.ts                  # conversão somente nas fronteiras
├── precision.ts              # arredondamento somente de apresentação
├── issues.ts                 # erros/warnings públicos e sanitização
├── local-state.ts            # store local versionado, sem dependência de React
├── useNxtLocalState.ts       # integração browser/React opcional
├── actions.ts                # copy, clear e reset
├── sharing.ts                # query string allowlisted e versionada
├── exporting.ts              # CSV, JSON e TXT com contrato explícito
├── browser-adapters.ts       # Web Share, clipboard e download
├── ui/                       # inputs, ações e shell acessíveis
└── fixtures/                 # engines internas lazy A/B/C
```

As dependências seguem uma direção única:

```text
catálogo público → UI do framework → contratos puros
fixtures internas → pipeline/contratos puros
framework puro ─X→ catálogo/site
```

O barrel `framework/index.ts` exporta somente a camada pura. UI, adaptadores de browser e fixtures exigem imports explícitos. Isso reduz a chance de código client-side ou engines internas entrarem acidentalmente no catálogo.

## Contratos e pipeline

`NXT_FRAMEWORK_VERSION` identifica o contrato comum e cada engine declara sua própria `engineVersion`. Os tipos cobrem:

- inputs de número, texto, enum, boolean, unidade, linhas e tabela;
- contratos preparados, sem processamento, para coordenada, ângulo e arquivo;
- valores canônicos, unidades, precisão e campos de resultado;
- falha discriminada por etapa e sucesso com valor canônico, valor formatado e warnings;
- ações, exportação, compartilhamento e descritor simulado de arquivo.

O engine não importa React nem APIs do navegador. `createToolEngine` executa as etapas em ordem, interrompe a primeira falha e converte exceções inesperadas em `PROCESSING_FAILED`, sem repassar stack, mensagem interna ou payload técnico à interface.

## Parsing, unidades e precisão

- números aceitam vírgula decimal e agrupamento pt-BR explícito, como `1.234,56`;
- entradas perigosamente ambíguas, como `1.234`, são rejeitadas;
- unidade canônica é usada internamente e conversões ocorrem na entrada/saída;
- dimensões incompatíveis são rejeitadas;
- precisão fica limitada entre 0 e 8 casas por padrão;
- arredondamento `half-away-from-zero` é aplicado à apresentação, sem mutar o valor canônico;
- a lista mínima metro/centímetro/milímetro prova a infraestrutura, mas não constitui a matriz do CON-01.

## Erros e warnings

Os códigos públicos são `INPUT_INVALID`, `ASSUMPTION_REQUIRED`, `UNSUPPORTED`, `LIMIT_EXCEEDED`, `PROCESSING_FAILED` e `RESULT_WARNING`. Mensagens passam por limite e fallback conhecidos. O shell apresenta erros em `role="alert"`, warnings textuais e resultado em região `aria-live="polite"`.

## Estado local e privacidade

O estado anônimo usa a chave versionada `nxt:local-state:v1` e valida o documento completo com Zod. Só admite:

- slugs de favoritos;
- até dez slugs recentes e seus timestamps;
- locale `pt-BR`, precisão e sistema métrico.

Valores técnicos, coordenadas, resultados, conteúdo e nomes de arquivo não fazem parte do schema. Documento inválido é ignorado. Bloqueio, quota ou indisponibilidade de `localStorage` degrada para memória sem impedir execução. Há limpeza separada de histórico e preferências, além de limpeza total. Não existe sincronização, banco ou login.

## Ações e compartilhamento

- copiar usa adapter e retorna erro público em vez de exceção;
- limpar preserva a forma do formulário e remove seus valores;
- reiniciar clona os defaults;
- compartilhamento usa Web Share quando disponível e clipboard como fallback;
- URL compartilhável requer versão, allowlist e tipos primitivos; nomes de campo potencialmente sensíveis são recusados;
- exportação declara formato, extensão, UTF-8, delimitador e inclusão de unidades; CSV aplica escape, JSON preserva schema de colunas e TXT usa tabulação.

O contrato é infraestrutura. Nenhuma página pública compartilha, persiste ou exporta valores neste marco.

## Tool Shell e acessibilidade

O shell oferece regiões de formulário, resultado, loading, erro, warning, ações e ajuda/metodologia. Inputs possuem labels, descrições e erros associados; controles repetíveis têm rótulos por linha; ações são botões nativos; estados usam `aria-busy`, `aria-live` e `role="alert"`. Layouts fluidos refluem em mobile e zoom de 200%.

Nos cinco shells públicos, os campos e as cinco ações aparecem apenas como prévia estrutural desabilitada. O texto declara explicitamente que nenhum cálculo, conversão, parsing ou processamento foi implementado.

## Harness técnico interno

As fixtures não entram no registro, rotas, sitemap ou metadata:

| Fixture     | Prova                                                                       | Limite deliberado                            |
| ----------- | --------------------------------------------------------------------------- | -------------------------------------------- |
| A — escalar | parse pt-BR, validação, processamento e formatação                          | dobra um número sem significado profissional |
| B — tabela  | colar linhas, validação parcial, warning e resultado tabular                | aceita apenas rótulo/valor para teste        |
| C — arquivo | descritor, extensão, tamanho, processamento assíncrono e resultado simulado | não recebe bytes nem lê arquivo              |

`fixtures/load.ts` usa `import()` separado para cada classe. Não existe parser real nas fixtures.

## Budgets e gates

| Gate                    | Evidência de projeto                                                       |
| ----------------------- | -------------------------------------------------------------------------- |
| Engine sem React        | pipeline, parsing, unidades, precisão e fixtures são TypeScript puro       |
| Catálogo sem engines    | registro e rotas não importam `framework/fixtures`                         |
| Lazy loading            | única entrada das fixtures usa três imports dinâmicos                      |
| Parser fora do global   | nenhum pacote/import de DXF, PROJ ou CSV parser foi adicionado             |
| Dados sensíveis         | schema local fechado e share por allowlist/versionamento                   |
| Cinco shells sem engine | continuam `coming-soon`, `indexable: false` e sem import de fixture/engine |
| Acessibilidade          | labels, controles nativos, foco visível, alert e região viva testados      |
| NXT-01                  | suíte de fundação executada junto dos testes NXT                           |

## Verificações executadas

Esta seção deve refletir a última execução do marco:

| Verificação                  | Resultado                                                                                  |
| ---------------------------- | ------------------------------------------------------------------------------------------ |
| Testes específicos NXT       | PASS — 25/25, incluindo 11 testes de regressão NXT-01                                      |
| Lint                         | PASS — zero warning                                                                        |
| Typecheck                    | PASS                                                                                       |
| Prettier do escopo NXT       | PASS                                                                                       |
| Build com `NXT_ENABLED=true` | PASS — 144 páginas geradas; três famílias `/tools` dinâmicas                               |
| Suíte global                 | 439 passaram, 34 pulados e uma falha externa preexistente                                  |
| Inspeção do bundle           | PASS — nenhum parser/fixture; chunk client específico do shell: 2.207 bytes sem compressão |

## Falha externa preservada

O baseline do NXT-01 registra uma única falha externa em `tests/integration/beyond-discovery-account.test.ts`, caso `legacyTestEntitlement`: eram 425 testes aprovados, 34 pulados e uma falha (`true` esperado, `false` recebido). Após o NXT-02, são 439 aprovados, 34 pulados e exatamente a mesma falha. O NXT-02 não modifica nem importa Beyond Discovery; portanto, não houve nova regressão global atribuível ao NXT.

## Riscos e decisões pendentes

1. A política de evolução/migração do estado local precisa ser definida antes de uma versão 2; o v1 atualmente falha fechado para memória/defaults.
2. O formato de share deve continuar pequeno; estados tabulares, coordenadas e arquivos não devem migrar para query string.
3. A matriz completa de grandezas e testes metrológicos pertence ao CON-01/NXT-03A.
4. Exportação grande poderá exigir streaming ou Worker, mas isso não deve ser antecipado sem medida real.
5. Seleção e parsing de arquivo precisam de threat model e limites específicos por ferramenta.
6. O teste externo Beyond Discovery impede declarar o baseline global integralmente verde até resolução pelo responsável daquele domínio.

## Entrada recomendada em NXT-03A

Implementar primeiro o CON-01 sobre os contratos existentes, em um módulo isolado e lazy. O escopo deve começar por uma matriz curta e validada de grandezas, testes de referência e UX de troca de unidade/precisão. A ferramenta só pode mudar para `available` e `indexable` depois de validação funcional, conteúdo metodológico, revisão SEO e nova inspeção de bundle.

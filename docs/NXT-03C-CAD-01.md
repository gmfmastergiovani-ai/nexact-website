# NXT-03C — CAD-01 Inspetor DXF

**Status:** concluído; CAD-01 promovido para `available`/indexável após os gates  
**Data:** 28 de setembro de 2026  
**Escopo:** quinta ferramenta produtiva NXT, local-first e sem login  
**Progresso estimado do programa NXT:** 75% — primeira onda funcional concluída; Workspace é o próximo marco recomendado.

## Resultado

CAD-01 inspeciona localmente arquivos `.dxf` ASCII e apresenta versão, unidades, extents/limits, layers, blocos, tipos de entidade e diagnósticos. DXF Binary, DWG, encoding inválido e estruturas truncadas são recusados. O produto não desenha, edita, repara nem converte o arquivo.

As cinco ferramentas da primeira onda estão agora disponíveis atrás de `NXT_ENABLED`: CON-01, CAL-01, TOP-01, TOP-04 e CAD-01. Não foram adicionados backend, login, banco, upload, persistência, integração desktop, deploy ou release.

## Gate de auditoria do parser

Foram avaliadas duas alternativas públicas:

| Alternativa           | Licença | Último sinal observado                                                        | Tamanho desempacotado | Avaliação                                                                                                                       |
| --------------------- | ------- | ----------------------------------------------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `dxf-parser` 1.1.2    | MIT     | pacote npm alterado em 16/06/2022; atividade do repositório observada em 2024 | ~193 KB               | Maduro para leitura 2D ampla, mas materializa um modelo maior que o necessário e declara suporte incompleto a várias entidades. |
| `@dxfjs/parser` 0.3.2 | MIT     | pacote npm alterado em 29/09/2023                                             | ~517 KB               | API mais ampla que o subset do inspetor e custo maior para este marco.                                                          |

Decisão: **parser próprio, mínimo, sem dependência externa**. O código é parte do projeto NEXACT e não introduz licença de terceiros. A decisão reduz superfície, permite limites defensivos e torna explícito o que é interpretado, parcial ou desconhecido. Não implica compatibilidade universal com DXF.

Referências primárias usadas: documentação Autodesk sobre [estrutura ASCII](https://help.autodesk.com/cloudhelp/2023/ENU/AutoCAD-DXF/files/GUID-20172853-157D-4024-8E64-32F3BD64F883.htm), [group codes](https://help.autodesk.com/cloudhelp/2025/ENU/AutoCAD-DXF/files/GUID-89CB823D-614D-4D1E-8204-568EC72DF869.htm), [estrutura de seções](https://help.autodesk.com/cloudhelp/2018/ENU/AutoCAD-DXF/files/GUID-D939EA11-0CEC-4636-91A8-756640A031D3.htm) e [assinatura do DXF Binary](https://help.autodesk.com/cloudhelp/2023/ENU/AutoCAD-DXF/files/GUID-FC1C3C69-DBC2-49E4-893A-000D6538C0FE.htm). A comparação funcional do `dxf-parser` usa sua [documentação do repositório](https://github.com/gdsestimating/dxf-parser).

## Formatos e versões

- aceito: DXF ASCII UTF-8/ASCII com pares `group code`/valor e estrutura `SECTION`/`ENDSEC`/`EOF`;
- recusado: DXF Binary pela assinatura `AutoCAD Binary DXF` ou presença de NUL;
- recusado: DWG, arquivo vazio, encoding inválido, group code inválido e seção truncada;
- homologado no corpus: AC1009 (R12), AC1015 (2000/2002), AC1027 (2013) e AC1032 (2018–2026);
- reconhecido, mas não homologado: AC1012, AC1014, AC1018, AC1021 e AC1024;
- versão ausente ou desconhecida gera diagnóstico, não falsa confirmação.

`$INSUNITS` reconhece os códigos 0–24. Ausência, unidade indefinida ou código desconhecido permanecem visíveis no relatório.

## Subset de entidades

| Tier         | Entidades                                                                                                                                   | Comportamento                                                                |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Interpretada | `LINE`, `POINT`, `CIRCLE`, `ARC`, `LWPOLYLINE`                                                                                              | Contagem, layer/propriedades comuns e geometria 2D segura para extents.      |
| Parcial      | `INSERT`, `POLYLINE`, `VERTEX`, `SEQEND`, `TEXT`, `MTEXT`, `HATCH`, `DIMENSION`, `ELLIPSE`, `SPLINE`, `SOLID`, `3DFACE`, `ATTRIB`, `ATTDEF` | Contagem/propriedades comuns; não contribui para extents.                    |
| Desconhecida | Qualquer outro tipo                                                                                                                         | Contabilizada e diagnosticada; nunca descartada ou apresentada como ausente. |

Texto, atributos e payloads desconhecidos não são executados nem incluídos no relatório derivado.

## Extents

- declarados: pares válidos `$EXTMIN`/`$EXTMAX`;
- limits: pares válidos `$LIMMIN`/`$LIMMAX`;
- calculados: união 2D de pontos/linhas, círculos, arcos e vértices de `LWPOLYLINE`;
- arcos incluem início, fim e quadrantes cardinais pertencentes ao intervalo;
- geometria inválida não produz número inventado e marca o cálculo como parcial;
- presença de qualquer entidade parcial/desconhecida torna os extents calculados parciais;
- divergência entre extents declarados e calculados completos usa tolerância relativa de `1e-6`.

Não são aplicadas transformações de `INSERT`, OCS/WCS, elevação 3D, bulge de polilinha, spline, hatch ou expansão de bloco. Esses itens ficam explicitamente fora do subset.

## Layers e blocos

Layers incluem nome, ACI, linetype, estado ligado/desligado, congelado, bloqueado e contagem de entidades. Referências a layers sem tabela geram aviso. Blocos incluem nome, quantidade de entidades na definição e quantidade de `INSERT`; referência ausente gera aviso.

## Limites e ameaça

| Limite                           | Valor            |
| -------------------------------- | ---------------- |
| Arquivo                          | 2 MiB            |
| Group codes                      | 100.000          |
| Entidades em `ENTITIES`          | 25.000           |
| Entidades em definições de bloco | 25.000           |
| Layers                           | 1.000            |
| Blocos                           | 1.000            |
| Linha/valor                      | 4.096 caracteres |
| Memória estimada                 | 64 MiB           |
| Processamento síncrono           | 750 ms           |

O arquivo é entrada não confiável. Controles cobrem tamanho antes e depois da leitura, explosão de grupos/entidades/tabelas, linhas excessivas, números não finitos, encoding, NUL/binário, seção incompleta e budget temporal. A UI usa renderização React textual; não há `innerHTML`, `eval` ou execução de scripts.

## Privacidade

- leitura por `File.arrayBuffer()` no navegador;
- nenhum `fetch`, XHR, `FormData`, backend ou upload;
- nenhum localStorage, sessionStorage, recentes ou workspace;
- nome/caminho é usado transitoriamente apenas para validar `.dxf` e não entra no estado;
- arquivo, coordenadas, textos, nomes de layer/bloco, atributos e resultados brutos não entram em analytics, URL ou persistência;
- compartilhar usa apenas a URL canônica da ferramenta;
- copiar/exportar gera resumo derivado sem nomes, textos ou coordenadas;
- limpar/reiniciar descarta relatório, mensagens e valor do input.

## Arquitetura, Worker e integração futura

```text
ToolShell
└── Cad01Tool (client, chunk de interface)
    ├── seleção/drop local + relatório
    ├── report.ts (resumo/exportação sanitizada)
    └── loadCad01Parser()
        └── import("./parser") somente após selecionar arquivo
            └── resultado tipado e independente da UI
```

O parser fica em chunk lazy próprio de 10.258 bytes e não entra no bundle global. Nenhuma biblioteca DXF foi adicionada. A interface das ferramentas produtivas permanece em chunk compartilhado de 84.702 bytes; o custo do parser só é solicitado após a ação do usuário.

Decisão: **sem Web Worker neste marco**. O golden de performance processa 20.000 entidades e pouco mais de 80.000 grupos, abaixo de 2 MiB, dentro do budget de 750 ms. O Worker será obrigatório para ampliar substancialmente os limites, suportar entidades complexas/3D ou se telemetria segura de duração indicar bloqueios recorrentes. O `DxfInspectionReport` é serializável e pode cruzar uma fronteira de Worker sem acoplar a UI.

A integração futura com NexactCAD deve consumir o relatório tipado por um adapter explícito. Nenhum protocolo, deep link ou IPC foi criado antecipadamente.

## Corpus sintético e golden tests

`tests/fixtures/cad-01/` contém somente arquivos sintéticos, sem desenhos de clientes:

- R12 mínimo sem unidades/extents;
- AC1027 com units, layers, limits e geometria interpretada;
- AC1032 com bloco, `INSERT`, texto, estado de layer e extents parciais;
- entidade desconhecida com conteúdo adversarial;
- assinatura DXF Binary;
- group code inválido;
- arquivo truncado.

Casos gerados em teste cobrem versões não homologadas/desconhecidas, NUL, encoding inválido, ordem/estrutura, limites de arquivo/grupo/linha/tempo/entidades/layers/blocos, referências ausentes, geometria inválida, seção desconhecida, extents divergentes e relatório sem dados técnicos sensíveis.

## Interface, acesso e SEO

- acesso Free, anônimo, execução local;
- seleção ou drag-and-drop de `.dxf` com limite visível;
- cards de versão, unidades, contagens e formato;
- tabelas semânticas de entidades e layers em scroll horizontal próprio;
- blocos, extents, diagnostics e tiers de suporte explícitos;
- ações copiar, limpar, reiniciar, compartilhar e exportar;
- CTA NexactCAD desabilitada e identificada como futura;
- canonical `/tools/inspetor-dxf`, metadata específica e `WebApplication` JSON-LD;
- categoria CAD e rota entram no sitemap somente quando `NXT_ENABLED=true`.

Desktop 1440×900 e mobile 390×844 foram verificados sem overflow do documento, tela vazia ou overlay. O foco por teclado inicia no skip link visível. O preview registrou somente o warning preexistente do Next sobre `scroll-behavior: smooth`. O seletor de arquivo foi renderizado e acessível; o transporte de file chooser do navegador automatizado não entregou o evento, então o processamento de arquivo no browser ficou coberto por testes de integração/engine e permanece uma verificação manual recomendada antes do deploy.

## Verificações finais

| Verificação                  | Resultado                                              |
| ---------------------------- | ------------------------------------------------------ |
| Testes CAD-01                | PASS — 19/19                                           |
| Cinco ferramentas produtivas | PASS — 165/165                                         |
| Testes NXT                   | PASS — 191/191                                         |
| Typecheck                    | PASS                                                   |
| Lint                         | PASS — zero erro/warning                               |
| Build com `NXT_ENABLED=true` | PASS — 144 páginas; rotas `/tools` presentes           |
| SEO/canonical/sitemap        | PASS em testes da fundação                             |
| Bundle/lazy loading          | PASS — parser lazy 10.258 B; sem dependência DXF       |
| Performance representativa   | PASS — 20.000 entidades dentro de 750 ms               |
| Desktop 1440×900             | PASS — sem overflow/overlay                            |
| Mobile 390×844               | PASS — sem overflow/overlay                            |
| Teclado                      | PASS — skip link recebe foco                           |
| Suíte global                 | 605 passaram, 34 pulados; 1 falha externa preexistente |

## Gate de disponibilidade

Decisão: **`available` e indexável**, condicionada à flag global `NXT_ENABLED` e sem deploy. Parser auditado, subset e limites explícitos, corpus, segurança, privacidade, performance, lazy loading, SEO, responsividade e regressões NXT foram aprovados.

A única falha global permanece em `tests/integration/beyond-discovery-account.test.ts`, caso `legacyTestEntitlement` (`true` esperado, `false` recebido). É externa e preexistente; nenhum arquivo de Beyond Discovery foi alterado pelo CAD-01.

## Arquivos do marco

- `src/modules/tools/tools/cad-01/`: tipos, limites, loader, parser, relatório e UI;
- `src/modules/tools/catalog/ToolShell.tsx`: montagem dinâmica;
- `src/modules/tools/catalog/registry.ts`: promoção controlada;
- `src/app/tools/[toolSlug]/page.tsx`: JSON-LD específico;
- `tests/fixtures/cad-01/`: corpus sintético e proveniência;
- `tests/tools/cad-01-engine.test.ts`: parsing, diagnóstico, segurança, limites e relatórios;
- `tests/tools/cad-01-integration.test.ts`: UI, privacidade, lazy loading, SEO e performance;
- `tests/tools/nxt-foundation.test.ts`: disponibilidade, canonical, categoria e sitemap;
- `docs/NXT-03C-CAD-01.md`: este registro.

## Riscos e próximos passos

1. O ecossistema DXF é amplo; variantes fora do corpus devem gerar diagnóstico e evolução explícita, nunca alegação silenciosa de suporte.
2. O subset não interpreta transformações de bloco, OCS/WCS, 3D, bulges, splines ou georreferenciamento.
3. Arquivos acima dos limites exigirão Worker, streaming ou backend isolado antes de qualquer aumento.
4. A ausência de desenhos reais anonimizados limita a homologação entre exportadores; ampliar o corpus com autorização e proveniência.
5. Executar uma passada manual de seleção e drag-and-drop em Chrome/Edge antes do deploy, devido à limitação do file chooser automatizado.
6. A falha externa de Beyond Discovery impede declarar a suíte global integralmente verde.

Próximo marco recomendado: **NXT-04 — Workspace local**, começando por favoritos e recentes locais versionados, sem login obrigatório e sem armazenar arquivos, coordenadas ou resultados brutos. Integrações com NexactCAD permanecem posteriores ao Workspace.

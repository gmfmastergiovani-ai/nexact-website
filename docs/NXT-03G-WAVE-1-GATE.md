# NXT-03G — Gate de Consolidação da Primeira Onda

**Decisão:** `NXT_WAVE_1_APPROVED_WITH_LIMITATIONS`  
**Data:** 28 de setembro de 2026  
**Marco:** 95% — todos os gates automatizáveis e o file chooser real foram concluídos; drag-and-drop de arquivo e zoom nativo de 200% dependem de uma passada manual no navegador-alvo.  
**Programa NXT:** 80% estimado — primeira onda consolidada; entrada em NXT-04 autorizada.  
**Publicação:** não realizada e ainda condicionada aos itens P1 deste documento.

## Escopo e decisão

O gate consolida CON-01, CAL-01, TOP-01, TOP-04 e CAD-01 como um produto integrado. Não adiciona ferramentas, engines, autenticação, persistência, backend, deploy ou release.

As cinco ferramentas estão `available`, Free sem login, client-side e indexáveis somente quando `NXT_ENABLED=true`. As outras 23 permanecem indisponíveis e não indexáveis.

Foram encontrados e corrigidos dois problemas objetivos:

1. cards disponíveis ainda diziam “Ver escopo e preparação”; agora dizem “Abrir ferramenta”, enquanto cards planejados preservam a chamada anterior;
2. CAD-01 expunha `complete/partial/unavailable`; tela e relatório agora usam “completos/parciais/indisponíveis”.

## Matriz da primeira onda

| Ferramenta | Smoke de navegador                                                                                                                               | Arquivo real | Regressão | Estado      |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------ | --------- | ----------- |
| CON-01     | Conversão, inversão e precisão de três casas; resultado `0,013 m` após inverter cm→m. Contrato de share coberto por testes.                      | N/A          | PASS      | `available` |
| CAL-01     | H=12 m e V=-1 m produziram `-8,333%`, `12,042 m` e sentido “descida”. Seis modos e share cobertos por regressão.                                 | N/A          | PASS      | `available` |
| TOP-01     | Direta 1000/2000 + 90° + 100 m; inversa; entrada DMS 135°; azimute, DMS e quadrante `S 045° ... L` conferidos.                                   | N/A          | PASS      | `available` |
| TOP-04     | CSV real selecionado; detecção PNEZD/PENZD, correção manual E/N, preview de 2 pontos, warning de linha vazia e exportação acionada.              | PASS         | PASS      | `available` |
| CAD-01     | DXF AC1027 válido, AC1032 com bloco/INSERT, malformado, limpar e nova seleção R12. Layers, blocos, entidades, extents e diagnósticos conferidos. | PASS         | PASS      | `available` |

## Homologação funcional

### CON-01

- valor pt-BR, inversão de unidades e precisão configurável exercitados;
- atualização de resultado após inversão confirmada;
- matriz de grandezas, casos-limite, parsing e round-trip de share cobertos por testes;
- Web Share nativo do navegador de QA não expôs uma superfície observável; fallback/URL são cobertos por adapters e testes sem dados fora do contrato.

### CAL-01

- subida/descida, sinal, percentual, ângulo, razão e comprimentos conferidos;
- precisão de três casas confirmada em navegador;
- seis modos, verticais recusadas, limites e share cobertos pela regressão.

### TOP-01

- direta e inversa conferidas com geometria cardinal auditável;
- entrada decimal e DMS exercitadas;
- azimute decimal/DMS, deltas, distância e quadrantes conferidos;
- share permanece somente de configuração, sem coordenadas, distância ou azimute digitado.

### TOP-04

- file chooser real carregou `pnezd-semicolon-decimal-comma.csv`;
- conteúdo permaneceu local e o nome não apareceu no estado ou resultado;
- detecção identificou `;`, decimal `,`, cabeçalho e candidatos PNEZD/PENZD;
- mapeamento foi corrigido manualmente, trocando N/E, e a amostra refletiu a mudança;
- normalização produziu 2 válidos, 0 inválidos e 1 linha vazia avisada;
- exportação foi acionada e a UI confirmou 2 pontos exportados; o provedor de automação não entregou o evento de download para inspeção do artefato;
- colagem, quatro formatos, ambiguidades, rejeições e segurança CSV permanecem cobertos por testes.

### CAD-01

- `geometry-ac1027.dxf`: AutoCAD 2013, metros, 4 entidades, 2 layers, extents completos e nenhum tipo desconhecido;
- `blocks-ac1032.dxf`: versão 2018–2026, bloco `DOOR`, um `INSERT` e extents parciais;
- `malformed-group.dxf`: erro recuperável “Group code inválido na linha 3”, sem manter o relatório anterior;
- “Limpar” voltou ao estado inicial e descartou o valor do input;
- nova seleção de `minimal-r12.dxf`: R12, zero entidades e warnings de unidades/extents;
- file chooser real: PASS;
- drag-and-drop com arquivo do sistema: não executável pela API do navegador de QA, que não oferece anexar arquivo a um gesto de drag. O handler, a mesma função de processamento e falhas são cobertos em código/testes, mas resta homologação manual antes da publicação.

## Catálogo, navegação e descoberta

- catálogo contém 28 ferramentas: 5 disponíveis e 23 planejadas;
- filtro “Disponível” retorna exatamente as cinco ferramentas;
- buscas por `CON-01`, `CAL-01`, `TOP-01`, `TOP-04` e `CAD-01` retornam uma ferramenta correta cada;
- categorias publicáveis: Calculadoras, Conversores, CAD e Topografia/Geodésia;
- Engenharia Civil, Arquitetura/Building e Arquivos/Processamento continuam acessíveis no catálogo, mas não entram no sitemap enquanto não tiverem ferramenta publicada;
- cards disponíveis dizem “Abrir ferramenta”; planejados dizem “Ver escopo e preparação”;
- breadcrumbs das cinco rotas apontam para Home, NEXACT Tools e categoria correta;
- shells mostram status, acesso gratuito e execução local coerentes;
- sitemap com a flag ativa contém exatamente 10 rotas NXT: catálogo, 4 categorias e 5 ferramentas;
- fixtures, testes, rotas internas e as 23 ferramentas planejadas não entram no sitemap.

## UX e acessibilidade

- desktop 1440×900: catálogo e ferramentas sem overflow de documento ou overlay;
- mobile 390×844: busca e conteúdo visíveis, sem overflow de documento;
- equivalente de layout a zoom 200%: viewport CSS 720×450, sem overflow ou perda de conteúdo;
- o navegador de QA ignorou atalhos de zoom, portanto o zoom nativo de 200% permanece como passada manual P1;
- teclado: o primeiro `Tab` torna visível o skip link e `Enter` leva a `#conteudo-principal`;
- inputs, selects, file inputs, tabelas, regiões vivas, warnings e errors possuem nomes/estrutura semânticos;
- tabelas largas preservam scroll interno;
- nenhuma tela vazia, erro de hidratação ou overlay foi observada;
- console final do QA: zero warnings/errors. O warning de smooth scrolling observado em uma sessão anterior não reapareceu na aba isolada do gate.

## Privacidade consolidada

Auditoria estática e testes confirmam nas cinco UIs:

- nenhum `fetch`, XHR, `FormData`, `sendBeacon` ou chamada de backend;
- nenhum `localStorage`/`sessionStorage` usado pelas ferramentas;
- nenhum `console.log/info/warn/error` com dados técnicos;
- analytics NXT permanece desligado;
- arquivo, nome, conteúdo CSV/DXF, layers, blocos, textos, coordenadas e resultados brutos não são persistidos nem registrados;
- CAD-01 compartilha somente a URL canônica;
- TOP-01 e TOP-04 compartilham somente configuração não sensível;
- CON-01/CAL-01 incluem estado escalar somente após ação explícita, conforme contrato documentado;
- relatórios CAD-01 não incluem nomes, textos ou coordenadas; exportação TOP-04 é local e sanitiza fórmulas.

O hook de estado local do framework existe para evolução futura, mas não é importado pelas cinco ferramentas.

## SEO e conteúdo

As cinco rotas foram verificadas no navegador:

| Ferramenta | Canonical                              | Robots          | JSON-LD          |
| ---------- | -------------------------------------- | --------------- | ---------------- |
| CON-01     | `/tools/conversor-unidades-engenharia` | `index, follow` | `WebApplication` |
| CAL-01     | `/tools/inclinacao-rampa-desnivel`     | `index, follow` | `WebApplication` |
| TOP-01     | `/tools/cogo-direta-inversa`           | `index, follow` | `WebApplication` |
| TOP-04     | `/tools/normalizador-pontos-csv-txt`   | `index, follow` | `WebApplication` |
| CAD-01     | `/tools/inspetor-dxf`                  | `index, follow` | `WebApplication` |

Títulos e descriptions são específicos. Cada ferramenta mantém metodologia, hipóteses e limitações próprias; não foi identificada duplicação material além do contrato comum de privacidade. Com `NXT_ENABLED=false`, `/tools` sai do sitemap, recebe bloqueio em robots e as páginas deixam de ser indexáveis.

## Bundle e performance

Build de produção com `NXT_ENABLED=true`: PASS, 144 páginas.

| Artefato lazy                          | Tamanho minificado do build |
| -------------------------------------- | --------------------------- |
| CON-01 engine                          | 3.554 bytes                 |
| CAL-01 engine                          | 6.437 bytes                 |
| TOP-01 engine                          | 7.787 bytes                 |
| TOP-04 engine/parser                   | 8.452 bytes                 |
| CAD-01 parser                          | 10.258 bytes                |
| Chunk compartilhado das interfaces NXT | aproximadamente 84,7 KB     |

- os cinco loaders usam `import("./engine")` ou `import("./parser")`;
- `ToolShell` não importa engine/parser diretamente;
- o catálogo não importa `ToolShell` nem carrega engines;
- nenhum parser externo foi adicionado;
- budgets representativos continuam verdes: TOP-04 próximo de 5.000 linhas e CAD-01 com 20.000 entidades/mais de 80.000 grupos;
- nenhuma regressão de tamanho relevante foi encontrada no gate.

## Testes e gates

| Verificação                     | Resultado                                 |
| ------------------------------- | ----------------------------------------- |
| Regressão das cinco ferramentas | PASS — 165/165                            |
| Suíte NXT consolidada           | PASS — 196/196 em 15 arquivos             |
| Testes específicos do gate      | PASS — 5/5                                |
| Lint                            | PASS — zero erro/warning                  |
| Typecheck                       | PASS                                      |
| Prettier do escopo              | PASS                                      |
| Build com flag ativa            | PASS — 144 páginas                        |
| Suíte global                    | 610 passaram, 34 pulados, 1 falha externa |
| File chooser TOP-04             | PASS — CSV real do corpus                 |
| File chooser CAD-01             | PASS — quatro seleções reais sucessivas   |
| Desktop/mobile/teclado          | PASS                                      |
| Bundle/lazy loading             | PASS                                      |

A única falha global permanece em `tests/integration/beyond-discovery-account.test.ts`, caso `legacyTestEntitlement`: esperava `true` e recebeu `false`. É externa, preexistente e não foi alterada.

## Pendências classificadas

### P0 — impede publicação

Nenhuma.

### P1 — concluir antes da publicação

1. Executar em Chrome/Edge desktop real o gesto de drag-and-drop para TOP-04 e CAD-01, usando arquivos do corpus, e registrar evidência.
2. Executar zoom nativo de 200% no navegador-alvo; o gate automatizado validou o layout equivalente de 720 CSS px, mas o provedor ignorou o atalho de zoom.
3. Confirmar visualmente o arquivo baixado pelo TOP-04 em uma sessão que exponha o evento/download; a UI e a geração do artefato passaram, mas o provedor não retornou o download.

### P2 — melhoria pós-release

1. Automatizar drag-and-drop quando o provedor de browser expuser payload de arquivo.
2. Instrumentar apenas duração em buckets e classes de erro, após uma infraestrutura de analytics durável e consentida.
3. Ampliar corpus real anonimizado entre exportadores, com proveniência e autorização.

### Expansão funcional

- novos formatos/entidades DXF, OCS/WCS, 3D, bulges e transformações de bloco;
- CRS/geodésia no TOP-01/TOP-04;
- arquivos maiores, Worker/streaming;
- integração efetiva com NexactCAD;
- persistência, conta e Workspace.

## Limitações aceitas

- cálculos de CON-01/CAL-01 usam IEEE 754 e precisão de apresentação;
- TOP-01 é geometria cartesiana plana, sem CRS;
- TOP-04 suporta somente UTF-8 e os quatro formatos explícitos;
- CAD-01 suporta o subset ASCII documentado e limites defensivos;
- links escalares de CON-01/CAL-01 existem apenas por ação explícita;
- Web Share e download podem depender das capacidades do navegador.

## Decisão final

`NXT_WAVE_1_APPROVED_WITH_LIMITATIONS`

Não há P0 e as cinco ferramentas estão funcionalmente consolidadas. Os P1 restantes são verificações manuais de interação do navegador, não defeitos conhecidos de engine, catálogo, privacidade, SEO ou bundle.

**Entrada em NXT-04 está autorizada.** Publicação pública permanece condicionada ao fechamento documentado dos três P1, além do hardening/release previsto no roadmap. Nenhum deploy ou release foi executado neste marco.

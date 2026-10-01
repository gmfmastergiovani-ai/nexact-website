# NXT-CALC-02 — Calculadora Gráfica NEXACT

## Estado

- Marco: **CALC-02A — Foundation e Plot Engine**.
- Slug reservado: `/tools/calculadora-grafica`.
- Categoria: **Matemática**.
- Catálogo de desenvolvimento: 32 ferramentas, 8 disponíveis.
- Estado: `coming-soon`, `noindex`; não entra no sitemap.
- Push, deploy, tag e release: fora deste marco.

## Arquitetura

A CALC-02 reutiliza o parser, a AST, o registro de funções e o avaliador da
CALC-01. Não existe segundo interpretador matemático e nenhuma expressão é
executada como JavaScript.

```text
expressão
  → normalização superficial (x²/x³ e coeficiente 2x)
  → parser CALC-01 com allowlist [x]
  → AST tipada
  → bind x no evaluator CALC-01
  → sampler CALC-02
  → segmentos descontínuos
  → SVG
```

| Camada               | Arquivo                                                             | Responsabilidade                                                          |
| -------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Núcleo compartilhado | `calc-01/parser.ts`, `calc-01/evaluator.ts`, `calc-01/functions.ts` | Sintaxe, AST, funções, domínios e avaliação segura                        |
| Compiler gráfico     | `calc-02/compiler.ts`                                               | Habilita somente `x`, normaliza notação gráfica e converte erros          |
| Sampling             | `calc-02/sampler.ts`                                                | Amostragem limitada, midpoint probe e separação de descontinuidades       |
| Viewport             | `calc-02/viewport.ts`                                               | Zoom, pan, reset, validação e ajuste robusto do eixo Y                    |
| Tabela               | `calc-02/table.ts`                                                  | Sequência limitada e avaliação independente por função                    |
| Persistência         | `calc-02/persistence.ts`                                            | Schema local v1, allowlist, limite e fallback                             |
| Lazy boundary        | `calc-02/load.ts`                                                   | Importa engine/compiler/sampler somente no uso da ferramenta              |
| Renderer             | `calc-02/GraphPlot.tsx`                                             | SVG leve, grid/ticks, curvas segmentadas e interação por ponteiro/teclado |
| UI                   | `calc-02/Calc02Tool.tsx`                                            | Funções, modos angulares, viewport, cursor, tabela e acessibilidade       |

## Renderer

Foi escolhido **SVG próprio**, sem dependência gráfica. Para o máximo inicial de
seis curvas e cerca de 420 amostras base por curva, SVG mantém o DOM e os paths
auditáveis, permite clipping nativo, foco/descrição acessíveis e evita uma
biblioteca pesada. Canvas pode ser reavaliado somente se medições futuras
mostrarem volume de pontos incompatível com este orçamento.

Cada série combina cor, rótulo `F1…F6` e padrão de traço distinto; a
identificação não depende apenas de cor. Eixos, origem, grid, ticks e labels são
derivados da mesma janela numérica usada pelo sampler.

## Funções e convenções

- Funções explícitas `y = f(x)`.
- Até seis funções simultâneas, ativáveis individualmente.
- Sintaxe compartilhada com CALC-01: aritmética, potência, parênteses,
  constantes e funções científicas.
- Conveniências gráficas normalizadas antes do parser: `x²`, `x³` e coeficiente
  como `2x`.
- Exemplos cobertos: `x`, `x²`, `2x+1`, `sin(x)`, `cos(x)`, `x³-4x`,
  `sqrt(x)`, `ln(x)` e `1/x`.
- RAD é o default; DEG/RAD/GRAD afetam trigonometria e persistem localmente.

Expressões inválidas produzem erro associado apenas à função correspondente.
Domínio parcial é estado normal: pontos inválidos de `sqrt`, `ln`, divisão por
zero ou tangente interrompem o segmento, sem derrubar outras curvas.

## Sampling e descontinuidades

O sampler usa uma malha uniforme limitada e uma avaliação adicional no ponto
médio de cada intervalo. Um segmento é encerrado quando:

- endpoint ou midpoint está fora do domínio ou não é finito;
- os dois lados têm sinais opostos e magnitudes incompatíveis com a janela;
- salto e desvio do midpoint indicam uma assíntota;
- a curvatura numérica excede o limiar conservador da janela.

Assim, `1/x` e `tan(x)` não recebem linhas artificiais atravessando assíntotas.
O resultado preserva os valores matemáticos; clipping ocorre apenas na
representação SVG. O estado de cada série informa domínio completo, parcial ou
sem pontos válidos na janela.

## Viewport, cursor e tabela

- Janela padrão: `x=[-10,10]`, `y=[-10,10]`.
- Zoom por roda/trackpad e botões; pan por drag, setas do teclado e botões.
- Reset explícito e ajuste opcional de Y com trim conservador de 2% para não
  deixar assíntotas dominarem a janela.
- Gestos ficam restritos à área do gráfico; o restante da página mantém scroll.
- Resumo textual informa os limites atuais.
- O cursor pode ser posicionado no gráfico ou por input numérico acessível e
  lista `f(x)` para cada função válida.
- A tabela recebe x inicial, passo não nulo e até 100 linhas; domínio inválido é
  mostrado como `—`. Cópia tabulada é local e explícita.

## Limites e performance

| Recurso             | Limite/budget                                           |
| ------------------- | ------------------------------------------------------- |
| Funções simultâneas | 6                                                       |
| Expressão           | 256 caracteres por função; 1.536 no total persistido    |
| Parser CALC-01      | 256 tokens; 48 níveis                                   |
| Sampling            | 420 intervalos base; máximo 1.200 por função            |
| Avaliações          | máximo 2.401 por função/redraw; 14.406 com seis funções |
| Tabela              | 100 linhas                                              |
| Viewport            | coordenadas até `±1e9`; span entre `1e-8` e `2e9`       |
| Storage             | 32 KiB                                                  |

Meta de referência para o gate local: uma curva abaixo de 16 ms e seis curvas
abaixo de 80 ms em máquina de desenvolvimento, sem cálculo ilimitado durante
gestos. A UI usa `useDeferredValue`/transição para manter entradas responsivas.
Worker não foi introduzido: o orçamento limitado deve ser medido antes de
adicionar custo de serialização e manutenção.

## Persistência e privacidade

A chave `nexact.tools.calc-02.preferences.v1` usa schema versão 1 e persiste
somente:

- seis expressões e seus estados ativa/inativa;
- modo angular;
- viewport validado.

Cursor, tabela calculada, amostras, AST e resultados não persistem. JSON
corrompido, versão desconhecida, tamanho excedido, valores não finitos e falhas
de leitura/escrita voltam ao padrão sem quebrar a ferramenta. A limpeza é
explícita e independente do Workspace. Não há backend, analytics, URL de share,
logs de expressão ou chamadas de rede.

## Acessibilidade e responsividade

- labels e erros associados a cada função;
- toggles com checkbox e identificação textual `F1…F6`;
- DEG/RAD/GRAD expostos como grupo com `aria-pressed`;
- gráfico focalizável com descrição da janela e teclado;
- botões equivalentes para zoom/pan/reset/ajuste;
- cursor com alternativa numérica;
- tabela semântica, caption e scroll próprio;
- layout empilhado no mobile e sem dependência exclusiva de gesto ou cor.

## Fora do escopo

Raízes automáticas, extremos, interseções, derivadas, integrais, regressão,
polar, paramétricas, inequações, 3D e CAS permanecem para CALC-02B/C.

## Gate CALC-02A

O marco exige regressão do núcleo CALC-01, testes golden independentes do
renderer, catálogo 32/8, noindex/sitemap protegidos, bundle lazy, browser
desktop/mobile, performance dentro dos budgets e nenhum P0/P1. As evidências e
contagens finais devem ser registradas após a execução completa dos gates.

## Evidências finais

Data: 2026-10-01.

| Verificação                                | Resultado                                                                        |
| ------------------------------------------ | -------------------------------------------------------------------------------- |
| CALC-02 compiler/sampler/estado/integração | 24/24 PASS em 3 arquivos                                                         |
| CALC-01 preservada                         | 116/116 PASS                                                                     |
| Suíte NXT                                  | 413/413 PASS em 29 arquivos                                                      |
| Suíte global                               | 517/517 PASS em 45 arquivos                                                      |
| Integração global                          | 104/104 PASS em 16 arquivos                                                      |
| Quality Gate NXT                           | 3/3 PASS                                                                         |
| Lint/typecheck                             | PASS, sem warnings ou erros                                                      |
| Prettier do escopo                         | PASS                                                                             |
| Security scan                              | PASS; nenhum segredo em 863 arquivos rastreados                                  |
| Audit                                      | PASS no limiar crítico; 0 critical, 34 high e 14 moderate transitivos            |
| Build NXT ON                               | PASS; Next.js 16.3.8; 145/145 páginas                                            |
| Gate do artefato                           | PASS; três rotas NXT compiladas                                                  |
| Catálogo                                   | 32 ferramentas; 8 disponíveis; CALC-02 `coming-soon/noindex`                     |
| Bundle                                     | engine CALC-02 em chunk lazy de 14.630 B; ausente do chunk inicial da UI         |
| Performance                                | seis curvas/420 intervalos abaixo do budget local de 80 ms                       |
| Browser desktop                            | 1280 px; funções, erro independente, zoom, pan por teclado, cursor e tabela PASS |
| Browser mobile                             | 390 px; sem overflow global, gráfico com 298 px e tabela rolável PASS            |

Smoke de navegador:

- `x²` e `sin(x)` renderizados simultaneamente;
- `1/x` produz dois paths visuais e não atravessa a assíntota em `x=0`;
- expressão inválida `2+` preserva a curva válida e marca suas células como
  inválidas;
- tabela de `1/x` mostra `—` em `x=0`;
- Zoom + altera a janela de `[-10,10]` para `[-8,8]` e ArrowRight executa pan
  acessível;
- reload restaura expressões, modo e viewport na única chave local aprovada;
- limpeza restaura defaults e deixa `localStorage` sem a chave CALC-02;
- falha injetada em `Storage.setItem` não quebra cálculo ou plot;
- nenhuma requisição foi emitida ao editar e recalcular uma expressão;
- catálogo local mostra 32 ferramentas, 8 disponíveis, Matemática e CALC-02
  como “Em breve”;
- metadata da rota contém canonical reservado e `noindex, nofollow`.

O `format:check` global continua no baseline ambiental conhecido do checkout
Windows, agora reportando 791 arquivos por normalização CRLF/LF. Nenhum arquivo
fora do escopo foi reformatado; o check direcionado e `git diff --check` estão
verdes. Os 48 advisories transitivos sem severidade critical também são baseline
externo e não foram introduzidos por dependência nova — a CALC-02A adiciona zero
pacotes.

## Decisão

`CALC_02A_APPROVED`

- Marco CALC-02A: 100%.
- CALC-02 estimada: 55% até publicação, considerando CALC-02B/C e gate público.
- P0: nenhum.
- P1: nenhum.
- P2: revisão transversal das dependências transitivas e baseline global de
  finais de linha, fora do escopo funcional da ferramenta.
- Próximo marco recomendado: CALC-02B — análises assistidas (raízes,
  interseções e extremos) sobre o contrato de segmentos já aprovado, sem tornar
  a ferramenta pública antes do gate final.

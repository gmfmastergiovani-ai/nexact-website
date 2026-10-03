# NXT-CALC-02 — Calculadora Gráfica NEXACT

## Estado

- Marco: **CALC-02C — Derivada, Integral e Gate Final**.
- URL canônica preparada: `/tools/calculadora-grafica`.
- Categoria: **Matemática**.
- Catálogo integrado: 32 ferramentas, 9 disponíveis.
- Estado: `available`, `index, follow`; entra no sitemap somente com
  `NXT_ENABLED=true`.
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
| Análise numérica     | `calc-02/analysis.ts`                                               | Candidatos, refinamento, validação e deduplicação limitados               |
| Cálculo numérico     | `calc-02/calculus.ts`                                               | Derivada adaptativa, tangente e Simpson adaptativo com fail-safe          |
| Viewport             | `calc-02/viewport.ts`                                               | Zoom, pan, reset, validação e ajuste robusto do eixo Y                    |
| Tabela               | `calc-02/table.ts`                                                  | Sequência limitada e avaliação independente por função                    |
| Persistência         | `calc-02/persistence.ts`                                            | Schema local v1, allowlist, limite e fallback                             |
| Lazy boundary        | `calc-02/load.ts`                                                   | Importa engine/compiler/sampler somente no uso da ferramenta              |
| Renderer             | `calc-02/GraphPlot.tsx`                                             | SVG leve, grid/ticks, curvas segmentadas e interação por ponteiro/teclado |
| UI                   | `calc-02/Calc02Tool.tsx`                                            | Funções, modos angulares, viewport, cursor, tabela e acessibilidade       |
| Painel de cálculo    | `calc-02/CalculusPanel.tsx`                                         | Fluxos explícitos de derivada, tangente, integral, área e cópia           |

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

## Raízes, interseções e extremos

A análise é independente do SVG e segue o pipeline:

```text
função → segmentos válidos → candidatos → refinamento → validação → resultado
```

- **Zeros:** cruzamentos de sinal usam bisseção limitada. Pontos exatamente
  amostrados são aceitos pela tolerância numérica. Mínimos locais de `|f(x)|`
  viram candidatos a raízes tangenciais e passam por busca áurea antes da
  validação residual.
- **Interseções:** o engine avalia `f(x) - g(x)` sem concatenar expressões e
  exige domínio válido nas duas funções. Os zeros refinados recebem o valor de
  `f(x)` como coordenada vertical.
- **Extremos:** mudanças locais no sentido das amostras geram candidatos. A
  busca áurea refina o mínimo de `f(x)` ou de `-f(x)` e uma vizinhança interna
  valida o tipo. Bordas não entram como candidatos.

Cada operação usa os mesmos segmentos conservadores da plotagem. Refinamento
jamais atravessa gap, domínio inválido ou resultado não finito. `1/x` e
`tan(x)` têm casos golden contra falsos resultados em assíntotas.

O intervalo X do viewport é o padrão e pode ser alterado manualmente. A análise
ocorre somente no clique em **Analisar**; pan, zoom, expressão ou modo angular
invalidam resultados anteriores e solicitam nova ação explícita.

### Tolerâncias e limites

| Controle                       | Valor                                     |
| ------------------------------ | ----------------------------------------- |
| Malha de análise               | 1.000 intervalos                          |
| Tolerância X                   | `max(1e-10, span × 1e-10)`                |
| Tolerância residual Y          | `1e-8`                                    |
| Iterações por refinamento      | 72                                        |
| Candidatos por operação        | 256                                       |
| Resultados retornados          | 64                                        |
| Avaliações máximas por análise | 30.000                                    |
| Fail-safe temporal             | 500 ms                                    |
| Formatação visual              | até 8 casas, separada da precisão interna |

Falha de domínio ou convergência descarta somente o candidato. Todos os laços
são limitados, e a lista informa quando o teto de resultados foi atingido.

## UX da análise

- ações textuais **Zero**, **Interseção**, **Mínimo** e **Máximo**;
- seleção de uma ou duas funções válidas conforme a operação;
- intervalo explícito e ação para restaurar o viewport atual;
- lista acessível por teclado com tipo, índice, funções e coordenadas;
- navegação Anterior/Próximo entre múltiplos resultados;
- seleção sincroniza o cursor e realça o marcador sem modificar o viewport;
- marcadores combinam círculo, rótulo textual `Z`, `I`, `Mín` ou `Máx` e índice,
  sem depender apenas de cor.

Resultados da análise não entram no schema persistido e não são enviados à
rede.

## Derivada e reta tangente

A derivada em `x₀` usa diferença central com `h` inicial proporcional à escala
de `x₀` e redução sucessiva por dois. O valor só é aceito quando estimativas
consecutivas convergem e as inclinações esquerda/direita concordam. Essa dupla
validação impede apresentar uma derivada falsa em cantos como `abs(x)` em zero.

Quando apenas um lado pertence ao domínio, o engine admite fallback unilateral
somente após convergência repetida e devolve warning explícito. Ponto fora do
domínio, resultado não finito, canto, assíntota, não convergência ou estouro de
budget produzem falha tipada, não um número aparente.

A tangente é derivada do mesmo resultado aceito:

`y = f(x₀) + f′(x₀)(x − x₀)`

Ela é um overlay tracejado no SVG e nunca altera expressão, AST ou série. O
ponto analisado recebe marcador textual `D`. A apresentação arredonda somente
ao formatar; slope, intercept e ponto mantêm a precisão interna.

## Integral algébrica e área geométrica

Antes de integrar, o engine executa uma pré-varredura de 1.000 intervalos com
midpoint probe e exige um único segmento de domínio completo. Assim, `1/x`
atravessando zero, `tan(x)` atravessando assíntota, `ln(x)` ou `sqrt(x)` em
intervalo parcialmente inválido são recusados.

Intervalos regulares usam Simpson adaptativo iterativo. Cada subdivisão compara
a soma dos dois meios com a estimativa anterior e aplica correção de ordem;
tolerâncias, profundidade, avaliações, subdivisões e tempo são limitados.

- **Integral algébrica:** integra `f(x)` e preserva a orientação `[a,b]`; área
  abaixo do eixo contribui negativamente.
- **Área geométrica:** integra `|f(x)|`, sempre positiva, sem ser rotulada como
  integral algébrica.

O sombreado é derivado apenas após uma integração aceita. Regiões são separadas
nos zeros e combinam texto, cor e hachuras distintas: azul `/` para contribuição
positiva e vermelho `\\` para negativa. O resultado textual continua sendo a
fonte acessível e auditável.

### Tolerâncias e budgets do cálculo

| Controle                           | Valor  |
| ---------------------------------- | ------ |
| Tolerância absoluta                | `1e-8` |
| Tolerância relativa                | `1e-8` |
| Iterações/profundidade máximas     | 20     |
| Subdivisões máximas da integração  | 4.096  |
| Avaliações máximas por ação        | 30.000 |
| Fail-safe temporal por ação        | 500 ms |
| Amostras do sombreado após sucesso | 180    |

Derivada e integral só rodam no botão **Calcular**. Pan, zoom, função ou modo
angular invalidam overlays/resultados anteriores e não disparam cálculo oculto.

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
| Análise             | 30.000 avaliações e 64 resultados por ação              |
| Derivada/integração | 30.000 avaliações, 4.096 subdivisões e 500 ms por ação  |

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
- painel de cálculo com grupo de operações, resultado em live region, warnings
  e cópia explícita;
- integral positiva/negativa identificada por texto e hachura, não só cor;
- layout empilhado no mobile e sem dependência exclusiva de gesto ou cor.

## Fora do escopo

Polar, paramétricas, inequações/regiões gerais, regressão, estatística, gráficos
3D, superfícies, complexos no plano e CAS/cálculo simbólico permanecem fora da
primeira versão. Derivação e integração são exclusivamente numéricas.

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

## Gate CALC-02B

O gate exige golden cases independentes para raízes, interseções e extremos;
ausência de falsos resultados em assíntotas, bordas ou domínio inválido;
marcadores coerentes com a lista textual; análise apenas sob ação explícita;
desktop/mobile/teclado e regressão integral do NXT verdes.

### Evidências CALC-02B

Data: 2026-10-01.

| Verificação            | Resultado                                                                 |
| ---------------------- | ------------------------------------------------------------------------- |
| CALC-02A+B             | 43/43 PASS em 3 arquivos                                                  |
| Golden engine CALC-02  | 35/35 PASS                                                                |
| CALC-01 preservada     | 116/116 PASS                                                              |
| Suíte NXT              | 432/432 PASS em 29 arquivos                                               |
| Suíte global           | 536/536 PASS em 45 arquivos                                               |
| Integração global      | 104/104 PASS em 16 arquivos                                               |
| Quality Gate NXT       | 3/3 PASS                                                                  |
| Lint/typecheck         | PASS, sem warnings ou erros                                               |
| Prettier do escopo     | PASS                                                                      |
| Security scan          | PASS; nenhum segredo em 877 arquivos rastreados                           |
| Audit                  | PASS no limiar crítico; 0 critical, 34 high e 14 moderate transitivos     |
| Build NXT ON           | PASS; Next.js 16.3.8; 145/145 páginas                                     |
| Gate do artefato       | PASS; três rotas NXT compiladas                                           |
| Bundle engine          | chunk lazy de 17.935 B; ausente do chunk UI/catálogo                      |
| Bundle UI CALC-02      | 181.243 B no chunk de ferramentas                                         |
| Performance da análise | quatro operações golden abaixo do budget local de 150 ms                  |
| Browser desktop        | 1280 px; resultados, marcadores, seleção e teclado PASS                   |
| Browser mobile         | 390 px; `scrollWidth=390`, SVG 298 px, lista e controles utilizáveis PASS |
| Catálogo/SEO           | 32/8; CALC-02 `coming-soon`, `noindex` e ausente do sitemap               |

Golden cases cobrem:

- raízes linear, quadrática, múltiplas, tangencial e trigonométrica;
- ausência de raiz e proteção explícita para `1/x` e `tan(x)`;
- interseções única, múltiplas, tangencial, inexistente e domínio parcial;
- mínimo, máximo, múltiplos extremos, monotonia, borda e descontinuidade;
- teto de 30.000 avaliações, 72 iterações e 64 resultados.

Smoke de navegador:

- `x²−4` retornou `(-2,0)` e `(2,0)` com `Z1/Z2` no SVG;
- `x² = 4` retornou `(-2,4)` e `(2,4)` com `I1/I2` e lista coerente;
- selecionar resultado sincronizou o cursor e realçou somente o marcador;
- Zoom + removeu marcadores e retornou a “Nenhuma análise executada”, sem
  recalcular automaticamente;
- o botão Analisar recebeu foco e foi ativado por Enter na build de produção;
- desktop e mobile não apresentaram erro de console, hidratação ou overflow;
- nenhuma dependência, backend, analytics ou persistência de resultados foi
  adicionada.

O `format:check` global permanece no baseline ambiental de CRLF/LF e reporta
790 arquivos fora do escopo. Os arquivos CALC-02B passam no check direcionado e
em `git diff --check`. Os 48 advisories transitivos sem severidade critical
continuam no baseline e não foram introduzidos por este marco.

### Decisão CALC-02B

`CALC_02B_APPROVED`

- Marco CALC-02B: 100%.
- CALC-02 estimada: 80% até publicação.
- P0: nenhum.
- P1: nenhum.
- P2: advisories transitivos e baseline global de finais de linha, ambos
  transversais e sem mudança neste marco.
- A decisão anterior `CALC_02A_APPROVED` permanece como baseline histórico.
- Próximo marco recomendado: CALC-02C — derivada, reta tangente, integral, área
  e gate final controlado de publicação.

## Gate CALC-02C

O gate final promove a ferramenta somente com golden cases analíticos de
derivada e integral, recusa conservadora de singularidades, overlays coerentes
com os resultados, regressão integral e acessibilidade verificada em browser.

### Evidências CALC-02C

Data: 2026-10-01.

| Verificação                   | Resultado                                                                      |
| ----------------------------- | ------------------------------------------------------------------------------ |
| CALC-02 A+B+C                 | 67/67 PASS em 3 arquivos                                                       |
| Golden engine CALC-02         | 58/58 PASS                                                                     |
| CALC-01 preservada            | 116/116 PASS                                                                   |
| Suíte NXT                     | 456/456 PASS em 29 arquivos                                                    |
| Suíte global                  | 560/560 PASS em 45 arquivos                                                    |
| Integração global             | 104/104 PASS em 16 arquivos                                                    |
| Quality Gate NXT              | 3/3 PASS; protege CALC-02, Matemática e as 9 disponíveis                       |
| Lint/typecheck                | PASS, sem warnings ou erros                                                    |
| Prettier do escopo/diff check | PASS                                                                           |
| Security scan                 | PASS; nenhum segredo em 879 arquivos rastreados                                |
| Audit                         | PASS no limiar crítico; 0 critical, 34 high e 14 moderate transitivos          |
| Build NXT ON/OFF              | PASS nos dois modos; Next.js 16.3.8; 145/145 páginas                           |
| Gate do artefato              | PASS; três rotas NXT compiladas com `NXT_ENABLED=true`                         |
| Catálogo/SEO                  | 32/9; CALC-02 `available`, `index, follow`, canonical e sitemap                |
| Bundle engine                 | 22.988 B em chunk lazy próprio; ausente dos manifests iniciais catálogo/rota   |
| Bundle UI de ferramentas      | 188.665 B; sem engine/compiler no chunk inicial                                |
| Browser desktop               | 1280 px; sem overflow, console/hidratação limpos, cálculo por Enter PASS       |
| Browser mobile                | 390 px; `scrollWidth=390`, tabela rolável focalizável e controles utilizáveis  |
| Axe                           | 0 violations WCAG A/AA no conteúdo principal; contraste indeterminado em 2 nós |

Golden cases adicionais cobrem:

- `d(x²)/dx` em 3, seno RAD/DEG, constante, linear e escala `x=1e6`;
- equação da tangente e preservação do ponto matemático;
- recusa de domínio, canto em `abs(x)` e assíntota em `1/x`;
- integral de constante, linear, `x²`, seno, intervalo invertido, resultado
  zero e região negativa;
- distinção `∫[-1,1]x dx = 0` versus `∫[-1,1]|x| dx = 1`;
- recusa de `1/x`, `tan(x)`, `ln(x)` e `sqrt(x)` quando o intervalo atravessa
  singularidade ou domínio inválido.

Smoke de browser da build de produção:

- tangente de `x²` em 3 retornou slope `6` e equação `y=6x−9`, com linha
  tracejada e marcador `D` no SVG;
- integral de `x²` em `[0,3]` retornou `9` e região positiva hachurada;
- área geométrica de `x` em `[-1,1]` retornou `1`, com regiões positiva e
  negativa separadas e identificadas por texto/hachura;
- `1/x` em `[-1,1]` foi recusada com aviso de domínio/descontinuidade;
- botão **Calcular** foi focalizado e ativado por Enter;
- canonical `https://nexact.com.br/tools/calculadora-grafica`, `index, follow`,
  dois JSON-LD, breadcrumb completo, categoria Matemática e rota no sitemap;
- sitemap não contém ferramentas planejadas verificadas;
- nenhuma requisição com expressão, ponto, intervalo ou resultado foi criada.

O axe inicialmente encontrou a tabela rolável sem acesso por teclado. O gate
foi corrigido com região nomeada e `tabIndex=0`; a repetição encerrou com zero
violations no conteúdo principal. A varredura da página completa ainda aponta
contraste global preexistente no texto institucional do Footer, fora do módulo
CALC-02. O check global do Prettier também permanece no baseline conhecido de
normalização CRLF/LF (787 arquivos); todos os arquivos deste marco passam no
check direcionado. Nenhuma dependência foi adicionada.

### Decisão CALC-02C

`CALC_02_READY_FOR_INTEGRATION`

- Marco CALC-02C: 100%.
- CALC-02: 100% funcional e preparada para integração/publicação controlada.
- P0: nenhum.
- P1: nenhum no escopo CALC-02.
- P2 externo: contraste institucional do Footer detectado pelo axe completo;
  advisories transitivos sem critical; baseline global CRLF/LF.
- Push, deploy, tag e release não foram executados.
- Próximo passo: integrar o commit local sobre a `main` canônica, repetir os
  gates no HEAD integrado e somente então solicitar autorização de publicação.

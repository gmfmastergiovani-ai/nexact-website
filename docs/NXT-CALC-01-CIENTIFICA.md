# NXT-CALC-01 — Calculadora Científica NEXACT

## Estado

- Marco: **CALC-01C — Acabamento e Gate de Publicação**.
- Base aprovada: `15323ca` (CALC-01B); branch local de trabalho: `codex/nxt-calc-01c`.
- Slug reservado: `/tools/calculadora-cientifica`.
- Categoria: **Matemática**.
- Catálogo no código aprovado: `available`, indexável e presente no sitemap quando `NXT_ENABLED=true`.
- Publicação, push, deploy, tag e release: não executados neste marco.

## Decisão de arquitetura

Foi adotada implementação própria, pequena e auditável, sem biblioteca matemática adicional. O escopo ALG aprovado não justifica incorporar um parser genérico maior; a solução local reduz superfície de supply chain, mantém o bundle proporcional e permite impor limites de segurança antes da construção da AST.

O fluxo é estritamente separado:

```text
expressão → tokenização → parsing → AST → avaliação → formatação → UI
```

| Camada        | Arquivo                 | Responsabilidade                                                              |
| ------------- | ----------------------- | ----------------------------------------------------------------------------- |
| Tokens        | `tokens.ts`             | Léxico pt-BR/canônico, normalização de operadores e limites de tamanho/tokens |
| Parser/AST    | `parser.ts`, `types.ts` | Gramática, precedência, associatividade e nós tipados                         |
| Funções       | `functions.ts`          | Registro extensível de funções científicas e conversão angular                |
| Avaliação     | `evaluator.ts`          | Operações puras, domínios, ANS, constantes e contexto opcional de variáveis   |
| Formatação    | `formatter.ts`          | Normal, SCI e ENG sem alterar o valor interno                                 |
| Orquestração  | `engine.ts`             | Contrato determinístico de entrada/resultado e sanitização de erros           |
| RPN           | `rpn.ts`                | Pilha e operações puras que reutilizam avaliador/funções ALG                  |
| Estado local  | `memory-history.ts`     | Memória M e histórico limitado                                                |
| Persistência  | `persistence.ts`        | Schema local versionado, allowlist e fallback seguro                          |
| Lazy boundary | `load.ts`               | Engines ALG/RPN por `import()` somente na primeira execução                   |
| UI            | `Calc01Tool.tsx`        | Modos ALG/RPN, teclado, memória, histórico e apresentação acessível           |

Não há `eval`, `Function`, interpretação de propriedades, acesso ao DOM no engine, rede, storage ou dependência de React no núcleo matemático.

## Gramática e convenções

Precedência, da maior para a menor:

1. valores, constantes, chamadas e parênteses;
2. pós-fixos `!` e `%`;
3. potência `^`, associativa à direita;
4. sinais unários `+` e `−`;
5. multiplicação e divisão;
6. adição e subtração.

Consequências auditáveis:

- `2^3^2 = 512`;
- `−2^2 = −4`;
- `2^-2 = 0,25`;
- `50% = 0,5` — percentual pós-fixo significa dividir o operando por 100.

A UI aceita operadores ASCII ou `×`, `÷`, `−`, constante `π`, vírgula ou ponto decimal. Separadores de milhar não são inferidos. A representação léxica é normalizada internamente para ponto decimal antes da conversão numérica.

## Capacidades CALC-01A/B/C

- Aritmética: `+`, `−`, `×`, `÷`, potência, sinais unários e parênteses.
- Funções: `sqrt`, `cbrt`, raiz n-ésima, `abs`, `sin`, `cos`, `tan`, `asin`,
  `acos`, `atan`, `log10`, `ln`, `log2`, `10ˣ`, `eˣ`, `2ˣ`, `x²`, `x³`,
  inverso, troca de sinal, `trunc`, `floor` e `ceil`.
- Pós-fixos: percentual e fatorial.
- Combinatória: `nPr` e `nCr`; módulo usa resto com sinal do dividendo.
- Constantes/estado: `π`, `e`, `φ`, `τ` e `ANS`.
- Exponenciais: `10^x` e `e^x` usam a mesma operação de potência do núcleo.
- Ângulos: DEG, RAD e GRAD; funções inversas retornam no modo selecionado.
- Apresentação: Normal, SCI e ENG, com precisão de 0 a 12 casas.
- RPN: pilha X/Y/Z/T, `ENTER`, `X↔Y`, `R↓`, `DROP`, operações binárias e
  funções científicas sobre X.
- Memória: um registrador M com `STO`, `RCL`, `M+`, `M−` e `MC`, com contrato
  preparado para mais registradores sem criar outro engine.
- Histórico: até 50 cálculos ALG/RPN, reutilização do resultado e limpeza
  explícita.

O valor interno é `number` IEEE 754 e não sofre arredondamento intermediário. A formatação ocorre apenas após a avaliação. `NaN`, infinito e overflow são convertidos em erro público.

## Erros e limites de segurança

São tratados explicitamente:

- divisão por zero;
- raiz real de negativo;
- logaritmo fora do domínio;
- fatorial não inteiro, negativo ou acima de 170;
- expressão vazia/incompleta;
- parênteses incompatíveis;
- token ou função desconhecida;
- domínio trigonométrico inválido;
- ANS indisponível;
- resultado não finito.

Limites:

- 512 caracteres;
- 256 tokens;
- 48 níveis de parsing/avaliação;
- fatorial e operandos combinatórios com `0 ≤ r ≤ n ≤ 170`.
- chamadas binárias ALG aceitam exatamente dois argumentos separados por `;`.

Falhas preservam a expressão digitada e o último ANS válido. Entradas com JavaScript, HTML/script, acesso a propriedade/prototype ou tokens malformados são apenas dados inválidos.

## Contrato da pilha RPN

A pilha é armazenada na ordem `[X, Y, Z, T]`, com profundidade explícita entre
zero e quatro:

- a entrada de um número substitui X quando não há lift pendente;
- depois de um resultado, o próximo número eleva a pilha antes de ocupar X;
- `ENTER` duplica X em Y e deixa a próxima entrada substituir X;
- operação binária calcula `Y op X`, coloca o resultado em X e faz
  `Y ← Z`, `Z ← T`, mantendo a duplicação de T quando a pilha estava cheia;
- operação unária substitui somente X;
- `X↔Y` troca os dois primeiros registradores;
- `R↓` gira somente os registradores ativos;
- `DROP` remove X e desloca os demais para baixo;
- qualquer erro mantém referência, valores, profundidade e sinais da pilha
  anterior.

Casos canônicos cobertos: `2 ENTER 3 + = 5`, `5 ENTER 2 yˣ = 25` e
`30 sin = 0,5` em DEG. Todas as operações são delegadas a `evaluator.ts` e
`functions.ts`; não existe um segundo motor matemático.

## UI e teclado

A interface possui display de expressão e resultado, teclado numérico, operadores,
parênteses, funções científicas, ANS, backspace, limpar entrada e reset.
DEG/RAD/GRAD e Normal/SCI/ENG usam grupos com estado `aria-pressed`. O botão
`2nd`, também com estado exposto, alterna a camada secundária sem esconder as
operações aritméticas essenciais.

No modo ALG, funções binárias usam `função(Y;X)`, por exemplo `root(3;27)`,
`mod(10;3)`, `nPr(5;2)` e `nCr(5;2)`. O ponto e vírgula evita ambiguidade com a
vírgula decimal. No modo RPN, as mesmas operações calculam `Y op X`.

O teclado físico só é tratado dentro da calculadora focada:

- números, operadores, parênteses, ponto e vírgula;
- `Enter` ou `=` calcula;
- `Backspace` apaga quando o contêiner está focado e mantém edição nativa no campo;
- `Escape` limpa a entrada;
- `Delete` limpa somente quando o contêiner, e não um campo, está focado;
- modificadores `Ctrl`, `Meta` e `Alt` não são interceptados.

No modo RPN, números, separador decimal e operadores atuam diretamente na
pilha; `Enter` eleva, `Backspace` edita a entrada corrente, `Escape` limpa a
entrada, `S` executa `X↔Y`, `R` executa `R↓` e `D` executa `DROP`. Os atalhos
só são tratados quando o foco está dentro da calculadora e não está em campo,
botão ou select.

A troca ALG/RPN preserva ANS, DEG/RAD/GRAD, modo de apresentação e precisão.
Expressão ALG e pilha RPN permanecem em seus estados próprios; nenhuma conversão
implícita ocorre entre as duas notações.

## Persistência, privacidade e falhas

A chave exclusiva `nexact.tools.calc-01.preferences.v1` usa schema versão 1 e
allowlist fechada:

- modo ALG/RPN;
- DEG/RAD/GRAD;
- Normal/SCI/ENG e precisão;
- registrador M;
- até 50 registros de histórico.

Expressão, ANS, entrada e pilha RPN não são persistidos. O payload é limitado a
32 KiB, dados não finitos são recusados e versões desconhecidas ou JSON
corrompido voltam ao padrão. Exceções de leitura, escrita e remoção são
capturadas; a calculadora continua funcional somente em memória. A ação
“Limpar dados locais” remove a chave e restaura as preferências persistidas.

Essa persistência é independente do Workspace global. Nenhum valor é enviado a
backend, analytics, URL ou log.

## Contrato futuro: CALC-02

O RPN já consome as operações binárias, fatorial e registro de funções exportados
pelo avaliador da CALC-01A.

O parser aceita opcionalmente uma allowlist de variáveis e o avaliador recebe um mapa de valores. O modo público ALG não habilita variável alguma; a CALC-02 poderá habilitar `x`, construir uma AST uma vez e avaliá-la para diferentes valores sem acoplamento a plotagem, SVG ou React.

Contrato reutilizável:

```ts
parseExpression(source, { allowedVariables: ["x"] });
evaluateAst(ast, { angleMode, ans, variables: { x } });
```

Gráficos, múltiplos registradores nomeados, matrizes, complexos, estatística,
solver e cálculo simbólico continuam fora do escopo.

## Privacidade e descoberta

Expressão corrente, entrada, pilha e ANS permanecem apenas no estado efêmero da
página. Quando o usuário calcula, a expressão ALG ou descrição da operação RPN
passa a integrar explicitamente o histórico local limitado. Preferências, M e
histórico seguem a allowlist descrita acima. Nada é enviado ao
backend/analytics, gravado em URL ou persistido no Workspace.
A categoria Matemática e a CALC-01 passam a ser publicáveis e indexáveis no
código deste marco somente quando `NXT_ENABLED=true`. O catálogo contém 31
ferramentas, das quais oito ficam disponíveis; as 23 restantes continuam sem
indexação.

## Evidências do gate

Data: 2026-10-01.

| Verificação                         | Resultado                                                                         |
| ----------------------------------- | --------------------------------------------------------------------------------- |
| Golden/adversarial tests CALC-01    | 116/116 PASS no gate focado ALG/RPN/estado/integração                             |
| Suíte NXT                           | 389/389 PASS em 26 arquivos                                                       |
| Suíte global                        | 465/465 PASS em 38 arquivos                                                       |
| Integração global                   | 76/76 PASS em 12 arquivos                                                         |
| Oito ferramentas públicas/Workspace | PASS dentro da suíte NXT                                                          |
| Gate anti-regressão NXT             | 3/3 PASS                                                                          |
| Lint/typecheck                      | PASS, zero warnings/erros                                                         |
| Prettier do escopo                  | PASS                                                                              |
| Security scan                       | PASS; nenhum segredo em 843 arquivos rastreados                                   |
| Audit de dependências               | PASS no limiar crítico; 0 critical, 9 high e 7 moderate preexistentes/transitivos |
| Builds NXT ON/OFF                   | PASS, Next.js 16.3.8, 143/143 páginas em ambos                                    |
| Gate do artefato NXT                | PASS, três rotas compiladas                                                       |
| Browser desktop/mobile/teclado      | PASS; 1280 px e 390 px, sem overflow/overlay/erro; axe: 0 violações               |
| Bundle lazy                         | PASS; ALG 12.647 B, RPN 14.798 B; núcleo ausente do chunk inicial de UI           |

O `format:check` global no checkout Windows continua com o baseline histórico de
723 arquivos por normalização CRLF/LF, inclusive arquivos intocados da `main`.
Todos os arquivos deste marco passam no check direcionado e o `git diff --check`
está verde; a divergência ambiental preexistente não foi alterada.

Smoke de navegador comprovado:

- `2 + 3 × 4 = 14` por `Enter` físico;
- `sin(30)` em DEG = `0,5`;
- `ANS × 2 = 1` após o caso anterior;
- `sin(π/2)` em RAD = `1`;
- `10000/3` em SCI com três casas = `3,333e+3`;
- `12345` em ENG com três casas = `12,345e+3`;
- divisão por zero mantém `1/0` no campo e mostra erro público;
- Backspace edita e Escape limpa somente com foco na calculadora;
- catálogo mobile contém 31 ferramentas, categoria Matemática e busca por “científica” retorna apenas CALC-01.
- RPN `2 ENTER 3 + = 5` por botões;
- RPN `10 ENTER 4 − = 6`, `6 ENTER 7 × = 42` e `100 ENTER 4 ÷ = 25`;
- RPN `5 ENTER 2 yˣ = 25` por teclado físico;
- RPN `30 sin = 0,5` em DEG;
- entrada `2` seguida de `π` preserva `Y = 2` e coloca π em X;
- memória e histórico sobrevivem a reload; “Limpar dados locais” mantém a chave removida;
- viewport de 390 px e desktop de 1280 px sem overflow global.
- ALG `root(3;27) = 3`, `nCr(10;3) = 120` por Enter físico e `mod(-10;3) = -1`;
- camada `2nd` expõe inversas, raízes/potências, log₂, arredondamentos,
  módulo, combinatória e constantes φ/τ;
- RPN `3 ENTER 27 y√x = 3`, preservando a ordem Y/X;
- nenhuma requisição de cálculo: somente o chunk lazy da engine foi carregado;
- armazenamento limitado à chave `nexact.tools.calc-01.preferences.v1`.

## Decisão do gate CALC-01C

`CALC_01_READY_FOR_INTEGRATION`

- P0: nenhum.
- P1: nenhum.
- P2/baselines externos: 16 advisories transitivos sem critical (9 high/7
  moderate), 26 warnings de propriedade de assets e normalização global de
  finais de linha; nenhum foi introduzido ou ampliado pela CALC-01B.
- Limitação ambiental aceita: Prettier global do checkout Windows descrito acima.
- CALC-01A/B/C: 100% dos escopos aprovados no código local.
- CALC-01 completo: 100% para integração controlada; publicação ainda depende de
  autorização e do fluxo canônico da `main`.

## Próximo gate

Integrar o commit aprovado sobre a `main` canônica, repetir a regressão afetada,
acompanhar o deployment originado da `main` e somente então executar smoke
público e release incremental autorizada. Matrizes, complexos, solver,
estatística e gráficos permanecem fora do escopo e exigem marcos próprios.

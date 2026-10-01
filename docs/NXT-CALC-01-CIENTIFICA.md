# NXT-CALC-01 — Calculadora Científica NEXACT

## Estado

- Marco: **CALC-01A — Foundation e Math Engine**.
- Branch de trabalho: `codex/nxt-calc-01a`, derivada da `main` canônica.
- Slug reservado: `/tools/calculadora-cientifica`.
- Categoria: **Matemática**.
- Catálogo: `coming-soon`, `noindex`, ausente do sitemap.
- Publicação, deploy e release: fora do escopo deste marco.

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
| Lazy boundary | `load.ts`               | `import("./engine")` somente na execução                                      |
| UI            | `Calc01Tool.tsx`        | Estado efêmero, teclado físico/virtual e apresentação acessível               |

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

## Capacidades CALC-01A

- Aritmética: `+`, `−`, `×`, `÷`, potência, sinais unários e parênteses.
- Funções: `sqrt`, `abs`, `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `log10` e `ln`.
- Pós-fixos: percentual e fatorial.
- Constantes/estado: `π`, `e` e `ANS`.
- Exponenciais: `10^x` e `e^x` usam a mesma operação de potência do núcleo.
- Ângulos: DEG, RAD e GRAD; funções inversas retornam no modo selecionado.
- Apresentação: Normal, SCI e ENG, com precisão de 0 a 12 casas.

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
- fatorial `0..170`.

Falhas preservam a expressão digitada e o último ANS válido. Entradas com JavaScript, HTML/script, acesso a propriedade/prototype ou tokens malformados são apenas dados inválidos.

## UI e teclado

A interface possui display de expressão e resultado, teclado numérico, operadores, parênteses, funções científicas, ANS, backspace, limpar entrada e reset. DEG/RAD/GRAD e Normal/SCI/ENG usam grupos com estado `aria-pressed`.

O teclado físico só é tratado dentro da calculadora focada:

- números, operadores, parênteses, ponto e vírgula;
- `Enter` ou `=` calcula;
- `Backspace` apaga quando o contêiner está focado e mantém edição nativa no campo;
- `Escape` limpa a entrada;
- `Delete` limpa somente quando o contêiner, e não um campo, está focado;
- modificadores `Ctrl`, `Meta` e `Alt` não são interceptados.

## Contrato futuro: RPN e CALC-02

O avaliador exporta operações binárias, fatorial, registro de funções e avaliação de AST. Um futuro RPN deve consumir essas mesmas operações, sem criar segundo motor.

O parser aceita opcionalmente uma allowlist de variáveis e o avaliador recebe um mapa de valores. O modo público ALG não habilita variável alguma; a CALC-02 poderá habilitar `x`, construir uma AST uma vez e avaliá-la para diferentes valores sem acoplamento a plotagem, SVG ou React.

Contrato reutilizável:

```ts
parseExpression(source, { allowedVariables: ["x"] });
evaluateAst(ast, { angleMode, ans, variables: { x } });
```

Gráficos, RPN, memórias avançadas, histórico persistente, matrizes, complexos, estatística, solver e cálculo simbólico continuam fora do escopo.

## Privacidade e descoberta

Expressão, resultado e ANS permanecem apenas no estado efêmero da página. Não são enviados ao backend/analytics, gravados em URL ou persistidos no Workspace. A categoria Matemática e a CALC-01 permanecem `noindex` e fora do sitemap enquanto não houver marco de publicação aprovado.

## Evidências do gate

Data: 2026-09-30.

| Verificação                         | Resultado                                                                         |
| ----------------------------------- | --------------------------------------------------------------------------------- |
| Golden/adversarial tests CALC-01    | 61/61 PASS; integração focada 78/78 PASS                                          |
| Suíte NXT                           | 334/334 PASS em 25 arquivos                                                       |
| Suíte global                        | 410/410 PASS em 37 arquivos                                                       |
| Integração global                   | 76/76 PASS em 12 arquivos                                                         |
| Sete ferramentas públicas/Workspace | PASS dentro da suíte NXT                                                          |
| Gate anti-regressão NXT             | 3/3 PASS                                                                          |
| Lint/typecheck                      | PASS, zero warnings/erros                                                         |
| Prettier do escopo                  | PASS                                                                              |
| Prisma/assets/security scan         | PASS; 0 erros de assets e nenhum segredo em 826 arquivos                          |
| Audit de dependências               | PASS no limiar crítico; 0 critical, 9 high e 7 moderate preexistentes/transitivos |
| Build `NXT_ENABLED=true`            | PASS, Next.js 16.3.8, 143/143 páginas                                             |
| Gate do artefato NXT                | PASS, três rotas compiladas                                                       |
| Browser desktop/mobile/teclado      | PASS; 1262 px e 390 px, sem overflow/overlay/erro de console                      |
| Bundle lazy                         | PASS; engine em chunk separado de 9.011 bytes, solicitado no primeiro cálculo     |

O `format:check` global no checkout Windows continua apontando 723 arquivos históricos por normalização CRLF/LF, inclusive arquivos intocados da `main`. Todos os arquivos deste marco passam no check direcionado e o `git diff --check` está verde; por isso a divergência ambiental preexistente não é atribuída à CALC-01A nem foi corrigida fora de escopo.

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

## Decisão do gate

`CALC_01A_APPROVED`

- P0: nenhum.
- P1: nenhum.
- Limitação ambiental aceita: Prettier global do checkout Windows descrito acima.
- CALC-01A: 100% do escopo aprovado.
- CALC-01 completo estimado: 60%; RPN, memórias e histórico pertencem ao CALC-01B.

## Critério para CALC-01B

CALC-01B — RPN, memória e histórico somente deve iniciar após parser, golden tests, limites adversariais, teclado, responsividade, lazy loading e regressão NXT ficarem verdes, sem P0/P1. O histórico futuro deve exigir decisão explícita sobre persistência; este marco não cria storage silencioso.

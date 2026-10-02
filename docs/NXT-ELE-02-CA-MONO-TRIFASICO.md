# NXT-ELE-02 — Potência e Corrente CA Monofásica/Trifásica

## Estado do marco

- Ferramenta implementada localmente e reservada em `/tools/potencia-corrente-monofasica-trifasica`.
- Catálogo: 33 ferramentas, 10 disponíveis.
- Estado promovido: `available`, `index, follow`, condicionado a `NXT_ENABLED=true`.
- Execução: client-side, sem login, sem backend e com engine carregada somente ao calcular.

## Modelos e convenções

A engine trabalha em valores eficazes (RMS), normalizados internamente para V,
A, W, VA e var. Não há arredondamento intermediário. A precisão selecionada
afeta somente a apresentação.

### Monofásico

- `S = V × I`
- `P = S × FP`
- `Q = sinal × √(S² − P²)`
- `FP = cos φ`

### Trifásico equilibrado

- `S = √3 × Vₗ × Iₗ`
- `P = S × FP`
- `Q = sinal × √(S² − P²)`
- `FP = cos φ`

`Vₗ` é sempre tensão de linha (fase-fase) e `Iₗ` é corrente de linha. O
equilíbrio trifásico é uma escolha explícita da interface e não é inferido.

### Sinal e triângulo de potência

- `P ≥ 0` aponta no eixo horizontal.
- carga indutiva: `Q > 0`, `φ > 0`, corrente atrasada;
- carga capacitiva: `Q < 0`, `φ < 0`, corrente adiantada;
- `S ≥ 0` é a hipotenusa e `S² = P² + Q²`.

O SVG usa os mesmos sinais dos resultados numéricos e inclui alternativa
textual acessível. Natureza indutiva/capacitiva nunca é inferida do valor
absoluto do fator de potência.

## Conjuntos inequívocos de dados

1. `V + I + FP → P, S, Q, φ`;
2. `P + V + FP → I, S, Q, φ`;
3. `S + FP → P, Q, φ`;
4. `P + S → FP, Q, φ`.

A escolha explícita evita adivinhar incógnitas. A engine recusa conjunto
incompleto, `P > S`, magnitude não positiva, FP fora de `0 < FP ≤ 1`, unidade
incompatível e qualquer resultado não finito.

## Unidades

A matriz da ELE-01 é reutilizada como fonte única de fatores e dimensões:

- tensão: V e kV;
- corrente: A e kA;
- potência ativa: W, kW e MW;
- potência aparente: VA, kVA e MVA;
- potência reativa de saída: var, kvar e Mvar;
- ângulo derivado: grau.

W, VA e var permanecem grandezas distintas. A engine não permite combinação
dimensional inválida.

## Y/Δ e rendimento

Relações estrela/triângulo foram adiadas. A primeira versão usa diretamente
grandezas de linha e não tenta inferir ligação ou converter grandezas de fase.
Uma evolução deverá introduzir modo explícito, entradas linha/fase e golden
tests próprios.

Rendimento `η` também foi adiado. Incluí-lo nas fórmulas fundamentais sem
distinguir potência elétrica de entrada e potência útil de saída seria
ambíguo. Um futuro modo de equipamento poderá exigir `0 < η ≤ 1` e rotular os
dois lados da conversão.

## Arquitetura

Fluxo da engine:

`modelo → parsing → normalização SI → validação → solução → resultado canônico → apresentação`

- `types.ts`: contrato de entrada e resultado reutilizável por ELE-03/ELE-04;
- `model.ts`: quatro conjuntos de dados e estado inicial;
- `engine.ts`: solver puro, determinístico e independente de React;
- `load.ts`: fronteira de import dinâmico;
- `PowerTriangle.tsx`: SVG leve, sem biblioteca gráfica;
- `share.ts`: contrato NXT de URL escalar e explícita;
- `Ele02Tool.tsx`: interface e orquestração.

O solver não contém comprimento, resistividade, seção, ampacidade, temperatura,
agrupamento, queda de tensão ou proteção.

## Privacidade e persistência

- Nenhum input ou resultado é enviado a backend ou analytics.
- Não há persistência própria em `localStorage`/`sessionStorage`.
- Recentes usam apenas o slug pelo contrato local existente do NXT.
- Compartilhamento ocorre somente por ação explícita e serializa apenas estado
  escalar validado, nunca resultado ou dado técnico oculto.

## Segurança conceitual

A ferramenta calcula relações elétricas fundamentais em modelos CA definidos.
Não dimensiona condutores, proteção ou instalação e não substitui
projeto/verificação normativa. Não recomenda cabo, disjuntor, fusível, proteção
ou capacidade de circuito.

## Referências

- [BIPM — SI Brochure](https://www.bipm.org/en/publications/si-brochure): unidades SI e prefixos.
- [Schneider Electric — Definition of reactive power](https://www.electrical-installation.org/enwiki/Definition_of_reactive_power): relações de P, Q e S para sistemas monofásicos e trifásicos equilibrados.
- [IEC Electropedia 131-11-44](https://www.electropedia.org/iev/iev.nsf/display?openform&ievref=131-11-44): definição de potência reativa.

## Golden cases independentes

| Caso                  | Entradas                        | Resultados esperados                                                            |
| --------------------- | ------------------------------- | ------------------------------------------------------------------------------- |
| Monofásico            | 220 V, 10 A, FP 0,8             | S = 2.200 VA; P = 1.760 W; Q = 1.320 var; φ ≈ 36,86989765°                      |
| Monofásico inverso    | 1.760 W, 220 V, FP 0,8          | I = 10 A                                                                        |
| Trifásico equilibrado | 380 V linha, 10 A linha, FP 0,8 | S ≈ 6.581,793069 VA; P ≈ 5.265,434455 W; Q ≈ 3.949,075841 var; φ ≈ 36,86989765° |
| Trifásico inverso     | P acima, 380 V linha, FP 0,8    | I linha = 10 A                                                                  |
| FP unitário           | S = 1.000 VA, FP 1              | P = 1.000 W; Q = 0; φ = 0°                                                      |
| Capacitivo            | S = 2,2 kVA, FP 0,8             | Q = −1,32 kvar; φ ≈ −36,86989765°                                               |

## Gate do marco

O gate exige engine e golden cases verdes, regressão ELE-01/NXT/global,
Quality Gate, segurança, lint, typecheck, Prettier, build NXT ON, inspeção de
bundle e smoke responsivo/teclado. O resultado dessas verificações deve ser
registrado no commit local do marco. A publicação controlada ocorre pelo fluxo
canônico da `main`, com smoke público antes da tag/release.

## Evidências de validação

| Gate                   | Resultado                                                                                    |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| ELE-02                 | 22/22 testes PASS                                                                            |
| ELE-01 + ELE-02 focado | 51/51 testes PASS                                                                            |
| NXT                    | 478/478 testes PASS                                                                          |
| Global                 | 601/601 testes PASS                                                                          |
| Integração             | 123/123 testes PASS                                                                          |
| Quality Gate           | 3/3 testes PASS                                                                              |
| Typecheck / ESLint     | PASS                                                                                         |
| Prettier do escopo     | PASS                                                                                         |
| Security scan          | PASS; nenhum segredo em 907 arquivos rastreados                                              |
| Audit crítico          | PASS; zero vulnerabilidades críticas; 34 altas e 14 moderadas transitivas preexistentes      |
| Build NXT ON           | PASS; Next.js 16.3.8; 145 páginas estáticas                                                  |
| Artifact gate          | PASS; três rotas compiladas com `NXT_ENABLED=true`                                           |
| Bundle                 | engine lazy em chunk isolado de 6.949 bytes; marcador da engine ausente do chunk de catálogo |
| Browser desktop        | 1.262 px; mono/trifásico, teclado, foco e console PASS; sem overflow horizontal              |
| Browser mobile         | 390 px; conteúdo, controles, resultados e SVG PASS; sem overflow horizontal                  |

O `prettier --check .` continua apontando a baseline ampla de arquivos legados
fora deste marco. Todos os arquivos criados ou alterados pela ELE-02 passam no
check de escopo. Nenhuma dependência foi adicionada ou atualizada.

# NXT-ELE-03 — Calculadora de Queda de Tensão

## Estado do marco

ELE-03 implementada e promovida para `available`/`indexable` no ciclo
NXT-ELE-03-PUB. A publicação continua condicionada aos gates automatizados, ao
deployment canônico originado de `main` e ao smoke público antes da release.

- rota reservada: `/tools/queda-de-tensao`;
- categoria: Elétrica;
- acesso planejado: gratuito e sem login;
- execução: exclusivamente client-side;
- catálogo preparado para publicação: 34 ferramentas, 11 disponíveis;
- seleção normativa de seção: deliberadamente fora do escopo.

## Modelos e convenções

O usuário informa o comprimento físico do trecho em um sentido. Não deve dobrar
o comprimento manualmente. A engine usa grandezas canônicas em V, A, W, m,
mm², Ω e °C e aplica o fator geométrico de cada sistema:

| Sistema                  | Grandezas e fórmula resistiva                                                |
| ------------------------ | ---------------------------------------------------------------------------- |
| Corrente contínua        | `ΔV = 2 × I × (ρT × L / S)`                                                  |
| CA monofásica            | `ΔV = 2 × I × (ρT × L / S) × FP`                                             |
| CA trifásica equilibrada | `ΔV = √3 × IL × (ρT × L / S) × FP`, com tensão fase-fase e corrente de linha |

Para todos os modelos:

- resistência de um condutor no trecho: `R = ρT × L / S`;
- queda percentual: `ΔV% = 100 × ΔV / Vnominal`;
- tensão estimada na carga: `Vcarga = Vnominal − ΔV`;
- não há arredondamento intermediário;
- resultados são arredondados somente na apresentação;
- queda igual ou superior à tensão nominal é recusada como conjunto de entrada
  inconsistente para o modelo.

## Materiais e temperatura

As propriedades são condições de referência do modelo, não tabelas normativas de
cabos acabados.

| Material                  | ρ20 (Ω·mm²/m) | α20 (°C⁻¹) | Condição           |
| ------------------------- | ------------- | ---------- | ------------------ |
| Cobre recozido, 100% IACS | 0,017241      | 0,00393    | referência a 20 °C |
| Alumínio 1350, 61% IACS   | 0,028264      | 0,0039     | referência a 20 °C |

A correção implementada é linear:

`ρT = ρ20 × [1 + α20 × (T − 20 °C)]`

A faixa aceita é 10–100 °C, interseção conservadora da faixa linear documentada
pelas referências adotadas. A temperatura é a temperatura estimada do condutor,
não a temperatura ambiente. A ferramenta não calcula aquecimento.

Referências:

- [NIST Handbook 100 — Copper Wire Tables](https://nvlpubs.nist.gov/nistpubs/Legacy/hb/nbshandbook100.pdf);
- [NIST Circular 76 — Aluminum and Its Light Alloys](https://nvlpubs.nist.gov/nistpubs/Legacy/circ/nbscircular76.pdf);
- [Copper Development Association — propriedades do cobre](https://www.copper.org/publications/pub_list/pdf/a1360.pdf);
- [Aluminum Association — conductivity and equivalent resistivity](https://www.aluminum.org/sites/default/files/2022-12/Table_16.3.pdf);
- [IEC 60228 — Conductors of insulated cables](https://webstore.iec.ch/en/publication/1065), consultada como referência de escopo e correção de resistência, sem reprodução de tabelas proprietárias.

## Reatância

A v1 é explicitamente resistiva. A componente `X` foi adiada porque depende da
geometria dos condutores, formação, frequência, método de instalação e dados do
cabo. Não foi adotado um valor genérico. Um modo futuro `R/X` deverá receber
esses parâmetros de maneira inequívoca e ter golden tests próprios.

## Integração com ELE-02

O contrato puro
`src/modules/tools/integrations/electrical/current.ts` centraliza a corrente
derivada de potência ativa:

- CC: `I = P / V`;
- CA monofásica: `I = P / (V × FP)`;
- CA trifásica equilibrada: `IL = P / (√3 × VL × FP)`.

ELE-02 passou a consumir esse contrato no modo inverso e ELE-03 o reutiliza
quando o usuário escolhe “Calcular pela potência ativa”. A UI identifica
explicitamente “Corrente calculada”, evitando duplicação do solver.

## Fundação para ELE-04

`calculateResistiveVoltageDrop` recebe dados canônicos do circuito e uma seção
candidata e retorna resistividade corrigida, resistência do condutor, queda em
volts, percentual e tensão final. A função é pura, determinística e independente
de React. ELE-04 poderá iterar seções candidatas sobre esse contrato, sem
reimplementar a física. Nenhuma seleção automática foi adicionada neste marco.

## Arquitetura e privacidade

- pipeline: parse → normalização SI → validação → corrente → material →
  resistência → queda → apresentação;
- engine carregada somente por `import("./engine")` em `load.ts`;
- componente e catálogo não importam a engine estaticamente;
- sem fetch, API, analytics, logs ou persistência de entradas/resultados;
- share contém somente escalares e ocorre após ação explícita;
- SVG do circuito possui nome acessível e alternativa textual completa;
- lista de seções usuais é apenas conveniência de entrada manual.

## Segurança conceitual

Mensagem exibida na ferramenta:

> Esta ferramenta calcula queda de tensão pelo modelo indicado. Não verifica
> capacidade de condução de corrente, curto-circuito, proteção, método de
> instalação ou conformidade normativa do condutor.

A ELE-03 não apresenta PASS/FAIL normativo, não recomenda seção e não substitui
projeto, verificação normativa ou responsabilidade profissional.

## Verificação

Os golden cases são independentes da engine e cobrem:

- CC, monofásico e trifásico equilibrado;
- comprimento físico em um sentido;
- cobre versus alumínio;
- temperatura de referência e 80 °C;
- corrente informada e calculada pelo contrato ELE-02;
- unidades V/kV, A/kA, W/kW e m/km;
- tensão, corrente, comprimento, seção, FP e temperatura inválidos;
- contrato reutilizável da ELE-04;
- ausência de `NaN`/`Infinity`;
- catálogo 34/11, `available`, `index, follow` e presença no sitemap;
- lazy loading, privacidade, share e conteúdo acessível.

Gate local concluído:

- ELE-03 + regressão ELE-02: 49/49;
- ELE-03: 26 testes novos (engine, integração, catálogo, privacidade e share);
- NXT: 505/505;
- suíte global: 628/628;
- integração: 123/123;
- Quality Gate: 3/3;
- lint, typecheck, Prettier do escopo, security scan, build NXT ON e artifact
  gate: PASS;
- `npm audit`: 0 vulnerabilidades críticas; baseline residual não alterado de
  48 vulnerabilidades (34 altas e 14 moderadas);
- build Next.js 16.3.8: 145 páginas estáticas;
- marcador da engine `ele-03.1.0.0`: chunk lazy isolado de 7.808 bytes e
  ausente dos chunks do catálogo;
- navegador desktop 1280 px e mobile 390 px: sem overflow global, overlay ou
  erro de console; foco por teclado preservado;
- navegador: CC 24 V/10 A/10 m/2,5 mm² → 1,379 V; monofásico 230 V/3,3 kW/FP
  0,9 → 15,942 A e 5,937 V; trifásico 400 V/32 A/50 m/10 mm²/FP 0,85 →
  4,061 V;
- `localStorage` permaneceu vazio e nenhum recurso de API, analytics ou
  telemetria foi carregado pelo fluxo da ferramenta.

## Pendências deliberadas

- expansão futura do modelo elétrico além do escopo resistivo;
- reatância com dados explícitos de cabo/instalação;
- seleção normativa de seção, capacidade de corrente e proteção (ELE-04);
- avaliação normativa de ampacidade, proteção e conformidade da instalação.

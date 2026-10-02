# NXT-ELE-04 — Seleção Assistida de Seção de Condutores

## Estado para publicação

- Implementação funcional aprovada no commit `fe1f55ec3ef42cd2b08c5218111faffcbd26bd63`.
- Promoção canônica preparada como `available`, `index, follow` e rota de sitemap, sempre protegida por `NXT_ENABLED`.
- Catálogo de publicação: 35 ferramentas, 12 disponíveis.
- Release prevista após regressão integrada e smoke público: NEXACT Tools v1.7.0.

## Objetivo e limite do produto

A ELE-04 seleciona a menor seção cadastrada que satisfaz simultaneamente os critérios que a versão realmente executa:

1. limite de queda de tensão escolhido pelo usuário;
2. seção mínima opcional informada pelo usuário.

A saída é deliberadamente chamada de **seleção assistida**, não de cabo aprovado nem de dimensionamento conforme norma.

> A seção indicada é uma seleção assistida segundo os critérios efetivamente verificados pela ferramenta. Não representa, por si só, dimensionamento completo ou conformidade normativa da instalação.

## Arquitetura

Fluxo da engine:

`circuito bruto → parsing pt-BR → unidades canônicas → corrente → seções cadastradas → ELE-03 → critérios suportados → ranking → apresentação`

### Reuso obrigatório

- Corrente derivada de potência: `calculateCurrentFromActivePower`, contrato compartilhado que materializa as convenções da ELE-02.
- Resistência, resistividade corrigida por temperatura e queda: `calculateResistiveVoltageDrop`, solver físico da ELE-03.
- Materiais: `ELE03_MATERIALS` e `getEle03Material`; não existe uma segunda tabela de cobre/alumínio.
- Temperatura: exatamente o intervalo e o modelo resistivo da ELE-03.
- Seções: catálogo centralizado em `integrations/electrical/conductor-sections.ts` e também consumido pela ELE-03.

A engine ELE-04 não contém fórmula própria de resistividade ou queda de tensão. Ela somente prepara cada seção candidata e chama o solver ELE-03.

### Propriedades

- pura e determinística;
- independente de React;
- carregada por `import()` somente quando o usuário executa a ferramenta;
- sem arredondamento intermediário;
- sem rede, backend, analytics ou persistência técnica;
- preparada para critérios adicionais sem reinterpretar `NOT_CHECKED`.

## Sistemas e convenções

- CC: corrente informada ou derivada de potência, com FP interno igual a 1;
- CA monofásica: corrente informada ou derivada de potência ativa e FP;
- CA trifásica equilibrada: tensão fase-fase, corrente de linha e FP.

O comprimento é o trecho físico em um sentido. Os fatores 2 ou √3 são aplicados somente pelo solver ELE-03.

## Critérios e estados

Cada critério possui um dos estados `PASS`, `FAIL`, `NOT_CHECKED` ou `NOT_APPLICABLE`.

| Critério                                  | Implementado | Estados nesta versão               |
| ----------------------------------------- | ------------ | ---------------------------------- |
| Queda de tensão                           | Sim          | `PASS` / `FAIL`                    |
| Seção mínima informada                    | Sim          | `PASS` / `FAIL` / `NOT_APPLICABLE` |
| Capacidade de condução de corrente        | Não          | `NOT_CHECKED`                      |
| Método de instalação e agrupamento        | Não          | `NOT_CHECKED`                      |
| Suportabilidade térmica ao curto-circuito | Não          | `NOT_CHECKED`                      |
| Coordenação com proteção                  | Não          | `NOT_CHECKED`                      |

Invariantes da engine:

- `NOT_CHECKED` nunca é convertido em `PASS`;
- `allCriteriaVerified` é sempre `false` nesta versão;
- `fullConformity` é sempre `false` nesta versão;
- a seção maior não recebe classificação genérica de “melhor”;
- a análise de seção manual não modifica o catálogo nem substitui a seleção comercial.

## Decisão sobre ampacidade e critérios normativos

Ampacidade não foi implementada. Uma verificação tecnicamente defensável exigiria, no mínimo, dados consistentes sobre método de instalação, material, isolação, número de condutores carregados, temperatura ambiente, agrupamento e demais fatores aplicáveis. Também exigiria uma matriz normativa identificada por edição e com base jurídica adequada para uso dos dados.

Como essa matriz completa e licenciada não integra o marco, a interface apresenta **Capacidade de condução de corrente: não verificada nesta versão**. A temperatura do condutor usada no modelo resistivo não é tratada como fator de correção de ampacidade.

Curto-circuito e proteção permanecem igualmente fora do escopo. Nenhum limite normativo genérico de queda é codificado; o limite é sempre entrada explícita do usuário.

## Catálogo de seções

Série cadastrada, em mm²:

`0,5; 0,75; 1; 1,5; 2,5; 4; 6; 10; 16; 25; 35; 50; 70; 95; 120; 150; 185; 240; 300`

Proveniência:

- IEC 60228:2023, edição 4.0: define seções nominais métricas para condutores de cabos isolados na faixa de 0,5 a 3.500 mm²;
- dados públicos de produto Nexans: confirmam a sequência comercial utilizada até 300 mm² para famílias de cabos;
- a lista NXT é um subconjunto técnico curado, não uma declaração de disponibilidade para toda construção, material ou fabricante;
- nenhuma tabela de ampacidade da IEC, fabricante ou norma nacional é reproduzida.

## Materiais e física

- cobre recozido 100% IACS: propriedades existentes da ELE-03, originadas do NIST Handbook 100;
- alumínio 1350 61% IACS: propriedades existentes da ELE-03, apoiadas pela Aluminum Association;
- correção linear de resistividade entre 10 °C e 100 °C conforme o contrato ELE-03;
- modelo exclusivamente resistivo; reatância permanece fora desta versão.

## UX e acessibilidade

- entradas agrupadas por sistema, origem da corrente, circuito e critérios;
- limite de queda explicitamente apresentado como escolha do usuário;
- seção mínima e seção manual opcionais;
- resultado principal com seção, material, corrente, comprimento, resistência, ΔV, ΔV%, tensão final e margem;
- matriz de verificação obrigatória e lista das verificações ausentes;
- comparação da candidata com seções vizinhas;
- diagrama fonte → condutor → carga;
- tabelas responsivas com rolagem interna;
- labels associados, foco visível, submissão por teclado e região de resultado `aria-live`;
- smoke em 1280 px e 390 px sem overflow global nem overlay de erro.

## Privacidade e compartilhamento

O processamento é local. Não há `fetch`, `XMLHttpRequest`, `sendBeacon`, `FormData`, storage técnico ou logs das entradas/resultados. Compartilhar é uma ação explícita e serializa somente estado escalar validado pelo contrato NXT.

## Referências consultadas

1. [IEC 60228:2023 — Conductors of insulated cables](https://webstore.iec.ch/en/publication/71891), edição 4.0, publicada em 11/12/2023.
2. [Nexans — cabos padrão para uso geral](https://www.nexans.com.br/pt/products/Construction/Insulated-copper-cables-for-low-voltage/Standard.cables.for.general.use/Nexans-HEP37553.html), catálogo de seções de produto.
3. [NIST Handbook 100 — Copper Wire Tables](https://nvlpubs.nist.gov/nistpubs/Legacy/hb/nbshandbook100.pdf), propriedades elétricas e coeficiente térmico do cobre recozido.
4. [Aluminum Association — Property Limits / Equivalent Resistivity Values](https://www.aluminum.org/sites/default/files/2022-12/Table_16.3.pdf), condutividade do alumínio 1350.

As fontes distinguem três camadas: física de materiais (NIST/Aluminum Association), dados comerciais de fabricante (Nexans) e padronização nominal (IEC). Nenhuma delas é reinterpretada como verificação normativa integral da instalação.

## Golden cases

- seleção exata de 2,5 mm² no caso-base e falha imediata de 1,5 mm²;
- igualdade numérica com o solver ELE-03 para a candidata;
- cobre × alumínio;
- 20 °C × 80 °C;
- CC, CA monofásica e CA trifásica equilibrada;
- corrente derivada por potência via contrato ELE-02;
- limites de queda diferentes;
- nenhuma seção cadastrada atende;
- seção mínima maior que a seção calculada somente por queda;
- análise manual não comercial;
- invariantes `NOT_CHECKED`, `allCriteriaVerified=false` e `fullConformity=false`;
- entradas inválidas e ausência de `NaN`/`Infinity`.

## Gates executados

- ELE-04: 23/23 PASS;
- família ELE-01/02/03/04: 102/102 PASS;
- suíte NXT: 529/529 PASS;
- suíte global: 652/652 PASS;
- integração global: 123/123 PASS;
- Quality Gate NXT: 3/3 PASS;
- lint: PASS;
- typecheck: PASS;
- Prettier do escopo alterado: PASS;
- security scan: PASS, nenhum segredo em 920 arquivos rastreados;
- `npm audit --audit-level=critical`: PASS, zero critical; baseline residual de 34 high e 14 moderate, sem dependências alteradas pelo ELE-04;
- build de produção com `NXT_ENABLED=true`: PASS, 145 páginas geradas;
- artifact gate NXT: PASS, três rotas compiladas;
- engine ELE-04: chunk lazy isolado de 11.091 bytes; dependência compartilhada ELE-03 em chunk de 7.943 bytes;
- browser desktop 1280 px: PASS;
- browser mobile 390 px: PASS;
- submissão por teclado com foco preservado: PASS;
- ausência de overflow global e overlay do Next.js: PASS.

O `format:check` global continua falhando no baseline por 838 arquivos antigos fora do escopo que não seguem a configuração atual. Todos os arquivos criados ou alterados neste marco passam no Prettier; a restrição de não reformatar trabalho não relacionado foi preservada.

## Fundação futura

Os tipos de critério e a matriz permitem adicionar, em marcos próprios e com referências completas:

- ampacidade por método de instalação e isolação;
- número de condutores carregados;
- fatores de agrupamento e temperatura ambiente;
- suportabilidade térmica ao curto-circuito;
- coordenação com proteção;
- ocupação e dimensionamento de eletrodutos.

Essas extensões devem alterar `NOT_CHECKED` somente quando o critério correspondente possuir entradas, proveniência, solver e testes próprios.

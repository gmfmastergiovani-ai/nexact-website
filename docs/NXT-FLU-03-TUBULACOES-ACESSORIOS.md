# NXT-FLU-03 — Tubulações, diâmetros e acessórios

## Status e escopo

FLU-03 implementa o fluxo client-side:

`material → sistema dimensional → nominal → Schedule/DR → ID hidráulico → fluido/escoamento → acessórios → perdas`

Rota canônica: `/tools/tubulacoes-diametros-acessorios`.

No catálogo NXT a ferramenta está promovida para `available`, `index, follow`,
gratuita e sem login. O estado esperado é 38 ferramentas, 15 disponíveis. A
publicação continua condicionada aos gates integrados e ao smoke de produção.

## Decisão arquitetural

FLU-03 não possui um segundo solver hidráulico. A engine pura e lazy:

1. resolve a geometria catalogada ou manual;
2. calcula `ID = OD − 2t` quando aplicável;
3. resolve cada acessório e `ΣK = Σ(quantidade × K) + ΣK manual`;
4. monta o estado de entrada da engine FLU-02;
5. delega Reynolds, regime, fator Darcy, `hf`, `hm`, total e `Δp` à FLU-02.

As unidades de comprimento, vazão, velocidade, densidade e pressão continuam
nos contratos FLU-01. As propriedades de fluidos e materiais são os catálogos
compartilhados já usados por FLU-01/02.

O componente React importa apenas `load.ts`; `load.ts` usa
`import("./engine")`. Catálogos e engine não entram no registro nem no bundle
global do catálogo.

## Convenção dimensional

- `DN`: designação nominal métrica; não é ID.
- `NPS`: designação nominal em polegadas; não é ID.
- `OD`: diâmetro externo.
- `t`: espessura de parede.
- `ID`: diâmetro interno usado pelo solver.
- `Schedule`: série de espessura associada ao NPS/OD aplicável.
- `DR/SDR`: relação dimensional de uma família controlada por OD; não é uma
  unidade de diâmetro.
- classe/PN: quando presente na fonte, continua sendo dado de catálogo, não uma
  certificação de adequação operacional.

Para linhas Schedule, o catálogo preserva OD e parede em polegadas da tabela
primária, converte ambos por `25,4 mm/in` e calcula o ID sem arredondamento
intermediário. Por isso uma coluna métrica arredondada do fabricante pode
diferir algumas centésimas do ID calculado a partir das dimensões em polegadas.

Para HDPE, usa-se o ID médio explicitamente publicado pelo fabricante para
estimativa de vazão. A própria fonte alerta que o ID real varia com tolerâncias
e que dimensões de encaixe exigem a especificação de fabricação.

## Catálogo dimensional v2026.10.0

Cada uma das 39 entradas registra família, sistema dimensional, padrão,
nominal, OD, parede, ID, série, unidade `mm`, fonte, edição e nota sobre o ID.

| Família implementada       | Sistema/padrão                                | Série            | Nominais no recorte                           | Entradas | Proveniência                                                  |
| -------------------------- | --------------------------------------------- | ---------------- | --------------------------------------------- | -------: | ------------------------------------------------------------- |
| PVC 1120                   | NPS/Schedule; ASTM D1785                      | Schedule 40      | 1/2″ a 4″, nove tamanhos                      |        9 | Charlotte Pipe, _Plastics Technical Manual_, consulta 2026-10 |
| Aço carbono ou galvanizado | NPS/DN/Schedule; ASTM A53/A53M e ASME B36.10M | Schedule 40 e 80 | NPS 1/2″/DN 15 a NPS 4″/DN 100, nove tamanhos |       18 | Wheatland Tube, WST-042125                                    |
| HDPE PE4710                | IPS controlado por OD                         | DR 11 e DR 13,5  | 1 1/4″ a 6″, seis tamanhos                    |       12 | Performance Pipe PP 152-4710, fevereiro de 2015               |

Aço galvanizado reutiliza a geometria ASTM A53 da mesma família do aço carbono,
mas recebe a rugosidade de referência própria do catálogo FLU-02. A presença do
acabamento no catálogo dimensional não certifica condição interna, corrosão ou
vida em serviço.

### Famílias avaliadas e adiadas

| Família        | Decisão v1 | Motivo                                                                                              |
| -------------- | ---------- | --------------------------------------------------------------------------------------------------- |
| PPR            | adiada     | séries, SDR e dimensões dependem do sistema/fabricante regional; nenhuma equivalência foi inventada |
| aço inoxidável | adiada     | selecionar primeiro uma família normativa e condição de tubo específicas                            |
| cobre          | adiada     | selecionar primeiro tipo/série e padrão de tubo específicos                                         |
| ferro dúctil   | adiada     | selecionar primeiro classe, revestimento e tabela oficial aplicáveis                                |

O modo manual continua disponível para essas famílias, por `OD + t` ou por ID
direto, com rugosidade explícita. A geometria exige valores finitos positivos e
`OD > 2t`.

## Perdas localizadas

O catálogo `EPANET-2.2-table-3.3` contém apenas as treze condições publicadas na
tabela 3.3 do manual US EPA EPANET 2.2:

| Acessório/condição                    |               K |
| ------------------------------------- | --------------: |
| válvula globo totalmente aberta       |            10,0 |
| válvula angular totalmente aberta     |             5,0 |
| retenção portinhola totalmente aberta |             2,5 |
| válvula gaveta totalmente aberta      |             0,2 |
| cotovelo de raio curto/médio/longo    | 0,9 / 0,8 / 0,6 |
| cotovelo 45°                          |             0,4 |
| curva de retorno fechada              |             2,2 |
| tê padrão pela passagem/derivação     |       0,6 / 1,8 |
| entrada de borda viva                 |             0,5 |
| saída                                 |             1,0 |

Cada linha guarda tipo/condição, quantidade, K unitário e K total; pode ser
editada ou removida. Um item manual exige descrição e K explícito. Há ainda
`ΣK manual adicional` para um total previamente documentado, com aviso para não
duplicar acessórios da lista.

Válvula esfera, reduções e expansões não receberam coeficiente genérico: a
geometria/condição necessária não está definida na fonte selecionada e deve ser
informada manualmente. Comprimento equivalente foi avaliado e adiado; não se
mistura esse método com K para o mesmo acessório.

## Resultado e comparação

O resultado integra:

- família, padrão, nominal, OD, parede, ID e fonte;
- rugosidade absoluta e relativa;
- `Q`, velocidade média, Reynolds, regime e fator de atrito Darcy;
- `hf`, `ΣK`, `hm`, perda total e `Δp`;
- lista auditável de acessórios;
- até três alternativas da mesma família, com ID, velocidade, Reynolds,
  `hf`, `hm` e total.

Não existe pontuação nem classificação global de “melhor”. A comparação expõe
efeitos hidráulicos; seleção técnica depende de critérios fora desta versão.

## Contrato para FLU-04/05

`Flu03HydraulicSegmentContract` exporta um snapshot canônico, sem React:

- ID e comprimento em metros;
- rugosidade em metros;
- vazão em m³/s;
- densidade e viscosidade dinâmica canônicas;
- `ΣK`.

Ele prepara um trecho para futura curva de sistema (FLU-04) e múltiplos trechos
de rede (FLU-05), sem implementar bomba, nós, demandas, cotas ou solver de rede.

## Segurança conceitual

Mensagem visível na ferramenta:

> A presença de um material no catálogo dimensional não significa que ele seja
> adequado ao fluido, temperatura ou pressão informados. A ferramenta calcula
> dimensões hidráulicas e perdas com os dados selecionados. Não verifica
> compatibilidade química, pressão admissível, temperatura de serviço, golpe de
> aríete, cavitação ou conformidade completa da instalação.

PN/classe/DR/Schedule nunca são usados como certificação. FLU-03 não recomenda
material, produto ou tubulação.

## Privacidade e performance

- processamento integralmente client-side;
- nenhuma chamada de rede, analytics ou log com entradas/resultados;
- nenhum storage técnico adicional;
- catálogos TypeScript estáticos e versionados;
- nenhuma dependência pesada adicionada;
- engine FLU-03 lazy, compondo a engine FLU-02 existente.

## Referências primárias

1. [Charlotte Pipe — Plastics Technical Manual, PVC Schedule 40 ASTM D1785](https://www.charlottepipe.com/uploads/documents/technical/TM-PL.pdf)
2. [Wheatland Tube — Standard Pipe ASTM A53/A53M](https://www.wheatland.com/wp-content/uploads/2017/12/Standard-Pipe-Brochure-2.pdf)
3. [Performance Pipe — PE4710 IPS Size and Dimension Sheet PP 152-4710](https://www.cpchem.com/sites/default/files/2020-06/PP%20152%204710%20IPS%20Size%20and%20Dimension%20Sheet.pdf)
4. [Plastic Pipe Institute — definição de DR/SDR](https://conduitcalc.plasticpipe.org/municipal_pipe/advisory/hdpe/sdr.html)
5. [US EPA — EPANET 2.2 User Manual](https://19january2021snapshot.epa.gov/sites/static/files/2020-05/documents/epanet_userss_manual_2.2.0.pdf)

## Golden cases e gates

### Dimensões

- PVC Sch 40 NPS 2″: `OD 60,325 mm`, `t 3,9116 mm`,
  `ID 52,5018 mm`;
- aço A53 NPS 1″/DN 25: Schedule 40 e 80 distintos;
- HDPE IPS NPS 2″: ID médio documentado para DR 11 e DR 13,5;
- `11 cm − 2 × 5 mm = 100 mm`;
- ID direto, conversão de unidades, ID zero e `OD <= 2t`.

### Hidráulica

- o ID catalogado chega sem alteração ao contrato FLU-02;
- execução FLU-03 e execução direta FLU-02 produzem Reynolds e `hf` iguais;
- menor ID eleva velocidade, Reynolds e perda no golden configurado;
- rugosidade maior eleva Darcy e perda em regime turbulento.

### Acessórios

- um/múltiplos itens, quantidade, edição e remoção;
- K manual por item e `ΣK manual adicional`;
- `ΣK = Σ(q × K) + ΣK manual`;
- acessórios alteram `hm`/total, mas não `hf`.

## Verificação do marco

Status de implementação: `NXT_FLU_03_APPROVED_LOCAL`, com zero P0/P1. A
promoção para publicação é feita pelo marco NXT-FLU-03-I1/PUB.

### Regressão automatizada

- FLU-03: 19/19 testes;
- NXT: 600/600;
- global: 723/723;
- integração: 123/123;
- Quality Gate NXT: 3/3;
- lint e typecheck: PASS;
- Prettier no escopo alterado e `git diff --check`: PASS;
- security scan: PASS em 956 arquivos rastreados;
- `npm audit --audit-level=critical`: 0 critical; permanecem 16 high e 7
  moderate transitivas da baseline, sem mudança de dependências neste marco;
- build de produção com `NXT_ENABLED=true`: PASS, 145 páginas;
- gate do artefato: PASS, três rotas NXT compiladas com a flag ativa.

O `format:check` global continua alcançando arquivos preexistentes fora do
escopo; nenhum deles foi reformatado. O conjunto exato criado/alterado pelo
FLU-03 passa integralmente no Prettier.

### Bundle e privacidade

- marcador da engine `flu-03.1.0.0` localizado somente no chunk de produção
  `27ejjigj4k25h.js`, com 15.600 bytes;
- a página de catálogo não requisitou recursos `flu-03` no navegador;
- a engine é importada somente por `load.ts`, após ação explícita de cálculo;
- nenhum `fetch`, analytics, log ou storage técnico foi introduzido.

### QA em navegador

Validação automatizada em Chromium real:

- desktop `1280 × 900` e mobile `390 × 844`, sem overflow global;
- tabelas largas preservam scroll horizontal e são focáveis por teclado;
- Tab a partir de `Q` avançou para o seletor de unidade correspondente;
- catálogo retornou 38 ferramentas; busca por “tubulações” retornou um card
  `FLU-03 / Em breve`; o filtro `Disponível` não exibiu o card;
- catálogo/manual, acessórios editáveis, comparação e cálculo foram exercidos;
- `OD 110 mm` e `t 5 mm` produziram `ID 100,0000 mm` no modo manual;
- dois cotovelos de raio longo produziram `ΣK = 1,2`, com `hf`, `hm` e total
  separados;
- console e erros de página: limpos;
- axe WCAG A/AA: 0 violações. A checagem de contraste ficou inconclusiva para
  textos SVG e gradientes, sem apontar falha mensurável no FLU-03.

Durante o QA foram corrigidos IDs duplicados entre as duas instâncias do SVG e
o acesso por teclado às regiões roláveis. A regressão acima foi repetida após a
correção.

### Pendências aceitas

- P0: nenhuma;
- P1: nenhuma;
- P2/expansões: fontes primárias adicionais para PPR, inox, cobre e ferro
  dúctil; mais acessórios condicionados por geometria; comprimento equivalente;
  FLU-04 curva de sistema e FLU-05 redes.

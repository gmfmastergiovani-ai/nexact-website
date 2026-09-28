# NXT-03B.1 — TOP-01 COGO Direta e Inversa

**Status:** concluído; TOP-01 promovido para `available`/indexável após aprovação dos gates  
**Data:** 28 de setembro de 2026  
**Escopo:** terceira ferramenta produtiva NXT, local-first e sem login  
**Progresso estimado do programa NXT:** 55% — NXT-03B.1 concluído; NXT-03B.2/TOP-04 é o próximo marco recomendado.

## Resultado

TOP-01 implementa COGO direta e inversa em plano cartesiano local. A ferramenta executa integralmente no navegador, reutiliza o pipeline e as unidades do Tool Framework, carrega sua engine somente na primeira execução e não envia coordenadas, distâncias, azimutes ou resultados ao servidor.

CON-01 e CAL-01 foram preservadas como regressão obrigatória. Não foram implementados CRS, projeções, geodésia elipsoidal, backend, autenticação, persistência, analytics, deploy ou release.

## Convenções matemáticas

- `E/X` cresce para Leste e `N/Y` cresce para Norte;
- o azimute parte do Norte, cresce no sentido horário e é normalizado em `0° ≤ Az < 360°`;
- coordenadas e distância de uma operação usam a mesma unidade;
- cálculos não recebem arredondamento intermediário;
- a precisão configurável, de 0 a 8 casas, afeta somente a apresentação.

COGO direta:

```text
ΔE = d × sen(Az)
ΔN = d × cos(Az)
E2 = E1 + ΔE
N2 = N1 + ΔN
```

COGO inversa:

```text
ΔE = E2 - E1
ΔN = N2 - N1
d = hypot(ΔE, ΔN)
Az = atan2(ΔE, ΔN), normalizado em [0°, 360°)
```

Resíduos de ponto flutuante próximos de zero são limpos somente abaixo de uma tolerância relativa à distância. A engine não apresenta `NaN` ou `Infinity` em caminhos aprovados.

## Modos e saídas

| Modo    | Entradas                               | Saídas principais                                                |
| ------- | -------------------------------------- | ---------------------------------------------------------------- |
| Direta  | E1, N1, azimute e distância horizontal | E2, N2, ΔE, ΔN, distância, azimute decimal/DMS e rumo auxiliar   |
| Inversa | E1, N1, E2 e N2                        | ΔE, ΔN, distância, azimute decimal/DMS e rumo/quadrante auxiliar |

Na direta, distância zero é aceita: o ponto final permanece coincidente e a interface exibe um aviso. Na inversa, pontos coincidentes são um caso degenerado explícito, pois não determinam direção; a validação recusa a operação antes da engine.

O rumo/quadrante é uma saída auxiliar legível (`N`, `S`, `L`, `O` ou forma de quadrante) e não substitui o azimute canônico.

## Formatos, unidades e parsing

- azimute de entrada em graus decimais ou graus/minutos/segundos;
- DMS aceita símbolos (`123° 45′ 30,5″`) ou campos separados por espaço (`123 45 30,5`);
- minutos e segundos devem permanecer em `[0,60)`;
- azimutes decimais ou DMS fora de uma volta são normalizados;
- saídas incluem azimute decimal e DMS, com transporte correto de segundos/minutos no arredondamento;
- comprimentos aceitam `mm`, `cm`, `m` e `km`;
- o estado canônico usa metros e o parser numérico compartilhado aceita notação pt-BR sem aceitar entradas ambíguas;
- coordenadas negativas são válidas;
- magnitudes canônicas acima de `10¹²` são recusadas como limite de segurança numérica, não como limite topográfico ou normativo.

## Arquitetura e lazy loading

```text
ToolShell (Server Component)
└── Top01Tool (Client Component, chunk específico)
    ├── model/angles/units/share (contratos leves)
    ├── CogoDiagram (SVG acessível e não cartográfico)
    └── loadTop01Engine()
        └── import("./engine") somente ao calcular
            └── pipeline NXT-02 puro, determinístico e sem React
```

O catálogo e as páginas públicas não importam a engine. O build comprovou separação entre o chunk de interface (54.626 bytes) e o chunk lazy da engine (7.787 bytes). Nenhum parser ou engine TOP-01 entrou no bundle global.

## Interface, acessibilidade e responsividade

A interface oferece seleção de modo, unidade, formato angular e precisão; campos contextuais; cálculo; cópia; limpeza; reset; compartilhamento; resultado estruturado e diagrama SVG. Trocas de modo, unidade ou formato angular limpam valores técnicos que poderiam ser reinterpretados silenciosamente.

O diagrama indica Norte, P1, P2, ΔE e ΔN, declara que não é cartográfico e não participa do cálculo. Inputs e selects nativos têm labels; erros são associados aos campos; resultado e problemas usam regiões do Tool Framework. O fluxo completo funciona por teclado, inclusive execução com Enter.

Foram verificados desktop e viewport móvel 390×844: navegação, formulário e conteúdo refluem sem overflow horizontal. O baseline do framework também cobre foco, estados de erro e zoom/reflow de 200%.

## Compartilhamento e privacidade

Coordenadas são tratadas como dados técnicos potencialmente sensíveis. O link compartilhável contém somente uma allowlist de configuração:

- modo (`direta`/`inversa`);
- formato angular;
- unidade;
- precisão de apresentação.

O link nunca contém coordenadas, distância, azimute digitado ou resultados. Ao abrir uma URL compartilhada, os campos técnicos permanecem vazios. Não há persistência, backend, login obrigatório ou analytics; o contrato NXT continua proibindo valores técnicos e resultados brutos em telemetria.

## Limites do produto

TOP-01 trabalha em geometria plana. A ferramenta não interpreta E/N automaticamente como UTM e não executa seleção de CRS, transformação de datum, correção de projeção, fator de escala, convergência meridiana ou cálculo elipsoidal. O conteúdo da página torna essa fronteira explícita para evitar que COGO cartesiana seja confundida com geodésia.

## SEO e disponibilidade

- canonical: `/tools/cogo-direta-inversa`;
- metadata específica e `WebApplication` JSON-LD para a ferramenta gratuita;
- conteúdo indexável explica convenções, fórmulas, exemplo auditável, limites e privacidade;
- catálogo, categoria Topografia e Geodésia e TOP-01 entram no sitemap somente com `NXT_ENABLED=true`;
- a página continua protegida pela flag global do produto;
- TOP-04, CAD-01 e as demais candidatas permanecem não disponíveis e não indexáveis.

## Casos cobertos

- direta e inversa nos quatro pontos cardeais e quatro quadrantes;
- azimutes próximos de 0°/360° e normalização fora de uma volta;
- equivalência e ida-e-volta direta → inversa;
- parsing/formatting decimal e DMS;
- rumo/quadrante auxiliar;
- equivalência entre mm, cm, m e km;
- coordenadas negativas e grandes dentro do limite;
- distância direta zero com aviso e inversa coincidente com erro;
- parsing pt-BR, precisão e entradas inválidas;
- compartilhamento sem dados técnicos;
- conteúdo, schema, catálogo, metadata, canonical, sitemap e robots;
- isolamento lazy e regressão completa de CON-01, CAL-01 e framework NXT.

## Verificações finais

| Verificação                      | Resultado                                                               |
| -------------------------------- | ----------------------------------------------------------------------- |
| Testes TOP-01                    | PASS — 38/38                                                            |
| TOP-01 + regressão CON-01/CAL-01 | PASS — 113/113                                                          |
| Testes NXT                       | PASS — 139/139                                                          |
| Lint                             | PASS — zero erro/warning                                                |
| Typecheck                        | PASS                                                                    |
| Prettier do escopo               | PASS                                                                    |
| Build com `NXT_ENABLED=true`     | PASS — 144 páginas geradas; rotas `/tools` presentes                    |
| Suíte global                     | 553 passaram, 34 pulados e uma falha externa preexistente               |
| Bundle                           | PASS — UI em 54.626 bytes e engine lazy isolada em 7.787 bytes          |
| Desktop                          | PASS — direta, inversa, DMS, erro degenerado, ações e diagrama          |
| Mobile 390×844                   | PASS — formulário e conteúdo em uma coluna, sem overflow                |
| Teclado                          | PASS — Enter executa o exemplo auditável                                |
| Console/overlay                  | PASS — zero logs de erro/warning e nenhum overlay durante a verificação |

## Gate de disponibilidade

Decisão: **`available` e indexável**, condicionada à flag global `NXT_ENABLED` e sem deploy neste marco. Os gates foram cumpridos: dois modos, convenções inequívocas, unidades e DMS, degenerações explícitas, conteúdo metodológico, SEO/canonical/sitemap, privacidade de coordenadas, acessibilidade básica, browser desktop/mobile, lazy loading e regressões de CON-01/CAL-01.

A única falha global continua em `tests/integration/beyond-discovery-account.test.ts`, caso `legacyTestEntitlement` (`true` esperado, `false` recebido). É o mesmo desvio externo registrado nos marcos anteriores; nenhum arquivo de Beyond Discovery foi alterado pelo TOP-01.

## Arquivos do marco

- `src/modules/tools/tools/top-01/`: engine, loader, ângulos, modelo, unidades, share, UI, diagrama e tipos;
- `src/modules/tools/framework/units.ts`: inclusão compartilhada de quilômetro;
- `src/modules/tools/tools/cal-01/units.ts`: adoção do registro compartilhado sem alterar a engine CAL-01;
- `src/modules/tools/catalog/ToolShell.tsx`: montagem lazy da terceira ferramenta;
- `src/modules/tools/catalog/registry.ts`: promoção controlada de TOP-01;
- `src/app/tools/[toolSlug]/page.tsx`: JSON-LD específico;
- `tests/tools/top-01-engine.test.ts`: golden cases, formatos, limites e privacidade;
- `tests/tools/top-01-integration.test.ts`: UI, conteúdo, schema e lazy loading;
- `tests/tools/nxt-foundation.test.ts`: disponibilidade, metadata e sitemap atualizados;
- `docs/NXT-03B-TOP-01.md`: este registro.

## Riscos e próximos passos

1. Revisão humana de topografia continua recomendada antes de comunicação pública ampla.
2. IEEE 754 é adequado ao escopo, mas a ferramenta não modela incerteza, tolerância ou qualidade de levantamento.
3. Usuários podem confundir coordenadas planas com UTM/geodésia; a distinção deve permanecer visível.
4. DMS e rumo são formatos de apresentação; o azimute decimal normalizado continua sendo a direção canônica.
5. A falha externa de Beyond Discovery impede declarar toda a suíte global integralmente verde.

Próximo passo recomendado: **NXT-03B.2 — TOP-04 Normalizador CSV/TXT**, preservando TOP-01, CAL-01 e CON-01 como regressão obrigatória e mantendo qualquer parsing de arquivo fora do bundle global.

# NXT-03A.2 — CAL-01 Inclinação, Rampa e Desnível

**Status:** concluído; CAL-01 promovido para `available`/indexável após aprovação dos gates  
**Data:** 28 de setembro de 2026  
**Escopo:** segunda ferramenta produtiva NXT, local-first e sem login  
**Progresso estimado do programa NXT:** 45% — NXT-03A concluído; NXT-03B é o próximo marco recomendado.

## Resultado

CAL-01 relaciona projeção horizontal, desnível, comprimento inclinado, inclinação percentual, ângulo e razão horizontal em seis modos de entrada. A ferramenta executa integralmente no navegador, reutiliza o pipeline do NXT-02 e carrega sua engine somente no primeiro cálculo.

Não foram implementados verificadores normativos, backend, persistência, autenticação, analytics, deploy ou release. CON-01 foi preservado e executado na regressão.

## Modelo geométrico e convenções

O triângulo de cálculo usa:

- `H`: projeção horizontal, sempre maior que zero;
- `V`: desnível assinado; positivo representa subida, negativo representa descida e zero representa nível;
- `L`: comprimento inclinado, sempre maior que zero;
- `θ`: ângulo assinado em relação à horizontal, no intervalo aberto `(-90°, 90°)`;
- `i`: inclinação percentual assinada;
- `1:n`: razão horizontal com `n` positivo e sentido exibido separadamente.

Relações aplicadas:

```text
L = hypot(H, V)
i = 100 × V / H
θ = atan2(V, H)
n = H / |V|
```

Quando `V = 0`, a razão é apresentada como `1:∞ (nível)`, sem inserir `Infinity` no estado canônico. Verticais exatas são recusadas porque `i` e `1:n` ficam indefinidos. O modo por razão usa magnitude positiva para `n` e um seletor explícito de subida/descida; isso evita a notação ambígua `1:-n`.

## Modos suportados

| Modo           | Entradas                           | Processamento principal        | Sinal/sentido          |
| -------------- | ---------------------------------- | ------------------------------ | ---------------------- |
| H + V          | projeção horizontal e desnível     | `L = hypot(H,V)`               | sinal de V             |
| H + inclinação | projeção horizontal e percentual   | `V = H × i / 100`              | sinal de i             |
| H + ângulo     | projeção horizontal e ângulo       | `V = H × tan(θ)`               | sinal de θ             |
| H + razão      | projeção horizontal, `n` e sentido | `V = ±H/n`                     | seletor subida/descida |
| L + ângulo     | comprimento inclinado e ângulo     | `H = L cos(θ)`; `V = L sin(θ)` | sinal de θ             |
| L + V          | comprimento inclinado e desnível   | `H = √((L-                     | V                      | )(L+ | V   | ))` | sinal de V |

A forma fatorada no último modo reduz cancelamento numérico em relação a `√(L²-V²)` quando os valores são próximos.

## Unidades, precisão e limites

- comprimentos aceitam `mm`, `cm`, `m` e `km`;
- a unidade selecionada vale para todas as entradas e saídas de comprimento;
- o estado interno normaliza comprimentos em metros;
- a precisão de 0 a 8 casas altera somente a apresentação;
- números fora da resolução visual ou muito grandes usam o formatador de engenharia compartilhado com CON-01;
- parsing numérico pt-BR e recusa de entradas ambíguas vêm do framework;
- entradas e resultados geométricos são limitados a magnitude `10¹⁵` na unidade canônica ou grandeza adimensional correspondente;
- `H = 0`, `L = 0`, `n ≤ 0`, `|θ| ≥ 90°`, `|V| ≥ L` no modo L+V e combinações não finitas são recusados;
- `Math.hypot` e `atan2` são usados para estabilidade e quadrante/sinal explícitos;
- nenhum caminho aprovado apresenta `NaN` ou `Infinity` como resultado técnico.

O limite é de segurança numérica, não de plausibilidade de projeto. A calculadora não representa incerteza, tolerância de execução ou medição.

## Arquitetura

```text
ToolShell (Server Component)
└── Cal01Tool (Client Component, chunk específico)
    ├── model/units/share (contratos leves)
    ├── SlopeDiagram (SVG acessível, não proporcional)
    └── loadCal01Engine()
        └── import("./engine") somente ao calcular
            └── pipeline NXT-02 puro, sem React
```

O catálogo não importa a engine. A engine depende diretamente de parsing, pipeline, unidades, precisão e issues do framework. O formatador científico anteriormente local ao CON-01 foi promovido para `framework/precision.ts`, e CON-01 passou a reutilizá-lo sem alteração do seu resultado canônico.

## Interface, acessibilidade e privacidade

A interface oferece modo, unidade, dois campos contextuais, sentido quando aplicável, precisão, cálculo, cópia, limpeza, reset e compartilhamento. O resultado consolida H, V, L, percentual, ângulo, razão e um diagrama SVG textual/acessível. O desenho declara que não é proporcional e não é usado para cálculo.

Inputs e selects são nativos, possuem labels e erros associados; o formulário funciona por teclado; loading, erro e resultado usam as regiões do Tool Framework. Desktop, mobile e reflow equivalente a 200% foram verificados sem overflow horizontal.

O estado compartilhado contém apenas versão, modo, dois escalares, unidade, sentido e precisão. A URL é allowlisted e revalidada ao abrir. Não contém resultado, coordenadas, arquivo, nome de arquivo, identificador de conta ou dados persistidos. Analytics permanece desligado.

## Escopo técnico, não normativo

CAL-01 é uma calculadora geométrica. Ela não valida limites de acessibilidade, vias, coberturas, drenagem, conforto ou segurança e não afirma conformidade com qualquer norma. Essa separação aparece na interface e impede que um resultado matemático seja interpretado como aprovação de projeto.

Uma futura camada normativa, se aprovada, deverá ser um recurso separado, versionado por jurisdição, tipo de aplicação e edição da referência — nunca um threshold oculto dentro desta engine.

## SEO e descoberta

- canonical: `/tools/inclinacao-rampa-desnivel`;
- metadata específica e `WebApplication` JSON-LD para a ferramenta gratuita;
- conteúdo visível explica convenções, fórmulas, modos, limitações e privacidade;
- catálogo, categoria Calculadoras e CAL-01 entram no sitemap somente com `NXT_ENABLED=true`;
- a página permanece protegida pela flag global do produto;
- os outros 26 itens do catálogo continuam não disponíveis e não indexáveis.

## Casos cobertos

- golden cases independentes para os seis modos;
- triângulo 3–4–5, inclinações positivas/negativas, ângulos e razão;
- equivalência entre mm, cm, m e km;
- zero/nível e representação `1:∞` sem valor não finito;
- precisão de apresentação sem mutar o canônico;
- proximidade de 90° ainda numericamente segura;
- vertical exata, H/L zero, razão zero, `|V| ≥ L`, precisão inválida e magnitudes excessivas;
- URL compartilhável válida e adulterada;
- troca de modo, reset estrutural, conteúdo, ARIA e responsividade;
- lazy loading, isolamento do catálogo, metadata, canonical, sitemap e robots;
- regressão completa de CON-01 e do framework/fundação NXT.

## Verificações finais

| Verificação                      | Resultado                                                                                     |
| -------------------------------- | --------------------------------------------------------------------------------------------- |
| Testes NXT                       | PASS — 101/101                                                                                |
| Testes CAL-01 + regressão CON-01 | PASS — 75/75                                                                                  |
| Lint                             | PASS — zero warning                                                                           |
| Typecheck                        | PASS                                                                                          |
| Prettier do escopo               | PASS                                                                                          |
| Build com `NXT_ENABLED=true`     | PASS — 144 páginas geradas; rotas `/tools` dinâmicas                                          |
| Suíte global                     | 515 passaram, 34 pulados e uma falha externa preexistente                                     |
| Bundle                           | PASS — engine CAL-01 isolada em chunk de 6.360 bytes; CON-01 permanece isolada em 3.477 bytes |
| Desktop                          | PASS — cálculo 3–4–5, resultado, ações e diagrama sem overflow                                |
| Mobile 390×844                   | PASS — formulário e resultados refluem em uma coluna sem overflow                             |
| Reflow equivalente a 200%        | PASS — viewport efetivo de 720 px sem overflow horizontal                                     |
| Teclado/erro                     | PASS — Enter executa e `L=5,                                                                  | V   | =6` associa mensagem ao campo |
| Console/overlay                  | PASS — zero logs de erro/warning e nenhum overlay                                             |

## Gate de disponibilidade

Decisão: **`available` e indexável**, condicionada à flag global `NXT_ENABLED` e sem deploy neste marco. Os gates objetivos foram cumpridos: seis modos implementados, modelo explícito, casos golden, erros degenerados, conteúdo metodológico, SEO/canonical/sitemap, acessibilidade básica, browser desktop/mobile, isolamento lazy e regressão de CON-01.

A única falha global continua em `tests/integration/beyond-discovery-account.test.ts`, caso `legacyTestEntitlement` (`true` esperado, `false` recebido). É a mesma falha externa registrada nos marcos anteriores; nenhum arquivo de Beyond Discovery foi alterado pelo CAL-01.

## Arquivos do marco

- `src/modules/tools/tools/cal-01/`: engine, loader, modelo, unidades, share, UI, diagrama e tipos;
- `src/modules/tools/catalog/ToolShell.tsx`: montagem lazy da segunda ferramenta;
- `src/modules/tools/catalog/registry.ts`: promoção controlada de CAL-01;
- `src/app/tools/[toolSlug]/page.tsx`: JSON-LD específico;
- `src/modules/tools/framework/precision.ts`: formatador de engenharia compartilhado;
- `src/modules/tools/tools/con-01/engine.ts`: adoção do formatador compartilhado;
- `tests/tools/cal-01-engine.test.ts`: golden cases e limites;
- `tests/tools/cal-01-integration.test.ts`: UI, share, schema e lazy loading;
- `tests/tools/nxt-foundation.test.ts`: publicação, metadata e sitemap atualizados;
- `docs/NXT-03A-CAL-01.md`: este registro.

## Riscos e próximos passos

1. Revisão humana de engenharia continua recomendada antes de comunicação pública ampla.
2. IEEE 754 é adequado ao escopo geométrico, mas não substitui análise de tolerâncias ou incerteza.
3. A razão `1:n` deve continuar acompanhada do sentido para evitar interpretação incorreta.
4. A camada normativa permanece deliberadamente fora do produto atual.
5. A falha externa de Beyond Discovery continua fora do escopo e impede declarar toda a suíte global integralmente verde.

Próximo passo recomendado: **NXT-03B**, preservando CAL-01 e CON-01 como regressão obrigatória e selecionando a próxima ferramenta da onda funcional conforme o roadmap aprovado.

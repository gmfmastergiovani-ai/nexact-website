# NXT-FLU-01 — Vazão, velocidade e pressão

## Estado e escopo

FLU-01 inaugura a família **Hidráulica e Fluidos** do NEXACT Tools. Neste marco a ferramenta é implementada e homologada localmente, mas permanece `coming-soon`, `noindex` e fora do sitemap. Não houve push, deploy, tag ou release.

URL preparada: `/tools/vazao-velocidade-pressao`.

O catálogo passa a conter 36 ferramentas, das quais as mesmas 12 anteriores continuam publicáveis. A nova categoria também permanece `noindex` enquanto não contiver ferramenta `available`.

## Módulos e equações

### Vazão e velocidade

- Continuidade: `Q = A × v`.
- Seção circular: `A = πD²/4`.
- Grandezas resolvíveis: vazão volumétrica `Q`, velocidade média `v`, área interna `A` e diâmetro interno `D`.
- `D` significa sempre diâmetro interno/hidráulico. A ferramenta não aceita nem infere diâmetro nominal.
- A velocidade representa a média na seção, sob hipótese de escoamento incompressível e permanente.

### Vazão mássica

- Relação: `ṁ = ρ × Q`.
- Grandezas resolvíveis: vazão mássica `ṁ`, vazão volumétrica `Q` e massa específica `ρ`.

### Pressão e carga

- Relação hidrostática: `p = ρ × g × h`.
- Grandezas resolvíveis: pressão/diferença de pressão `p`, carga/altura de fluido `h` e massa específica `ρ`.
- Gravidade padrão: `9,80665 m/s²`, valor convencional exato usado pelo NIST. O usuário pode informar gravidade local quando houver justificativa.
- Pressão, diferença de pressão e carga hidrostática não são apresentadas como perda de pressão ou perda de carga.

## Arquitetura

O fluxo é separado em:

`propriedades → unidades SI → física → resultado canônico → apresentação`

- `src/modules/tools/integrations/fluids/`: catálogos versionados e compartilháveis com FLU-02.
- `src/modules/tools/tools/flu-01/engine.ts`: engine pura, determinística e independente de React.
- `load.ts`: fronteira de import dinâmico da engine.
- `Flu01Tool.tsx`: formulário, ações e apresentação.
- `FlowDiagram.tsx` e `PressureHeadDiagram.tsx`: esquemas SVG desacoplados do solver.
- `share.ts`: compartilhamento explícito de estado escalar, com allowlist e limite de URL.

Nenhum arredondamento ocorre entre normalização e processamento. Precisão e arredondamento são aplicados somente na apresentação.

Contratos públicos preparados:

- `FluidProperties`: propriedades com fonte e condição de referência.
- `PipeMaterial`: material, condição e rugosidade de referência opcional.
- `FlowState`: `Q`, `v`, `A` e `D` canônicos.
- `Geometry`: área conhecida ou seção circular por diâmetro interno.

## Unidades

Todas as entradas são normalizadas para SI canônico.

| Grandeza          | Unidades aceitas                                    |
| ----------------- | --------------------------------------------------- |
| Vazão volumétrica | `m³/s`, `m³/h`, `L/s`, `L/min`, `L/h`               |
| Velocidade        | `m/s`, `cm/s`, `km/h`                               |
| Comprimento       | `mm`, `cm`, `m`                                     |
| Área              | `mm²`, `cm²`, `m²`                                  |
| Pressão           | `Pa`, `kPa`, `MPa`, `bar`, `mbar`, `psi`, `kgf/cm²` |
| Vazão mássica     | `kg/s`, `kg/h`, `g/s`                               |
| Massa específica  | `kg/m³`, `g/cm³`                                    |

`m.c.a.` não é tratada como conversão fixa de pressão: a relação entre pressão e coluna depende da massa específica e da gravidade, ambas explícitas no módulo de pressão/carga.

## Catálogo de fluidos

Versão inicial: `2026.10.0`.

| Preset             | Massa específica usada | Viscosidade armazenada | Condição/limite                                                           |
| ------------------ | ---------------------: | ---------------------: | ------------------------------------------------------------------------- |
| Água               |          `998,2 kg/m³` |          `1,002 mPa·s` | Referência a `20 °C` e `101,325 kPa`; sem correção automática             |
| Ar seco            |          `1,204 kg/m³` |         `0,0181 mPa·s` | Referência a `20 °C` e `101,325 kPa`; umidade/altitude não são corrigidas |
| Etilenoglicol puro |           `1113 kg/m³` |           `16,1 mPa·s` | Densidade a `20 °C`; viscosidade a `25 °C`; misturas não são interpoladas |
| Personalizado      | Informada pelo usuário |                      — | Usar quando composição ou estado diferirem dos presets                    |

As viscosidades ficam disponíveis no contrato para FLU-02, mas **não entram em nenhum cálculo FLU-01**. Não há interpolação térmica. A interface mostra a temperatura e, quando aplicável, a pressão de referência do valor selecionado.

Óleos, combustíveis e misturas genéricas não foram cadastrados porque uma única propriedade de referência poderia induzir aplicação incorreta.

## Catálogo de materiais e rugosidade

Versão inicial: `2026.10.0`. Materiais: PVC, CPVC, HDPE, PPR, cobre, aço carbono/comercial, aço galvanizado, aço inoxidável, ferro fundido, ferro dúctil e concreto.

Os valores de Darcy-Weisbach disponíveis vêm da tabela 3.2 do EPANET 2.2 e representam tubos novos:

| Família                         |          Rugosidade de referência |
| ------------------------------- | --------------------------------: |
| Plásticos (referência genérica) |                  `1,524 × 10⁻⁶ m` |
| Aço novo                        |                  `4,572 × 10⁻⁵ m` |
| Aço galvanizado novo            |                  `1,524 × 10⁻⁴ m` |
| Ferro fundido novo              |                 `2,5908 × 10⁻⁴ m` |
| Concreto novo/revestido         | `3,048 × 10⁻⁴` a `3,048 × 10⁻³ m` |

Para cobre, aço inoxidável e ferro dúctil o catálogo exige valor específico do produto/condição, em vez de inventar um número genérico. Idade, corrosão, incrustação, revestimento e acabamento podem alterar materialmente a rugosidade.

**Hard gate:** material e rugosidade não são entradas do solver FLU-01 e não alteram seus resultados.

## Preparação de FLU-02

Os contratos já preservam massa específica, viscosidade dinâmica, geometria, vazão, velocidade, material e rugosidade. Permanecem deliberadamente fora deste marco:

- Reynolds e classificação de regime;
- fator de atrito;
- Colebrook, Swamee-Jain ou Moody;
- Darcy-Weisbach;
- perda distribuída ou localizada;
- dimensionamento de bomba, cavitação ou seleção de material.

## UX, privacidade e performance

- Três módulos explícitos, cada um com grandeza desconhecida selecionável.
- Fórmula, modelo, unidades e propriedades usadas aparecem junto ao resultado.
- SVGs descrevem a seção/tubo e a coluna de fluido sem alterar sinais ou valores.
- Cálculo local no navegador; engine carregada por import dinâmico.
- Sem backend, analytics técnico, armazenamento local adicional ou dependência pesada.
- Compartilhamento apenas por ação do usuário e limitado a estado escalar allowlisted.
- Copiar, limpar e reiniciar usam o Tool Framework existente.

## Casos dourados

Os testes independentes cobrem:

- `Q + D → v`, `D + v → Q`, `Q + v → D` e `Q + v → A`;
- seção circular e área informada;
- `1 L/s = 3,6 m³/h`;
- água e massa específica personalizada em `ṁ = ρQ`;
- `p = ρgh` para água e outro fluido;
- conversão pressão ↔ altura;
- gravidade personalizada;
- presets, temperatura/pressão de referência e modo personalizado;
- zero, negativos, unidade incompatível e precisão inválida;
- ausência de rugosidade/Reynolds/Darcy no solver.

## Referências técnicas

- [BIPM — SI Brochure, 9ª edição](https://www.bipm.org/en/web/guest/publications/si-brochure)
- [NIST SP 811 — Guide for the Use of the SI](https://physics.nist.gov/cuu/pdf/sp811.pdf)
- [NIST Chemistry WebBook — Thermophysical Properties of Fluid Systems](https://webbook.nist.gov/chemistry/fluid/)
- [IAPWS — Viscosity of Ordinary Water](https://www.iapws.org/relguide/viscosity.html)
- [NIST Handbook 44 — densidade do ar](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=917154)
- [Shell — Ethylene Glycol Cargo Handling Sheet, revisão 25](https://www.shell.com/content/dam/shell/assets/en/business-functions/catalysts-technologies/documents/chemicals/ethylene-glycol-rev-twentyfive.pdf)
- [US EPA — EPANET 2.2](https://www.epa.gov/water-research/epanet)

## Gate de publicação

FLU-01 só deve ser promovida para `available/index,follow` em marco separado, após integração canônica, regressão completa, inspeção de bundle, smoke real desktop/mobile e autorização explícita de publicação. Este marco não altera a release pública vigente.

## Evidências do marco local

- FLU-01: 29/29 testes (24 de engine e 5 de integração).
- NXT: 559/559.
- Global: 682/682.
- Integração geral: 123/123.
- Quality Gate NXT: 3/3.
- Lint, typecheck, security scan e build NXT ON: PASS.
- Build: 145 páginas estáticas, sem alteração da baseline canônica.
- Engine: chunk lazy isolado de 8.626 bytes; identificador da engine ausente do chunk do shell/catálogo.
- Browser: desktop de 1262 px e mobile de 390 px sem overflow global, alertas ou perda de controles; continuidade, vazão mássica e pressão/carga executadas.
- `npm audit --audit-level=critical`: 0 críticas; 34 altas e 14 moderadas transitivas permanecem na baseline.
- Prettier do escopo: PASS. O `format:check` global continua falhando sobre 842 arquivos preexistentes e não relacionados ao FLU-01.

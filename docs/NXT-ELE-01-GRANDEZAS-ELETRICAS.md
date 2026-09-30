# NXT-ELE-01 — Calculadora de Grandezas Elétricas

## Estado

- Marco: implementação e homologação técnica local concluídas; ativação bloqueada pelo gate de dependências.
- Slug: `/tools/calculadora-grandezas-eletricas`.
- Acesso: gratuito, anônimo e local-first.
- Estado durante o desenvolvimento: `coming-soon`, `noindex` e ausente do sitemap.
- Publicação/deploy: fora do escopo deste marco.

## Escopo funcional

A ELE-01 tem dois modos deliberadamente distintos:

1. **Converter unidades** muda somente a unidade dentro de uma mesma grandeza.
2. **Calcular relações** aplica uma fórmula física explícita a magnitudes de tensão, corrente, resistência ou potência ativa.

O catálogo passa a representar 30 ferramentas e nove categorias. A categoria pública proposta é **Elétrica**. A meta após todos os gates é 30 ferramentas registradas e sete disponíveis; enquanto qualquer gate permanecer pendente, ELE-01 continua indisponível e não indexável.

### Matriz de conversão

| Grandeza          | Unidade canônica | Unidades        | Dimensão isolada |
| ----------------- | ---------------- | --------------- | ---------------- |
| Tensão            | V                | µV, mV, V, kV   | `voltage`        |
| Corrente          | A                | µA, mA, A, kA   | `current`        |
| Potência ativa    | W                | W, kW, MW       | `active-power`   |
| Potência aparente | VA               | VA, kVA, MVA    | `apparent-power` |
| Potência reativa  | var              | var, kvar, Mvar | `reactive-power` |
| Resistência       | Ω                | mΩ, Ω, kΩ, MΩ   | `resistance`     |
| Energia           | Wh               | Wh, kWh, MWh    | `energy`         |
| Frequência        | Hz               | Hz, kHz, MHz    | `frequency`      |

São 27 unidades. W, VA e var usam dimensões diferentes e não podem ser convertidos entre si. Wh também não é intercambiável com W. Prefixos decimais seguem fatores SI: micro `10⁻⁶`, mili `10⁻³`, quilo `10³` e mega `10⁶`.

## Relações implementadas

### Lei de Ohm

- `V = R × I`
- `I = V ÷ R`
- `R = V ÷ I`

### Potência ativa

- `P = V × I`
- `P = I² × R`
- `P = V² ÷ R`

As relações de potência ativa valem somente para corrente contínua ou carga puramente resistiva apropriada. A ELE-01 não aplica silenciosamente fórmulas de CA monofásica ou trifásica, fator de potência, defasagem ou rendimento. Esses modelos pertencem a uma evolução futura, condicionada a hipóteses e testes próprios.

## Hipóteses, sinais e validação

- O modo de cálculo recebe magnitudes não negativas; sinais de circuito e fasores não são modelados.
- Zero é aceito em multiplicações quando matematicamente definido.
- Resistência zero é rejeitada em `I = V ÷ R` e `P = V² ÷ R`.
- Corrente zero é rejeitada em `R = V ÷ I`.
- Unidade de entrada e unidade de resultado precisam pertencer à grandeza da fórmula.
- `NaN`, infinitos, valores fora do alcance numérico e underflow para zero são recusados com mensagens saneadas.
- O parser aceita vírgula decimal pt-BR e notação científica, sem aceitar separadores ambíguos.
- Valores de conversão podem ser negativos, pois o sinal é parte legítima de uma grandeza escalar; relações simplificadas usam apenas magnitudes não negativas.

## Arquitetura

```text
UI React
  ├─ loadEle01ConversionEngine() ──dynamic import──> conversion-engine
  └─ loadEle01CalculationEngine() ─dynamic import──> calculation-engine

matrix/model → parse → normalize → validate → canonical SI → process → format
```

- Engines puras, determinísticas e independentes de React.
- Conversão e cálculo permanecem em engines separadas.
- V, A, Ω e W são as unidades canônicas das relações.
- Wh, VA e var possuem espaços dimensionais próprios.
- Não há arredondamento intermediário; precisão afeta somente a apresentação.
- O framework NXT existente fornece pipeline, issues, conversão canônica, precisão, compartilhamento, copiar, limpar, reiniciar e estado recente.
- O catálogo e a página não importam as engines estaticamente.

## UX, compartilhamento e Workspace

- Dois modos são expostos por botões com estado `aria-pressed` e navegação nativa por teclado.
- Campos têm rótulo, ajuda, erro associado e controles com alvo mínimo do design system.
- Resultado apresenta valor, unidade, fórmula e hipótese quando aplicável.
- Compartilhamento só ocorre por ação explícita e codifica apenas valores escalares e configuração validada.
- O Workspace persiste somente o slug na lista de recentes/favoritos e preferências já aprovadas. Valores, fórmulas e resultados da ELE-01 não entram no `localStorage`.
- A interface é composta em grids responsivos e evita larguras rígidas.

## Segurança conceitual

Texto obrigatório na ferramenta:

> Esta ferramenta realiza conversões e cálculos elétricos simplificados. Não dimensiona condutores, proteções, instalações ou equipamentos; não verifica queda de tensão, curto-circuito, aquecimento, coordenação, seletividade, aterramento, normas ou segurança. Não substitui projeto, verificação normativa nem responsabilidade de profissional habilitado.

Não há recomendações de bitola, proteção, disjuntor, cabo, equipamento ou conformidade normativa.

## Privacidade e rede

- Processamento exclusivamente client-side.
- Nenhum backend, upload ou persistência técnica.
- Nenhum valor, resultado ou configuração enviado para analytics.
- Nenhum `fetch`, XHR, `FormData`, beacon, log de console ou storage técnico na UI.
- O link compartilhado é criado localmente somente após ação explícita.

## Referências técnicas

- [BIPM — SI Brochure, 9th edition](https://www.bipm.org/en/si-brochure-9): ampere, volt, ohm, watt, hertz e prefixos SI.
- [NIST SP 811, Chapter 4](https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-4-two-classes-si-units-and-si-prefixes): unidades derivadas e prefixos.
- [NIST SP 811, Chapter 6](https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-6-rules-and-style-conventions-printing-and-using): símbolos e convenções de escrita.
- [IEC Electropedia 131-11-42](https://electropedia.org/iev/iev.nsf/display?openform&ievref=131-11-42): potência ativa.
- [IEC TR 61000-1-7](https://webstore.iec.ch/en/publication/24199): definições de potência em sistemas de corrente alternada e limites conceituais.
- [OpenStax University Physics, 9.5](https://openstax.org/books/university-physics-volume-2/pages/9-5-electrical-energy-and-power): Lei de Ohm e relações de potência em elementos resistivos.

As referências sustentam as definições, símbolos, fatores e relações. A implementação não tenta reproduzir modelos normativos de instalações.

## Golden tests

Cobertura obrigatória:

- 8 grandezas, 27 unidades, identidade e round-trip de cada unidade;
- fatores independentes para todos os prefixos;
- separação W/VA/var/Wh;
- `220 V ÷ 22 Ω = 10 A`;
- `12 V ÷ 2 A = 6 Ω`;
- `5 A × 10 Ω = 50 V`;
- `220 V × 10 A = 2.200 W`;
- `10² A² × 22 Ω = 2.200 W`;
- `220² V² ÷ 22 Ω = 2.200 W`;
- pt-BR, notação científica, zero, negativos, divisor zero, incompatibilidade, overflow e underflow;
- igualdade do resultado canônico sob precisões diferentes.

## SEO

- Título, descrição e conteúdo são específicos para grandezas elétricas.
- Não são criadas páginas programáticas por conversão.
- Enquanto `coming-soon`, a ferramenta e a categoria Elétrica recebem `noindex, nofollow` e ficam fora do sitemap.
- Após aprovação técnica, `available` habilita canonical, indexação, JSON-LD `WebApplication`, categoria e sitemap pelo fluxo existente, desde que `NXT_ENABLED=true` no ambiente de publicação.

## Limitações aceitas e evolução

Fora da ELE-01: CA monofásica/trifásica, fator de potência, queda de tensão, curto-circuito, cabos, proteções, aterramento, coordenação, seletividade, dimensionamento e verificação normativa. Possíveis ELE-02+ devem entrar como ferramentas próprias, não como fórmulas implícitas nesta calculadora.

## Evidências do gate

Data da verificação local: 2026-09-30.

| Verificação                | Resultado                                         |
| -------------------------- | ------------------------------------------------- |
| ELE-01 engine + integração | 28/28 PASS                                        |
| Suíte NXT                  | 272/272 PASS em 23 arquivos                       |
| Suíte global               | 348/348 PASS em 35 arquivos                       |
| Integração global          | 76/76 PASS em 12 arquivos                         |
| Lint                       | PASS, zero warnings                               |
| Typecheck                  | PASS                                              |
| Prettier do escopo         | PASS                                              |
| Build `NXT_ENABLED=true`   | PASS, 143 páginas estáticas                       |
| Gate NXT compilado         | PASS, três rotas NXT compiladas                   |
| Security scan              | PASS, nenhum segredo em 815 arquivos rastreados   |
| Audit de dependências      | **BLOCKED**: 48 vulnerabilidades, sendo 1 crítica |

O blocker crítico é `next@16.3.3`, afetado por `GHSA-vcvr-r3jv-pc5j` (RCE em `next/og ImageResponse`; faixa reportada `>=16.2.0 <16.3.6`). A correção exige uma atualização de dependência transversal e regressão própria; ela não foi misturada à implementação da ELE-01.

### Browser smoke

- Chromium automatizado: página carregada sem overlay ou erro de console.
- Conversão: `1000 W → 1,00 kW`.
- Relação: `220 V × 10 A → 2,20 kW`, com fórmula e hipótese visíveis.
- Divisão por zero: bloqueada com mensagem associada ao campo.
- Teclado: mudança de modo por foco e barra de espaço confirmada.
- Desktop 1280 px: sem overflow global.
- Mobile 390 px: sem overflow global, conteúdo e controles acessíveis, grids empilhados.

### Bundle

- Engine de cálculo: chunk lazy separado, 4.975 bytes no build observado.
- Engine de conversão: chunk lazy separado, 3.757 bytes no build observado.
- Os identificadores das engines aparecem somente nesses chunks; catálogo e shell não possuem import estático das engines.

### Decisão

- P0: nenhum.
- P1 da ELE-01: nenhum defeito funcional conhecido.
- P1 transversal: audit crítico do Next.js impede `available` e indexação.
- Estado final deste marco: `coming-soon`, `noindex`, fora do sitemap; catálogo registrado em 30 ferramentas, seis disponíveis e 24 indisponíveis.
- Próximo gate exato: atualizar o Next.js em marco de segurança dedicado para versão não afetada, executar regressão global/build/browser novamente e, somente então, promover ELE-01 para 30/7.

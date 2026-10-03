# NXT-FLU-02 — Reynolds e perda de carga

## Estado do marco

FLU-02 é a segunda ferramenta da família **Hidráulica e Fluidos**. A rota canônica é `/tools/perda-de-carga-reynolds`; a integração de publicação promove a ferramenta para `available`, `index, follow` e inclusão no sitemap. O catálogo passa a ter 37 ferramentas, das quais 14 são publicáveis.

A publicação segue exclusivamente o fluxo canônico da `main`: regressão local completa, push sem força, deployment automático de Production, smoke público e, somente após PASS, tag/release `nxt-v1.9.0`.

## Escopo físico

A engine resolve um único trecho reto de tubo circular cheio, em escoamento permanente, incompressível e plenamente desenvolvido. A sequência canônica é:

1. propriedades do fluido;
2. continuidade para obter `Q` ou `v`;
3. Reynolds e regime;
4. rugosidade relativa;
5. fator de atrito de Darcy;
6. perda distribuída por Darcy-Weisbach;
7. perda localizada pela soma `ΣK`;
8. perda total e queda de pressão equivalente.

As equações são:

```text
A = πD² / 4
Q = A v
Re = ρ v D / μ = v D / ν
εr = ε / D
hf = f (L / D) (v² / 2g)
hm = ΣK (v² / 2g)
htotal = hf + hm
Δp = ρ g htotal
```

`D` é sempre o diâmetro interno/hidráulico. DN e NPS não são convertidos nem presumidos como diâmetro interno.

## Regimes e fator de atrito

Os limites seguem a convenção documentada no manual do EPANET 2.2:

| Regime     | Faixa                | Tratamento FLU-02                                                 |
| ---------- | -------------------- | ----------------------------------------------------------------- |
| Laminar    | `Re < 2.000`         | `f = 64/Re`                                                       |
| Transição  | `2.000 ≤ Re ≤ 4.000` | alerta explícito; `f`, `hf`, `htotal` e `Δp` ficam indeterminados |
| Turbulento | `Re > 4.000`         | Colebrook-White iterativo                                         |

O EPANET interpola a região transitória para seu solver de redes. A primeira versão do FLU-02 deliberadamente não replica essa interpolação: uma correlação única seria apresentada com precisão enganosa para um trecho isolado sem mais contexto. A perda localizada `hm`, que independe de `f`, ainda é mostrada separadamente.

### Colebrook-White

Para o regime turbulento, a engine resolve:

```text
1/√f = -2 log10( ε/(3,7D) + 2,51/(Re√f) )
```

O algoritmo é uma bisseção determinística sobre `x = 1/√f`:

- intervalo: `1 ≤ x ≤ 100`;
- estimativa inicial: ponto médio `x = 50,5`;
- tolerância absoluta do resíduo ou do intervalo: `1 × 10⁻¹²`;
- máximo: 100 iterações;
- sem arredondamento intermediário;
- bracket inválido, valor não finito ou não convergência geram falha controlada, sem resultado parcial enganoso.

O fator é o fator de atrito de **Darcy**, não o fator de Fanning.

## Hazen-Williams

Hazen-Williams foi avaliado e adiado. A correlação exige um coeficiente próprio, diferente da rugosidade absoluta `ε`, e tem domínio e hipóteses distintos. Inserir o método agora aumentaria o risco de misturar coeficientes e comparar resultados como se fossem equivalentes. Uma futura FLU-02B poderá adicioná-lo como modelo separado, com entradas, unidades, limites e testes próprios.

## Contratos reutilizados do FLU-01

O solver FLU-01 não foi alterado. FLU-02 reutiliza:

- unidades canônicas de vazão, velocidade, comprimento, densidade, pressão e gravidade de `flu-01/units.ts`;
- o catálogo compartilhado de fluidos e suas fontes/condições;
- o catálogo compartilhado de materiais e rugosidades;
- a mesma relação de continuidade `Q = Av` para seção circular;
- os contratos do Tool Framework para parsing pt-BR, erros, warnings, precisão, copy, reset e share.

A engine FLU-02 permanece pura, determinística, independente de React e carregada via `import("./engine")` somente quando o usuário executa o cálculo.

## Fluidos e viscosidade

Os presets públicos são os mesmos do FLU-01:

| Preset             | ρ             | μ                | Condição registrada                                     |
| ------------------ | ------------- | ---------------- | ------------------------------------------------------- |
| Água               | `998,2 kg/m³` | `0,001002 Pa·s`  | densidade e viscosidade de referência próximas de 20 °C |
| Ar seco            | `1,204 kg/m³` | `0,0000181 Pa·s` | 20 °C e 101,325 kPa para a densidade                    |
| Etilenoglicol puro | `1113 kg/m³`  | `0,0161 Pa·s`    | densidade a 20 °C e viscosidade a 25 °C                 |

Não há interpolação por temperatura, pressão, concentração ou umidade. O modo personalizado exige `ρ` e uma destas propriedades:

- viscosidade dinâmica `μ`, normalizada para `Pa·s`; ou
- viscosidade cinemática `ν`, normalizada para `m²/s`, com `μ = ρν`.

## Materiais e rugosidade

Os 11 materiais do FLU-01 são preservados. Nesta ferramenta, `ε` entra efetivamente em `ε/D` e em Colebrook-White.

- valores pontuais catalogados preenchem `ε`;
- para concreto, cuja fonte fornece uma faixa ampla, a interface inicia no ponto médio e avisa que o valor deve ser revisado;
- cobre, aço inoxidável e ferro dúctil não recebem rugosidade geral fictícia: o campo fica sem valor e exige fonte específica;
- envelhecimento, corrosão, depósitos, revestimentos e acabamento continuam sendo responsabilidade explícita do projeto.

O usuário pode informar rugosidade personalizada. A engine recusa `ε < 0` e `ε ≥ D`.

## Perdas localizadas

FLU-02 recebe apenas a soma manual `ΣK ≥ 0` e calcula `hm = ΣK(v²/2g)`. Não há catálogo de acessórios nesta versão, pois isso exigiria fontes rastreáveis e condições geométricas específicas. Nenhum `K` é presumido silenciosamente.

## Unidades

As unidades de entrada reutilizam o FLU-01:

- vazão: `m³/s`, `m³/h`, `L/s`, `L/min`, `L/h`;
- velocidade: `m/s`, `cm/s`, `km/h`;
- comprimento/diâmetro/rugosidade: `m`, `cm`, `mm`;
- densidade: `kg/m³`, `g/cm³`;
- pressão: `Pa`, `kPa`, `MPa`, `bar`, `mbar`, `psi`, `kgf/cm²`;
- gravidade: `m/s²`.

Viscosidade dinâmica aceita `Pa·s`, `mPa·s` e `cP`. Viscosidade cinemática aceita `m²/s`, `mm²/s` e `cSt`. Toda física ocorre em SI canônico.

## UX e acessibilidade

O fluxo de entrada segue a ordem `fluido → vazão/velocidade → tubo → rugosidade → perdas localizadas → resultado`. A apresentação inclui:

- `Q`, `v`, `D`, `ρ`, `μ`, `ν`, `Re`, regime, `ε`, `ε/D`, `f`, `hf`, `hm`, `htotal`, `Δp` e `hf/L`;
- unidades configuráveis para perda de carga e queda de pressão;
- diagrama SVG responsivo de entrada, trecho `L/D/material`, acessórios `ΣK` e saída;
- warning separado para transição;
- copy, limpar, reiniciar e share escalar explícito;
- campos rotulados, associação de erro, foco visível, regiões vivas e layout responsivo.

O SVG não simula linha de energia nem linha piezométrica. Um ponto no diagrama de Moody foi adiado junto com visualizações avançadas; nenhuma biblioteca gráfica pesada foi adicionada.

## Privacidade e bundle

- cálculo 100% client-side;
- nenhum valor ou resultado técnico enviado a backend ou analytics;
- nenhum `localStorage`, `sessionStorage`, upload ou log técnico;
- share somente por ação explícita e apenas com escalares permitidos;
- engine atrás de loader dinâmico próprio;
- nenhum parser ou biblioteca pesada;
- catálogo e shell não importam `engine.ts` nem `units.ts` diretamente.

## Segurança conceitual

Texto obrigatório da interface:

> Ferramenta educacional e de pré-dimensionamento. Os resultados dependem das propriedades, rugosidade, geometria e hipóteses informadas. Não substitui projeto hidráulico, seleção de tubulação, dados do fabricante, normas aplicáveis ou responsabilidade profissional.

Ficam fora desta versão: redes, múltiplos trechos, bombas, cavitação, perfil hidráulico completo, catálogo de acessórios, DN/NPS, diâmetros comerciais e recomendação de material/tubulação.

## Golden cases

Os casos usam valores canônicos sem arredondamento intermediário:

| Caso              | Entrada                                                           | Resultado esperado                                                                                  |
| ----------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Laminar           | `ρ=1000 kg/m³`, `μ=0,001 Pa·s`, `v=0,02 m/s`, `D=0,05 m`          | `Re=1000`, `f=0,064`                                                                                |
| Liso turbulento   | `Re=100.000`, `ε/D=0`                                             | `f=0,017989773084…`                                                                                 |
| Rugoso turbulento | `Re=100.000`, `ε/D=0,001`                                         | `f=0,022174535945…`                                                                                 |
| Rugoso intenso    | `Re=1.000.000`, `ε/D=0,01`                                        | `f=0,037964741876…`                                                                                 |
| Continuidade      | `Q=10 L/s`, `D=100 mm`                                            | `v=1,273239544735… m/s`                                                                             |
| Darcy + local     | `ρ=1000`, `μ=0,001`, `v=2`, `D=0,1`, `L=10`, `ε=0,0001`, `ΣK=2,5` | `hf=0,428966280914… m`, `hm=0,509858106489… m`, `htotal=0,938824387403… m`, `Δp=9206,722178727… Pa` |
| Transição         | `Re=3000`                                                         | warning; `f/hf/htotal/Δp = null`                                                                    |

Também há testes para presets, equivalência `μ/ν`, efeito de materiais, unidades incompatíveis, zeros, negativos, rugosidade inválida, `K` negativo, não convergência e ausência de `NaN/Infinity` na apresentação.

## Referências

1. [US EPA — EPANET 2.2 User Manual](https://www.epa.gov/water-research/epanet): Darcy-Weisbach, faixas de regime, perdas localizadas e rugosidades de tubos novos.
2. [Colebrook, C. F. (1939), _Turbulent Flow in Pipes, with Particular Reference to the Transition Region between the Smooth and Rough Pipe Laws_](https://doi.org/10.1680/ijoti.1939.13150).
3. [IAPWS — Release on the IAPWS Formulation 2008 for the Viscosity of Ordinary Water Substance](https://www.iapws.org/relguide/viscosity.html).
4. Fontes específicas de ar, etilenoglicol e materiais permanecem registradas nos catálogos compartilhados `fluid-properties.ts` e `pipe-materials.ts`.

## Gate local

O gate exige:

- testes FLU-02 e golden cases verdes;
- regressão FLU-01 e das famílias NXT públicas;
- suíte NXT, suíte global, integração e Quality Gate verdes;
- lint, typecheck e Prettier do escopo;
- build com NXT ativo;
- inspeção de rota, `index, follow`, sitemap e chunk lazy;
- smoke desktop e mobile sem overflow, erros de console ou falha de teclado/foco;
- catálogo final `37/14`.

O marco `NXT-FLU-02-I1/PUB` somente fecha após smoke público dos regimes, fatores de Darcy, perdas, fluidos, rugosidades, UX, privacidade e SEO.

## Evidências executadas

| Gate               | Resultado                                                                    |
| ------------------ | ---------------------------------------------------------------------------- |
| FLU-02             | PASS — 22/22                                                                 |
| NXT                | PASS — 581/581 em 39 arquivos                                                |
| Global             | PASS — 704/704 em 57 arquivos                                                |
| Integração         | PASS — 123/123 em 18 arquivos                                                |
| Quality Gate NXT   | PASS — 3/3                                                                   |
| Lint               | PASS                                                                         |
| Typecheck          | PASS                                                                         |
| Prettier do escopo | PASS                                                                         |
| Security scan      | PASS — nenhum segredo em 945 arquivos rastreados                             |
| Audit crítico      | PASS — 0 critical; 9 high e 7 moderate transitivos permanecem fora do escopo |
| Build NXT ON       | PASS — Next.js 16.3.8, 145 páginas                                           |
| Artifact gate      | PASS — 3 rotas compiladas, `NXT_ENABLED=true`                                |
| Bundle             | PASS — engine isolada em chunk de 9.250 bytes; ausente do catálogo           |
| Browser desktop    | PASS — 1262 px, cálculo turbulento e transição, sem overflow/overlay/console |
| Browser mobile     | PASS — 390 px, sem overflow/overlay; controles e SVG acessíveis              |
| Teclado/foco       | PASS — progressão por `Tab` e `:focus-visible` confirmados                   |

O caso padrão do smoke retornou `Re = 126.841,0892`, regime turbulento, `f = 0,0172`, `htotal = 1,4236 m` e `Δp = 13,9352 kPa`. O smoke de transição retornou `Re = 2.988,6228`, exibiu o warning e não apresentou fator nem perda distribuída. No catálogo, a busca por “Reynolds” retornou somente FLU-02 como “Em breve”, sem solicitar o chunk da engine.

O `format:check` global continua reproduzindo o baseline conhecido de 842 arquivos preexistentes fora do escopo; todos os arquivos criados ou alterados neste marco passam no Prettier do escopo. Nenhum arquivo alheio foi reformatado.

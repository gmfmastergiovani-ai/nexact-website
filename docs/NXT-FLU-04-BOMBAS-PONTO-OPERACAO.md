# NXT-FLU-04 — Bombas, Curva do Sistema e Ponto de Operação

## Estado

FLU-04 implementada, homologada e promovida no catálogo canônico. O catálogo
passa a conter 39 ferramentas, com 16 disponíveis. A rota canônica é
`/tools/bombas-ponto-operacao`, com `available`, `index, follow`, JSON-LD e
sitemap protegidos por `NXT_ENABLED`.

## Escopo entregue

- uma bomba descrita manualmente por pontos `Q × H`;
- um trecho hidráulico equivalente descrito pelo contrato FLU-03;
- carga geométrica e carga de pressão separadas e com sinal;
- curva do sistema recalculada ponto a ponto;
- nenhuma, uma ou múltiplas interseções;
- curva opcional `Q × η`, potência hidráulica e potência de eixo estimada;
- gráfico SVG leve, responsivo, distinguível por cor, traço e rótulo;
- processamento local, lazy e sem persistência técnica.

Bombas em série/paralelo, velocidade variável, leis de afinidade, NPSH,
importação CSV, múltiplos trechos e redes permanecem fora desta versão.

## Modelo hidráulico compartilhado

O sistema é calculado por:

`H_sistema(Q) = H_estática + hf(Q) + hm(Q)`

com:

`H_estática = Δz + Δp/(ρg)`

A convenção é sempre destino menos sucção. `Δz` ou `Δp` positivo representa
carga que a bomba precisa vencer; valor negativo auxilia o escoamento.

A FLU-04 não implementa Reynolds, Darcy-Weisbach, Colebrook ou perda localizada.
Para cada vazão positiva ela chama `flu03Engine`, que resolve ID/ΣK e chama a
engine FLU-02; unidades e propriedades permanecem nos contratos FLU-01. Em
`Q = 0`, velocidade e perdas são exatamente zero. Portanto não existe
aproximação global `KQ²` com fator de atrito congelado.

Se `2.000 ≤ Re ≤ 4.000`, a decisão conservadora da FLU-02 é preservada: fator de
atrito e perda distribuída ficam indeterminados, a amostra cria uma lacuna na
curva e um warning é exibido. Nenhum fator arbitrário é introduzido.

## Curva da bomba

- mínimo de 2 e máximo de 20 pontos;
- vazões finitas, não negativas, únicas e ordenadas internamente;
- cargas finitas e não negativas;
- interpolação linear por trechos;
- nenhuma spline e nenhum overshoot;
- nenhum valor fora da faixa `[Qmin, Qmax]` é extrapolado.

Os pontos são dados manuais. Não há banco de fabricante nem curva sem
proveniência. O contrato separa as linhas e unidades para futura importação CSV,
mas o importador não foi implementado.

## Curva do sistema e interseções

A faixa da bomba recebe de 21 a 101 amostras, incluindo todos os pontos originais
da bomba. Para cada amostra são obtidos velocidade, Reynolds, regime, fator Darcy,
`hf`, `hm`, perda total e carga do sistema.

O resíduo é:

`F(Q) = H_bomba(Q) - H_sistema(Q)`

Mudanças de sinal entre amostras válidas formam brackets. Cada bracket é refinado
por bisseção, com:

- tolerância de carga: `1 × 10⁻⁷ m`;
- tolerância de vazão: `max(1 × 10⁻⁹ × faixa_Q, 1 × 10⁻¹² m³/s)`;
- máximo de 64 iterações por bracket;
- máximo global de 512 avaliações hidráulicas;
- cache por vazão avaliada;
- deduplicação de raízes próximas.

O resultado classifica explicitamente `none`, `single` ou `multiple`. Múltiplas
raízes são todas listadas; a ferramenta não escolhe silenciosamente estabilidade
ou um “melhor” ponto.

## Eficiência e potência

A eficiência é opcional, com zero ou 2 a 20 pontos. Aceita somente
`0 < η ≤ 100%`, vazões únicas e interpolação linear dentro da faixa fornecida. A
FLU-04 nunca inventa eficiência nem extrapola `η`.

No ponto de operação:

`P_h = ρgQH`

e, somente com eficiência válida:

`P_eixo = P_h/η`

O resultado não inclui rendimento do motor/acionamento e não dimensiona motor,
proteção ou alimentação.

## Interface e acessibilidade

O fluxo é `Fluido → Tubulação/Sistema → Carga estática → Curva da bomba →
Resultado`. Os seletores reutilizam os catálogos FLU-01/03 para fluidos,
materiais, rugosidades e dimensões reais. O modo manual exige ID explícito; DN e
NPS não são convertidos automaticamente.

O gráfico SVG:

- usa azul contínuo para a bomba e laranja tracejado para o sistema;
- possui título e descrição acessíveis;
- marca cada interseção com texto alternativo;
- oferece seletor de amostra para inspeção numérica;
- usa scroll local no mobile, sem overflow global;
- não adiciona biblioteca de chart.

Tabelas possuem região rolável focável, cabeçalhos semânticos e valores que não
dependem apenas de cor. Campos e botões permanecem operáveis por teclado e têm
alvos mínimos compatíveis com o design system.

O smoke local foi executado em 1.280 px e 390 px. Não houve overflow global ou
erro de console; o gráfico manteve scroll local no mobile e os controles
permaneceram focáveis por teclado. Os IDs das linhas são determinísticos entre
SSR e hidratação e uma regressão automatizada compara renderizações sucessivas.

## Segurança conceitual

A mensagem pública obrigatória é:

> O ponto de operação é calculado pela interseção entre a curva informada da
> bomba e o modelo hidráulico do sistema. A ferramenta não verifica
> NPSH/cavitação, transientes, pressão admissível, adequação química, motor ou
> conformidade integral da instalação.

O resultado também lista: cavitação/NPSH, golpe de aríete, pressão admissível,
adequação química, motor, acionamento e proteção como não verificados.

## Privacidade e bundle

- processamento integralmente client-side;
- engine carregada por `loadFlu04Engine()` apenas durante a execução;
- componente FLU-04 separado por `next/dynamic` no shell;
- nenhum `fetch`, API, analytics de valores, log técnico ou armazenamento local;
- curvas e resultados permanecem apenas na memória da página;
- catálogo global não importa a engine ou o loader.

No build final, a engine ficou isolada em chunk lazy de 25.182 bytes. O nome do
chunk não aparece no manifesto inicial de `/tools`, e o catálogo permanece sem
import da engine ou do loader. A medição não justificou Worker: os limites de 101
amostras, 512 avaliações e 64 iterações por bracket mantiveram a interação
responsiva no smoke desktop/mobile.

## Testes e goldens

Os testes cobrem:

- interpolação por trechos e proibição de extrapolação;
- golden laminar analítico independente, com solução fechada para o ponto;
- carga estática zero, geométrica positiva e pressão equivalente;
- nenhuma e múltiplas interseções;
- validação de curva, duplicatas e eficiência;
- equivalência de `Re`, `f`, `hf` e `hm` com chamada direta à FLU-03;
- efeito de ΣK, diâmetro, rugosidade e viscosidade;
- potência hidráulica e potência de eixo com η conhecida;
- transição FLU-02 sem fator inventado;
- catálogo 39/16, indexação, sitemap, lazy loading, privacidade e conteúdo
  acessível.

O golden principal usa tubo de 0,1 m, 10 m de comprimento, fluido com
`ρ = 1.000 kg/m³` e `μ = 0,1 Pa·s`, e bomba linear de `1 m` em `Q = 0` a
`0 m` em `Q = 0,01 m³/s`. No regime laminar, o valor esperado é calculado no
teste a partir da solução analítica independente, não da engine sob teste.

Resultado consolidado do gate local:

- FLU-04: 15/15;
- família FLU-01/02/03/04: 85/85;
- suíte NXT: 615/615;
- suíte global: 745/745;
- integração: 130/130;
- Quality Gate: 3/3;
- lint, typecheck, Prettier do escopo, security scan, build NXT ON com 148 páginas
  e artifact gate: PASS;
- `npm audit --audit-level=critical`: 0 críticas; 16 altas e 7 moderadas
  transitivas permanecem no baseline e não foram ampliadas neste marco.

## Evoluções deliberadamente futuras

- decidir se compartilhamento de curvas terá contrato explícito e limite de URL;
- importação CSV, bombas em série/paralelo, leis de afinidade e NPSH permanecem
  fora desta versão.

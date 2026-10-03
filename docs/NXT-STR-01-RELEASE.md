# NEXACT Tools v1.1.0 — Release STR-01

Data de homologação pública: 30 de setembro de 2026.

## Identificação

- versão: `NEXACT Tools v1.1.0`;
- tag prevista: `nxt-v1.1.0`, seguindo `nxt-v1.0.0`;
- commit funcional homologado: `21995ef26701bf1514d176357b6c28a0749e32bb`;
- branch canônica: `main`;
- deployment: `dpl_GZ9i5sHPNrDn6TKjkDwugZLuh2gm`;
- projeto Vercel: `nexact/nexact-platform-xhz7`;
- target/status: `production` / `READY`;
- origem do deployment: Git, `main@21995ef26701bf1514d176357b6c28a0749e32bb`;
- URL: <https://nexact.com.br/tools/diagramas-esforco-cortante-momento-fletor>.

O domínio já apontava para o deployment aprovado. Não foi criado deployment
manual ou redundante. O push canônico anterior disparou o fluxo Git/Vercel
estabilizado.

## Feature flag

`NXT_ENABLED` existe no escopo Production como variável sensível. A CLI não
revela seu valor, mas a efetividade positiva foi comprovada em runtime: `/tools`
e STR-01 retornam HTTP 200, metadata permite indexação, robots não bloqueia o
catálogo e o sitemap publica as rotas NXT. Com a flag desligada, o contrato do
servidor retorna 404 e remove as rotas de sitemap/robots.

## Smoke estrutural

### Biapoiada — carga central

Entrada: `L = 4 m`, `P = 10 kN`, `x = 2 m`.

- `RA = 5,00 kN`;
- `RB = 5,00 kN`;
- `Vmax = +5,00 kN` e `Vmin = -5,00 kN`;
- `Mmax = 10,00 kN·m` em `x = 2,00 m`;
- resíduos de força e momento iguais a zero.

O diagrama V apresentou patamares positivo e negativo com salto na carga. O
diagrama M apresentou triângulo sagente, máximo no centro e zeros nos apoios.

### Balanço — carga na extremidade

Entrada: `L = 4 m`, `P = 10 kN`, `x = 4 m`.

- reação vertical no engaste `RA = 10,00 kN`;
- momento externo de reação `MA = +40,00 kN·m`;
- momento interno mínimo `Mmin = -40,00 kN·m` no engaste;
- momento interno nulo na extremidade livre;
- resíduos de força e momento iguais a zero.

### UDL total

Entrada: viga biapoiada, `L = 4 m`, `w = 2 kN/m`.

- `RA = RB = 4,00 kN`;
- `Vmax = +4,00 kN` e `Vmin = -4,00 kN`;
- `Mmax = 4,00 kN·m` em `x = 2,00 m`;
- diagrama V linear e diagrama M parabólico;
- resíduos de força e momento iguais a zero.

A mesma entrada em `400 cm`, `2000 N/m` e resultados em `N` retornou reações de
`4000,00 N` e momento máximo de `4000,00 N·m`, confirmando normalização
dimensional.

## UX e diagramas

- esquema, vínculos, cargas, eixos zero, sinais e valores críticos coerentes;
- desktop sem overflow ou sobreposição;
- mobile 390×844 com `scrollWidth === clientWidth === 390`;
- gráficos preservam largura técnica em regiões com rolagem horizontal local;
- copiar, limpar e reiniciar: PASS;
- compartilhar: Web Share nativa indisponível no navegador headless; fallback
  por clipboard retornou `Link copiado`;
- breadcrumb `Home → NEXACT Tools → Estruturas`: PASS;
- console e erros do navegador: limpos.

## Segurança conceitual

A página pública informa que realiza análise estática simplificada, não
dimensiona a estrutura, não verifica resistência e não substitui projeto
estrutural, aplicação de normas ou responsabilidade técnica profissional. Não
há recomendação de seção estrutural.

## Catálogo, regressão e SEO

- catálogo: 29 ferramentas;
- disponíveis: 6;
- planejadas: 23;
- categoria Estruturas e STR-01 disponíveis;
- as cinco ferramentas v1 retornam HTTP 200;
- CON-01: `1 m = 100,00 cm` em produção;
- Workspace recente/favorito: PASS, persistindo somente slugs e preferências da
  allowlist;
- canonical STR-01: PASS;
- `index, follow`: PASS;
- JSON-LD `WebApplication` / `EngineeringApplication`: PASS;
- breadcrumb visual: PASS;
- sitemap: 12 URLs NXT, incluindo STR-01 e categoria Estruturas;
- ferramenta planejada representativa: `noindex` e ausente do sitemap;
- robots: não bloqueia `/tools` com a flag ativa.

## Privacidade e bundle

O cálculo gerou zero requisições de rede após a limpeza do log do navegador.
Não houve envio de inputs ou resultados a backend/analytics. `sessionStorage`
permaneceu vazio; `localStorage` continha apenas o contrato
`nxt:local-state:v2`, com slug recente/favorito e preferência visual. A engine
permanece lazy-loaded em chunk próprio de 11.424 bytes e não aparece no
manifesto do catálogo ou do shell antes da execução.

## Gates e proteção

- STR-01: 24/24 PASS;
- suíte NXT: 241/241 PASS;
- suíte global: 317/317 PASS;
- Quality Gate do commit funcional: PASS;
- gate de produção NXT: PASS;
- proteção dedicada atualizada para exigir seis ferramentas publicadas,
  componente STR-01, categoria Estruturas, sitemap e robots;
- a proteção não usa contagem histórica de páginas estáticas.

## Limitações aceitas

- uma carga por análise;
- apenas vigas isostáticas biapoiadas ou balanço engastado à esquerda;
- cargas concentradas e distribuídas uniformes totais/parciais;
- sem múltiplos vãos, apoios intermediários, momentos aplicados, carregamentos
  variáveis, deslocamentos, rigidez EI, dimensionamento ou combinações
  normativas;
- Web Share nativa depende do navegador/sistema; clipboard é o fallback.

Não foram identificados P0 ou P1. Expansões funcionais permanecem fora da
release v1.1.0.

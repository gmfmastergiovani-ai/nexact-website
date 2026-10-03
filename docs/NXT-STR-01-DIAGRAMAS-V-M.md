# NXT-STR-01 — Diagramas de esforço cortante e momento fletor

**Status:** implementação concluída em branch, sem deploy ou alteração do fluxo de publicação  
**Rota:** `/tools/diagramas-esforco-cortante-momento-fletor`  
**Acesso:** grátis, anônimo e local no navegador  
**Categoria:** Estruturas

## Resultado

O STR-01 inaugura a família estrutural do NEXACT Tools sem alterar as cinco ferramentas da v1, o Workspace Local ou o gate de produção. A ferramenta resolve reações e funções internas `V(x)`/`M(x)` para vigas isostáticas de um único vão e apresenta diagramas coerentes com os mesmos valores numéricos e sinais usados pela engine.

O catálogo passa de 28 para 29 ferramentas, de sete para oito categorias e de cinco para seis ferramentas publicáveis. As cinco ferramentas da v1 continuam identificadas por `firstWave` e protegidas pelo gate anti-regressão.

## Escopo implementado

| Modelo                         | Carga concentrada | UDL total | UDL parcial |
| ------------------------------ | ----------------- | --------- | ----------- |
| viga biapoiada                 | suportada         | suportada | suportada   |
| balanço com engaste à esquerda | suportada         | suportada | suportada   |

A interface aceita uma carga por análise. A engine usa internamente uma lista de cargas e superposição linear, deixando o modelo preparado para evolução sem expor múltiplas cargas neste marco.

Permanecem fora do escopo: múltiplos vãos, apoios intermediários, pórticos, cargas horizontais, momentos concentrados, cargas triangulares ou trapezoidais, deslocamentos, rigidez `EI`, tensões, estabilidade, dimensionamento, combinações normativas, materiais e análise hiperestática.

## Convenções

As convenções são parte do contrato do solver, do texto metodológico e do SVG:

1. a origem `x = 0` fica na extremidade esquerda, no apoio A ou no engaste;
2. o eixo longitudinal cresce para a direita até `x = L`;
3. magnitudes de cargas verticais informadas pelo usuário são positivas para baixo;
4. reações verticais são positivas para cima;
5. o cortante `V` é positivo quando atua para cima na face esquerda do corte e para baixo na face direita;
6. o momento interno `M` é positivo sagente e negativo hogente;
7. o momento de reação no engaste é positivo anti-horário;
8. o gráfico desenha valores positivos acima e negativos abaixo do eixo, sem correção ou inversão exclusivamente visual;
9. vale `dM/dx = V` nos trechos contínuos; cargas concentradas produzem salto em `V`, mas não em `M`.

Para um balanço sob carga para baixo, o momento de reação externo no engaste é positivo anti-horário e o momento interno junto ao engaste é negativo, preservando equilíbrio e convenção sagente.

## Unidades

| Grandeza          | Entrada/apresentação | Canônico interno |
| ----------------- | -------------------- | ---------------- |
| comprimento       | `mm`, `cm`, `m`      | `m`              |
| força             | `N`, `kN`            | `N`              |
| carga distribuída | `N/m`, `kN/m`        | `N/m`            |
| momento           | `N·m`, `kN·m`        | `N·m`            |

Cada campo possui dimensão própria. A interface não permite usar unidade de força em comprimento ou unidade de momento em carga distribuída. Conversões ocorrem antes da análise; não há arredondamento intermediário. A precisão de zero a oito casas afeta somente a apresentação.

## Arquitetura

```text
Str01Tool (React, cliente)
  └─ load.ts → import("./engine")
       └─ engine.ts (parse → normalize → validate → process → format)
            └─ analysis.ts
                 ├─ modelo estrutural
                 ├─ resultantes e equilíbrio global
                 ├─ reações
                 ├─ V(x) e M(x)
                 ├─ pontos críticos exatos
                 └─ amostragem para apresentação

BeamDiagrams (SVG)
  └─ recebe somente resultado canônico; não resolve esforços
```

O catálogo e a página genérica não importam `engine.ts` ou `analysis.ts`. O componente STR-01 é um chunk dinâmico e a engine entra somente quando o usuário executa o cálculo. Não foi adicionada biblioteca de gráficos.

## Equilíbrio e funções internas

Cada UDL é reduzida a `W = w(b-a)` aplicada em `(a+b)/2` apenas para calcular reações e resíduos globais. Para a viga biapoiada:

```text
R_A + R_B = ΣW
R_B L = Σ(W x̄)
R_A = ΣW - R_B
```

Para o balanço:

```text
R_A = ΣW
M_A = Σ(W x̄)  // reação externa anti-horária positiva
```

As funções internas são avaliadas diretamente pelo corte à esquerda. No balanço, `M(0) = -M_A`. A engine verifica os resíduos de `ΣFy` e `ΣM₀` com tolerância proporcional à escala do modelo e recusa o resultado se a verificação não passar.

Os candidatos a extremos de momento incluem extremidades, posições de cargas, limites de UDL e raízes analíticas de `V` dentro de cada trecho com intensidade constante. O SVG amostra os trechos para desenho, mas os valores críticos não dependem da resolução gráfica.

## Validação e limites

- `L > 0` e `L ≤ 1.000.000 m`;
- posição de carga concentrada em `[0,L]`;
- magnitude concentrada positiva para baixo e limitada a `10¹² N`;
- intensidade UDL positiva para baixo e limitada a `10¹² N/m`;
- UDL parcial com `0 ≤ a < b ≤ L`;
- somente valores finitos em parser decimal pt-BR;
- precisão inteira entre zero e oito;
- tipos de apoio, carga e unidade validados antes do solver.

## UX e acessibilidade

- formulário responsivo com rótulos persistentes, ajuda e erros associados aos campos;
- teclado e foco visível herdados do Tool Framework;
- resultados em texto antes dos gráficos;
- SVG com `title` e `desc` e diagramas em contêineres com rolagem horizontal localizada em zoom elevado;
- valores críticos e reações permanecem acessíveis sem interpretar o desenho;
- copiar, limpar, reiniciar e compartilhar usam o contrato comum;
- o link compartilhado inclui somente parâmetros escalares após ação explícita.

## Privacidade e segurança

O STR-01 não usa backend, `fetch`, upload, banco, `localStorage`, `sessionStorage`, logs ou analytics. O Workspace registra apenas o slug como recente e pode armazenar o favorito já previsto pelo contrato local do NXT. Resultados e diagramas ficam em memória.

## SEO e descoberta

- status `available`, acesso `free-anonymous`, execução `client`;
- canonical derivado pela rota genérica;
- `index,follow` somente com `NXT_ENABLED=true`;
- categoria `/tools/categoria/estruturas` entra no sitemap somente porque possui ferramenta publicável;
- JSON-LD `WebApplication`/`EngineeringApplication` descreve modelos, cargas, reações e diagramas;
- conteúdo metodológico, convenções, limitações e privacidade são renderizáveis sem executar a engine.

## Referências técnicas

- MIT OpenCourseWare, _2.080 Structural Mechanics — Lecture 5_: vigas estaticamente determinadas, continuidade de momento e descontinuidade de cortante em carga concentrada. <https://ocw.mit.edu/courses/2-080j-structural-mechanics-fall-2013/resources/mit2_080jf13_lecture5/>
- NIST SP 811, capítulo 4: newton, newton metro e unidades SI derivadas. <https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-4-two-classes-si-units-and-si-prefixes>
- Engineering Statics, seções 8.2 e 8.4: convenção de esforço interno e definição dos diagramas. <https://engineeringstatics.org/VM_sign_convention.html>

## Gates

- casos analíticos de carga central, excêntrica, UDL total e parcial;
- ambos os vínculos;
- reações, sinais, saltos de `V`, continuidade de `M`, extremos e resíduos;
- conversões de todas as unidades suportadas;
- entradas inválidas e limites;
- share escalar, conteúdo, structured data, privacidade e lazy loading;
- catálogo, metadata, canonical, sitemap e robots;
- regressão da primeira onda e gate de produção;
- lint, typecheck, Prettier, suíte NXT, suíte global e build.

### Evidências de fechamento

- testes próprios STR-01: 24/24 PASS em dois arquivos;
- suíte NXT: 241/241 PASS em 20 arquivos;
- suíte global: 317/317 PASS em 32 arquivos;
- lint e typecheck: PASS;
- Prettier do escopo alterado: PASS;
- build de produção com `NXT_ENABLED=true`: PASS, 143 páginas estáticas geradas;
- gate de build NXT com `NXT_ENABLED=true`: PASS, três rotas compiladas verificadas;
- engine estrutural: chunk assíncrono isolado de 11.424 bytes, ausente do manifesto do catálogo;
- smoke desktop e mobile: PASS, sem erro de console e sem overflow global; os gráficos usam rolagem horizontal localizada quando necessário;
- o `format:check` integral mantém a falha de baseline anterior por arquivos não relacionados fora do padrão atual; nenhum arquivo alterado por este marco falha no formatador.

## Integração canônica — NXT-STR-01-I1

O preflight de 30 de setembro de 2026 encontrou `origin/main` em `9d8d3a6`,
exatamente o pai de `df01165`. Os commits `3de4c80` (release NXT v1) e
`e4a1ccb` (proteção contra regressão em produção) são ancestrais de
`origin/main`; Build 73, 3D, Topography e as alterações canônicas posteriores
também já pertencem a essa linha. A estratégia de integração é, portanto,
fast-forward, sem rebase destrutivo, force push ou descarte de trabalho válido.

### Evidência da contagem 143 × 144

- o commit histórico `3de4c80`, reconstruído com Next.js 16.3.3 e
  `NXT_ENABLED=true`, gera atualmente `143/143` páginas;
- o `origin/main` anterior ao STR-01 (`9d8d3a6`) também gera `143/143`;
- entre esses dois commits não existe alteração em `src/app`;
- os dois builds apresentam 171 entradas idênticas em
  `app-paths-manifest.json` e 59 rotas idênticas em
  `prerender-manifest.json`;
- nenhuma rota pública deixou de ser compilada; as cinco ferramentas v1,
  catálogo, categorias, Workspace, sitemap e robots continuam presentes.

Assim, a menção histórica a 144 páginas não corresponde a uma diferença
reproduzível no conteúdo versionado e não indica rota perdida. O baseline
canônico reproduzível anterior ao STR-01 já é 143; não foi criada rota
artificial para alterar a contagem.

## Riscos e expansões

- P0/P1 conhecidos: nenhum após os gates automatizados.
- A ferramenta é uma verificação preliminar, não um dimensionador normativo.
- A interface expõe uma carga por vez; múltiplas cargas são expansão funcional.
- Momentos concentrados, cargas variáveis, múltiplos vãos, deslocamentos e dimensionamento pertencem a marcos futuros com novos casos de ouro.
- A publicação exige o fluxo estabilizado já existente; esta implementação não executa deploy, tag, release ou alteração de variável de produção.

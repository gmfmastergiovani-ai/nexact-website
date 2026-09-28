# NXT-01 — Foundation e arquitetura de informação

**Status:** implementação concluída; homologação global bloqueada por um teste não NXT preexistente  
**Data:** 27 de setembro de 2026  
**Escopo:** fundação navegável, sem engines e sem publicação

## Decisões aplicadas

- nome público `NEXACT Tools`, sigla `NXT` e canonical `/tools`;
- domínio no monólito modular existente;
- `NXT_ENABLED` server-side, desligada por padrão, conforme [ADR-NXT-001](adr/ADR-NXT-001-MODULO-E-FEATURE-FLAG.md);
- catálogo próprio; nenhuma ferramenta é cadastrada como `App`;
- páginas `force-dynamic` para a decisão da flag ocorrer no runtime do servidor;
- todas as 28 ferramentas permanecem `noindex`; nenhuma tem status `available`;
- analytics definido por contrato e mantido desligado.

## Estrutura efetivamente criada

```text
src/app/tools/
├── page.tsx
├── [toolSlug]/page.tsx
└── categoria/[categoria]/page.tsx
src/modules/tools/
├── catalog/
├── framework/
├── tools/README.md
└── integrations/README.md
tests/tools/nxt-foundation.test.ts
```

O ajuste em relação à sugestão do NXT-00 é manter componentes específicos do catálogo dentro de `src/modules/tools/catalog`, em vez de criar componentes globais. Isso preserva coesão e evita aumentar a API pública de `src/components` antes de existir reutilização comprovada.

## Contrato do catálogo

Cada item valida:

- `id` e `slug` com formato e unicidade;
- nome, resumo, categoria e tags;
- status `available`, `coming-soon` ou `planned`;
- acesso `free-anonymous`, `free-account-benefit` ou `pro-capability`;
- execução `client`, `hybrid` ou `server`;
- título, descrição e indexabilidade SEO;
- chave de feature flag futura e participação na primeira onda.

O registro possui 28 itens. CAL-01, CON-01, CAD-01, TOP-01 e TOP-04 usam `coming-soon` e recebem shell estrutural. Os demais usam `planned`. Não existem imports de engine no registro.

## Rotas e comportamento

- `/tools`: catálogo, busca local, filtro de status e categorias;
- `/tools/categoria/[categoria]`: catálogo contextual de uma das sete categorias;
- `/tools/[toolSlug]`: shell informativo, sem controles que simulem execução;
- flag desligada ou parâmetro desconhecido: `notFound()`;
- navegação principal só inclui Tools quando a flag está ligada.

Cards usam “Em breve” ou “Planejada” e levam a páginas de escopo/preparação. Não há botão “calcular”, “processar”, upload ou resultado fictício. Favoritos e recentes não foram implementados; o limite do framework está reservado para NXT-02.

## SEO e indexação

- canonical definido para catálogo, categoria e ferramenta;
- metadata server-side e `PageSchema` coerente com conteúdo visível;
- todos os itens do NXT-01 têm `indexable: false` e metadata `robots.index=false`;
- sitemap só adicionará `/tools`, categorias e ferramentas quando houver ao menos ferramenta simultaneamente `available` e `indexable`;
- robots bloqueia `/tools` enquanto esse mesmo gate não for satisfeito;
- não há schema `SoftwareApplication` para shells não funcionais.

## Analytics e privacidade

`src/modules/tools/framework/analytics.ts` define allowlist de eventos estruturais e coleta desligada (`collectionEnabled: false`). São proibidas chaves para input/output, valores, coordenadas, arquivos, nomes de arquivo, resultados e conteúdo bruto. O contrato não envia eventos; ativação depende de infraestrutura durável, consentimento e novo gate.

## Budgets e gates

| Gate                | Regra NXT-01                                                                                 |
| ------------------- | -------------------------------------------------------------------------------------------- |
| Bundle global       | nenhum parser, engine, Three.js, PROJ ou biblioteca de arquivo nas rotas/catálogo            |
| Carregamento futuro | engines e parsers somente por fronteira lazy/dynamic da ferramenta                           |
| Renderização        | título, descrição, status e conteúdo útil são Server Components/HTML                         |
| Navegação           | entrada `/tools` é derivada no servidor e não aparece com flag desligada                     |
| Responsividade      | grids 1/2/3 colunas; filtros empilham no mobile; categorias têm scroll horizontal            |
| Acessibilidade      | labels, landmarks, breadcrumb, `aria-current`, `aria-live`, foco visível e controles nativos |
| Zoom 200%           | sem largura fixa de conteúdo; cards e painéis refluem; tabelas não existem nesta fase        |
| Indexação           | zero item disponível/indexável até onda funcional aprovada                                   |
| Privacidade         | coleta desligada; payload técnico proibido por contrato                                      |

## Resultado dos testes e gates

| Verificação                                         | Resultado                                                                            |
| --------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `npx vitest run tests/tools/nxt-foundation.test.ts` | PASS — 11/11                                                                         |
| `npm run lint`                                      | PASS                                                                                 |
| `npm run typecheck`                                 | PASS                                                                                 |
| `npm run build` com `NXT_ENABLED=true`              | PASS — três famílias de rota NXT dinâmicas confirmadas                               |
| Prettier no escopo alterado                         | PASS                                                                                 |
| Scan de `.next-r2` por parsers/engines proibidos    | PASS — nenhum achado                                                                 |
| Browser desktop                                     | PASS — 28 cards, busca/filtro, canonical, `noindex`, sem overflow ou erro de console |
| Browser mobile 390×844                              | PASS — menu móvel, 28 cards, categoria e shell sem overflow ou erro de console       |
| Suíte completa `npm test -- --run`                  | BLOCKED — 425 passaram, 34 pulados e 1 falhou fora do NXT                            |

A falha global está em `tests/integration/beyond-discovery-account.test.ts`, caso “legacy entitlement is explicit and fails closed outside isolated database”. O teste esperava `legacyTestEntitlement()` igual a `true` e recebeu `false`. NXT não altera nem importa esse domínio; os arquivos Beyond Discovery já estavam modificados/não rastreados no worktree e foram preservados. Pela restrição do marco, essa falha não foi corrigida.

Consequentemente, todos os gates específicos e regressões diretamente afetadas pelo NXT estão verdes, mas o critério literal de baseline global verde impede declarar NXT-01 integralmente homologado até o proprietário do trabalho Beyond Discovery resolver ou reclassificar esse teste.

## Divergências do NXT-00

1. A flag pública usa configuração server-side local em vez do remote config autenticado; motivo registrado no ADR.
2. Favoritos/recentes não possuem placeholder visual nem storage no NXT-01; apenas os limites de módulo permanecem preparados, evitando antecipar NXT-02.
3. Nenhuma rota NXT entra no sitemap nesta fundação, mesmo com a flag ligada, pois nenhuma ferramenta está publicada.
4. Não foi criada migration, persistência, API NXT, autenticação ou parser.

## Entrada recomendada em NXT-02

NXT-02 deve implementar apenas o Tool Framework comum e validá-lo com fixtures não produtivas nos perfis escalar, tabela e arquivo. Engines das cinco ferramentas continuam para as ondas NXT-03A/B/C. Antes de NXT-03C, parser e licença DXF precisam de decisão própria.

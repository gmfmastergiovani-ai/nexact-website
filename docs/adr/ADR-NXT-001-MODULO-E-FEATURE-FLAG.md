# ADR-NXT-001 — Módulo NXT e autoridade de feature flags

**Status:** aceito  
**Data:** 27 de setembro de 2026  
**Decisores:** NXT-01

## Contexto

O NEXACT Tools precisa entrar em `/tools` como produto único, sem expor a fundação antes do momento autorizado. O repositório possui dois mecanismos relacionados:

1. `src/server/config/feature-flags.ts`, configuração local server-side usada pela plataforma;
2. feature flags e remote config persistidos no catálogo central e resolvidos por `/api/v1/runtime-config`.

O endpoint remoto atual exige NEXACT ID, resolve um produto cadastrado em `App` e deriva contexto de licença. Isso é adequado a consumidores autenticados, como produtos do ecossistema, mas incompatível com o requisito do NXT de catálogo público local-first sem login. Usar os dois mecanismos simultaneamente também criaria precedência ambígua.

## Decisão

O NXT permanece dentro do monólito modular Next.js e usa `src/modules/tools` como limite de domínio. Rotas ficam em `src/app/tools` e apenas compõem o módulo.

A **única fonte de verdade do runtime público no NXT-01** é `getRuntimeFeatureFlags()` em `src/server/config/feature-flags.ts`. A flag `nexactTools` é derivada exclusivamente de `NXT_ENABLED`, é lida somente no servidor e tem default seguro `false`.

Todos os consumidores — rotas, navegação, sitemap e robots — usam `isNexactToolsEnabled()`. Não existe flag paralela `NEXT_PUBLIC_*`, chamada client-side, fallback remoto ou cadastro de cada ferramenta como `App`.

O remote config existente não é removido. Uma futura migração só poderá ocorrer por novo ADR e deverá substituir o adaptador local como autoridade, não formar uma segunda camada de decisão. Esse adaptador futuro precisará suportar leitura pública segura sem exigir conta e manter comportamento fail-closed.

## Consequências

### Positivas

- acesso anônimo não depende de identidade, banco ou catálogo comercial;
- desligado por padrão e sem exposição da variável ao bundle cliente;
- decisão uniforme em navegação, rotas e crawlers;
- ativação por ambiente sem alterar o registro de ferramentas;
- preserva o remote config para seu caso autenticado atual.

### Custos e limites

- mudança de `NXT_ENABLED` depende da atualização do ambiente/processo da aplicação;
- não há rollout percentual no NXT-01;
- flags individuais registradas em cada ferramenta são metadados para evolução, não toggles operacionais ativos;
- a API `/api/v1/settings` passa a refletir `nexactTools` no snapshot server-side, sem tornar a variável pública por nome.

## Alternativas rejeitadas

- **Remote config atual:** exige autenticação e `App`, violando decisões aprovadas.
- **`NEXT_PUBLIC_NXT_ENABLED`:** expõe configuração no cliente e pode divergir do servidor/sitemap.
- **Constante hardcoded:** exigiria mudança de código para ativar e não representa runtime por ambiente.
- **Uma flag por ferramenta no ambiente:** complexidade sem benefício enquanto nenhuma ferramenta está publicada.

## Verificação

- testes cobrem default `false`, valores aceitos, navegação e política de crawling;
- rotas chamam a mesma função server-side;
- `NXT_ENABLED=false` está documentado em `.env.example`;
- nenhuma dependência do remote config foi adicionada ao módulo NXT.

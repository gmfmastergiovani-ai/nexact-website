# NXT-INC-01 — Regressão de produção

## Causa raiz

O NEXACT Tools v1.0.0 foi publicado a partir do commit homologado
`aab2068aacfcca3f4e60bf6e53e68bf072df0c5c`, mantido somente na branch
`codex/nxt-v1-release`. A branch canônica de produção `main` avançou sem esse
commit. Deploys normais posteriores de `main` substituíram os aliases públicos
por artefatos que não continham `src/app/tools`, fazendo `/tools` retornar 404
apesar de `NXT_ENABLED=true` continuar configurado em Production.

O deployment observado durante o incidente foi
`dpl_5Yr2jqg7BpH25M7C2rWP2F1t6Ye1`, associado ao artefato de `main` sem NXT.

## Correção

O commit homologado do NXT foi reaplicado sobre o HEAD canônico de `main`
(`938e43e`), preservando os releases posteriores de NexactCAD Build 73, Topo e
3D. A correção é publicada pelo fluxo normal de Production com
`NXT_ENABLED=true`; não depende da promoção recorrente de um deployment antigo.

O artefato integrado foi publicado diretamente em Production como
`dpl_Ac8gYh22ZxUMtUN7GLReQvUU7TXe`, restaurando os aliases públicos. Os commits
locais da integração são `3de4c80` (NXT sobre o HEAD canônico) e `dbbb353`
(prevenção e RCA).

No encerramento técnico desta execução, o push para `main` permanecia bloqueado
porque a credencial GitHub ativa (`GMF91`) não possui acesso ao repositório
canônico `gmfmastergiovani-ai/nexact-platform`, e a credencial persistida do
owner canônico não estava disponível ao GitHub CLI. Até o fast-forward remoto
ser concluído, a restauração pública está válida, mas um novo deployment Git de
`main` ainda pode substituir o artefato.

## Prevenção

- `tests/tools/nxt-production-regression.test.ts` exige catálogo, cinco
  ferramentas v1, página `/tools` renderizável com a flag ligada, sitemap e
  robots coerentes.
- `scripts/nxt-production-build-gate.mjs` exige `NXT_ENABLED=true` e confirma
  as rotas `/tools`, `/tools/[toolSlug]` e `/tools/categoria/[categoria]` no
  manifesto e no artefato compilado do Next.
- `.github/workflows/quality.yml` executa ambos os gates e o build de `main` com
  `NXT_ENABLED=true`. Um deploy normal que remova NXT passa a falhar antes da
  publicação.

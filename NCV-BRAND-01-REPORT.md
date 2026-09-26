# NCV-BRAND-01 — Website display branding

2026-09-26. Baseline `15bb26053297a079505eed7eecff00f746e60dfc`; branch local `codex/ncv-brand-01-display`.

## Alterações e classificação

- A: `src/data/vectorizer-download.ts` separa `formalName` e `displayName`, preservando `name` formal para consumidores existentes; `src/data/downloads.ts` oferece `displayName` opcional.
- A: `src/components/downloads/DownloadProductCard.tsx` usa nome curto com fallback para outros produtos. `src/app/downloads/nexactcad-vectorizer/page.tsx` usa “NexactCAD Vec” no H1 e breadcrumb.
- B: metadata, OpenGraph e schema mantêm “NexactCAD Vectorizer”, agora referenciado por `formalName`. Descrição, guias e documentação formal preservados.
- C: rotas, tags/releases, asset filename, hash SHA-256, versão/build, API, DB, schemas, entitlement e demais produtos inalterados. Nenhum rename global.
- Testes: `tests/integration/vectorizer-download.test.ts` verifica nome curto, formal, card/H1 e identidade/hash/URL do instalador existentes.
- Este relatório completa os seis arquivos alterados.

## Validação

75 testes PASS, lint PASS, typecheck PASS, build PASS (143 páginas), diff-check PASS. Testes renderizam card e página em HTML e verificam redirect canônico e falhas de download. Não foi alegado smoke visual de navegador. Skills Next.js e React orientaram separação metadata/display e revisão sem alterações de comportamento.

## Limites

Sem deploy, push, tag ou novo instalador. A marca pública permanece inalterada até distribuição autorizada. O download ainda aponta para os mesmos bytes históricos; não se anuncia um binário novo. Futura troca de marca modifica somente constantes de branding, sem derivar rotas/IDs a partir delas. NMP é tratado no relatório Desktop, sem alteração de registries neste repositório.

NEXACTCAD_VEC_DISPLAY_BRANDING_APPLIED

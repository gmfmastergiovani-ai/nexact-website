# NXT-PUB-02 — Deploy controlado e release v1.0.0

**Data:** 28 de setembro de 2026  
**Status:** `NXT_V1_RELEASED_DEVELOPMENT_COMPLETE`  
**Progresso da v1 inicial:** 100%  
**Produto:** NEXACT Tools v1.0.0  
**Commit:** `aab2068aacfcca3f4e60bf6e53e68bf072df0c5c`  
**Deployment:** `dpl_J3x82tSUd9UtaeadFXJoy3J2nrp2`  
**URL:** https://nexact.com.br/tools  
**Flag:** `NXT_ENABLED=true` em Production  
**Tag:** `nxt-v1.0.0`  
**Release:** https://github.com/gmfmastergiovani-ai/nexact-platform/releases/tag/nxt-v1.0.0

## Preflight e rollback

O artefato foi isolado em `codex/nxt-v1-release` a partir de `origin/main` (`15bb26053297a079505eed7eecff00f746e60dfc`). Nenhuma alteração Beyond Discovery entrou no commit. O build local e remoto usou Next.js 16.3.3. O deployment anterior preservado para rollback é `dpl_Dpqqs1KZ6g5TqzfaLQha5v4xbYdy`.

## Smoke público

- catálogo: 28 ferramentas, exatamente cinco disponíveis e 23 planejadas;
- Workspace: favorito e schema local allowlisted em `nxt:local-state:v2`;
- CON-01: 12,5 m → 1250,00 cm;
- CAL-01: H=4 m e V=3 m → L=5 m;
- TOP-01: direta e inversa entre (1000, 2000) e (1100, 2000), 100 m, azimute 90°;
- TOP-04: fixture PNEZD `;`/decimal `,`, dois pontos válidos, preview e exportação confirmada;
- CAD-01: DXF ASCII AC1032, três entidades, dois layers, um bloco e diagnósticos esperados;
- mobile: catálogo e cinco ferramentas sem overflow global ou overlay;
- console/runtime: nenhum erro encontrado; logs Vercel sem erro no período;
- privacidade: TOP-04 e CAD-01 solicitaram somente chunks lazy; nenhum arquivo, nome, coordenada, conteúdo ou resultado foi enviado a backend/analytics.

## SEO público

As seis páginas responderam 200, com canonical, `index, follow` e JSON-LD. O sitemap contém dez URLs NXT: catálogo, quatro categorias publicáveis e cinco ferramentas. Nenhuma rota `coming-soon` está indexada. `robots.txt` permite `/tools`.

## Estado final

P0/P1: nenhum. Os P2 aceitos permanecem no backlog: dependências transitivas, observabilidade privacy-safe, auditoria colorimétrica, matriz formal de navegadores e ampliação de corpus. Integrações NexactCAD permanecem pós-release. Não foi iniciada nenhuma nova funcionalidade ou NXT-05.

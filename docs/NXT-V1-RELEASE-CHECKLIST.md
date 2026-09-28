# NEXACT Tools v1.0.0 — Checklist de Release

**Estado:** release `nxt-v1.0.0` publicada após smoke público aprovado  
**Gate de origem:** `NXT_READY_FOR_PUBLICATION`  
**Deployment:** `dpl_J3x82tSUd9UtaeadFXJoy3J2nrp2`  
**Commit:** `aab2068aacfcca3f4e60bf6e53e68bf072df0c5c`  
**Feature flag:** `NXT_ENABLED=true` em produção; desligada por padrão no código  
**Release:** https://github.com/gmfmastergiovani-ai/nexact-platform/releases/tag/nxt-v1.0.0

## Escopo do RC

- CON-01 — Conversor de unidades de engenharia;
- CAL-01 — Inclinação, rampa e desnível;
- TOP-01 — COGO direta e inversa;
- TOP-04 — Normalizador de pontos CSV/TXT;
- CAD-01 — Inspetor DXF;
- Workspace Local — favoritos, recentes e preferências locais permitidas.

As cinco ferramentas são gratuitas, anônimas e client-side. Este RC não inclui novas ferramentas, autenticação obrigatória, sincronização em conta, integração NexactCAD, ampliação dos formatos CSV/DXF ou NXT-05.

## Checklist antes da ativação

- [x] Aprovação explícita para deploy/ativação recebida.
- [x] Revisar o diff e confirmar que não há mudança alheia ao NXT no artefato.
- [x] Confirmar lint, typecheck, Prettier do escopo, suíte NXT e build verdes no commit candidato.
- [x] Confirmar zero P0/P1 aberto no `NXT-PUB-01-READINESS.md`.
- [x] Confirmar audit de produção sem vulnerabilidade crítica.
- [x] Confirmar que engines e parsers continuam lazy e ausentes do bundle do catálogo.
- [x] Confirmar que analytics NXT continua desligado e retenção configurada como zero.
- [x] Confirmar que nenhum arquivo, nome, coordenada ou resultado técnico entra em URL, log, storage indevido ou backend.
- [x] Confirmar canonical, metadata, JSON-LD, robots e sitemap do ambiente candidato.
- [x] Configurar `NXT_ENABLED=true` somente no ambiente autorizado de build e runtime.

## Segurança e privacidade

- Next.js e `eslint-config-next`: 16.3.3 ou patch posterior aprovado.
- TOP-04: limites de arquivo/linhas/campos/tempo, UTF-8, mapeamento conservador e mitigação de fórmula.
- CAD-01: limites de arquivo/grupos/entidades/layers/blocos/tempo e rejeição de DXF binário/malformado.
- Processamento técnico local; nenhuma transmissão de arquivos ou coordenadas.
- Workspace persiste somente slugs, timestamps e preferências allowlisted em `nxt:local-state:v2`.
- Compartilhamento exclui conteúdo técnico bruto.

## SEO e publicação

- [x] Com a flag ativa, `/tools`, categorias publicáveis e cinco ferramentas retornam conteúdo e canonical corretos.
- [x] Somente as cinco ferramentas `available` são indexáveis.
- [x] As outras 23 ferramentas permanecem indisponíveis e não indexáveis.
- [x] Sitemap contém somente rotas NXT publicáveis.
- [x] Nenhuma fixture, rota interna ou ferramenta futura está indexável.
- [x] Com a flag inativa, navegação omite NXT, rotas retornam not found, sitemap omite NXT e robots bloqueia `/tools` (gate automatizado pré-deploy).

## Limitações conhecidas aceitas

- versões exatas de Chrome e Edge não foram coletadas na homologação humana; os fluxos funcionais e zoom nativo 200% passaram em ambos;
- dependências transitivas Prisma e advisory moderado do Next.js permanecem P2 compartilhado, sem caminho de uso pelo NXT local-first demonstrado;
- analytics/observabilidade client-side permanecem desligados até contrato durável de consentimento, retenção e payload;
- auditoria colorimétrica automatizada e matriz formal ampliada de navegadores permanecem P2;
- o subset DXF e os formatos CSV/TXT permanecem deliberadamente limitados à versão homologada.

## Ativação controlada

1. gerar build limpo a partir do commit candidato;
2. executar os gates automatizados do RC;
3. configurar `NXT_ENABLED=true` no ambiente autorizado;
4. executar deploy somente após autorização explícita;
5. não criar tag ou release final antes do smoke pós-deploy;
6. registrar ambiente, commit, horário, executor e resultado sem payload técnico de usuário.

## Smoke pós-deploy

- [x] `/tools` abre, busca e filtra as 28 entradas, mostrando exatamente cinco disponíveis.
- [x] CON-01 converte, inverte, aplica precisão e compartilha.
- [x] CAL-01 calcula modos principais, sinais e precisão.
- [x] TOP-01 executa direta, inversa, DMS e quadrantes.
- [x] TOP-04 aceita texto e arquivo, exige confirmação ambígua, normaliza, mostra preview e exporta.
- [x] CAD-01 aceita DXF válido, mostra entidades/layers/blocos, trata arquivo inválido e reinicia.
- [x] Workspace registra favoritos/recentes e pode ser limpo localmente.
- [x] Teclado, foco, mobile e zoom 200% permanecem utilizáveis.
- [x] Console e rede não mostram erros nem transmissão de dados técnicos.
- [x] Canonical, robots, sitemap e JSON-LD correspondem à flag ativa.

## Rollback

1. configurar `NXT_ENABLED=false` no ambiente afetado;
2. reconstruir e republicar conforme o processo autorizado;
3. confirmar remoção da navegação, not found nas rotas, exclusão do sitemap e bloqueio em robots;
4. não apagar `localStorage` do usuário; o estado allowlisted pode permanecer para reativação;
5. registrar causa, impacto e evidências sem arquivos, coordenadas ou resultados técnicos.

## Critério de promoção

O smoke público do deployment indicado passou sem P0/P1. A tag e a release `nxt-v1.0.0` podem ser criadas no commit registrado. NXT-05 continua fora de escopo.

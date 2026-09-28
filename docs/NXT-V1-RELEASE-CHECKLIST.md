# NEXACT Tools v1.0.0-rc.1 — Checklist de Release

**Estado:** release candidate preparado; não publicado  
**Gate de origem:** `NXT_READY_FOR_PUBLICATION`  
**Feature flag:** `NXT_ENABLED`, desligada por padrão

## Escopo do RC

- CON-01 — Conversor de unidades de engenharia;
- CAL-01 — Inclinação, rampa e desnível;
- TOP-01 — COGO direta e inversa;
- TOP-04 — Normalizador de pontos CSV/TXT;
- CAD-01 — Inspetor DXF;
- Workspace Local — favoritos, recentes e preferências locais permitidas.

As cinco ferramentas são gratuitas, anônimas e client-side. Este RC não inclui novas ferramentas, autenticação obrigatória, sincronização em conta, integração NexactCAD, ampliação dos formatos CSV/DXF ou NXT-05.

## Checklist antes da ativação

- [ ] Aprovação explícita para deploy/ativação recebida.
- [ ] Revisar o diff e confirmar que não há mudança alheia ao NXT no artefato.
- [ ] Confirmar lint, typecheck, Prettier do escopo, suíte NXT e build verdes no commit candidato.
- [ ] Confirmar zero P0/P1 aberto no `NXT-PUB-01-READINESS.md`.
- [ ] Confirmar audit de produção sem vulnerabilidade crítica.
- [ ] Confirmar que engines e parsers continuam lazy e ausentes do bundle do catálogo.
- [ ] Confirmar que analytics NXT continua desligado e retenção configurada como zero.
- [ ] Confirmar que nenhum arquivo, nome, coordenada ou resultado técnico entra em URL, log, storage indevido ou backend.
- [ ] Confirmar canonical, metadata, JSON-LD, robots e sitemap do ambiente candidato.
- [ ] Configurar `NXT_ENABLED=true` somente no ambiente autorizado de build e runtime.

## Segurança e privacidade

- Next.js e `eslint-config-next`: 16.3.3 ou patch posterior aprovado.
- TOP-04: limites de arquivo/linhas/campos/tempo, UTF-8, mapeamento conservador e mitigação de fórmula.
- CAD-01: limites de arquivo/grupos/entidades/layers/blocos/tempo e rejeição de DXF binário/malformado.
- Processamento técnico local; nenhuma transmissão de arquivos ou coordenadas.
- Workspace persiste somente slugs, timestamps e preferências allowlisted em `nxt:local-state:v2`.
- Compartilhamento exclui conteúdo técnico bruto.

## SEO e publicação

- [ ] Com a flag ativa, `/tools`, categorias publicáveis e cinco ferramentas retornam conteúdo e canonical corretos.
- [ ] Somente as cinco ferramentas `available` são indexáveis.
- [ ] As outras 23 ferramentas permanecem indisponíveis e não indexáveis.
- [ ] Sitemap contém somente rotas NXT publicáveis.
- [ ] Nenhuma fixture, rota interna ou ferramenta futura está indexável.
- [ ] Com a flag inativa, navegação omite NXT, rotas retornam not found, sitemap omite NXT e robots bloqueia `/tools`.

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

- [ ] `/tools` abre, busca e filtra as 28 entradas, mostrando exatamente cinco disponíveis.
- [ ] CON-01 converte, inverte, aplica precisão e compartilha.
- [ ] CAL-01 calcula modos principais, sinais e precisão.
- [ ] TOP-01 executa direta, inversa, DMS e quadrantes.
- [ ] TOP-04 aceita texto e arquivo, exige confirmação ambígua, normaliza, mostra preview e exporta.
- [ ] CAD-01 aceita DXF válido, mostra entidades/layers/blocos, trata arquivo inválido e reinicia.
- [ ] Workspace registra favoritos/recentes e pode ser limpo localmente.
- [ ] Teclado, foco, mobile e zoom 200% permanecem utilizáveis.
- [ ] Console e rede não mostram erros nem transmissão de dados técnicos.
- [ ] Canonical, robots, sitemap e JSON-LD correspondem à flag ativa.

## Rollback

1. configurar `NXT_ENABLED=false` no ambiente afetado;
2. reconstruir e republicar conforme o processo autorizado;
3. confirmar remoção da navegação, not found nas rotas, exclusão do sitemap e bloqueio em robots;
4. não apagar `localStorage` do usuário; o estado allowlisted pode permanecer para reativação;
5. registrar causa, impacto e evidências sem arquivos, coordenadas ou resultados técnicos.

## Critério de promoção

Promover `v1.0.0-rc.1` somente se todos os itens obrigatórios e o smoke pós-deploy passarem sem P0/P1. Falha real exige rollback, classificação e nova RC. Este documento não autoriza deploy, tag, release final, ativação em produção ou NXT-05.

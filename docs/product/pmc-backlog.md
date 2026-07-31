# Backlog Oficial do PMC — Plataforma NEXACT

Atualizado em 2026-07-31. Estados dos épicos devem corresponder ao Roadmap Executivo.

## NEX-PLAT-01 — Concluído

- NEX-PLAT-01.1 — consolidar princípios, contexto, camadas e evolução — Concluído
- NEX-PLAT-01.2 — definir módulos, serviços e regras de dependência — Concluído
- NEX-PLAT-01.3 — modelar dados e política de migrações — Concluído
- NEX-PLAT-01.4 — padronizar REST, eventos, erros, paginação e rate limiting — Concluído
- NEX-PLAT-01.5 — definir segurança, privacidade e auditoria — Concluído
- NEX-PLAT-01.6 — definir infraestrutura, DevOps, observabilidade e recuperação — Concluído
- NEX-PLAT-01.7 — sincronizar documentação, roadmap, backlog e validações — Concluído

## NEX-PLAT-02 — Planejado

- selecionar stack por ADR com prova de conceito;
- estruturar monorepo/módulos e testes arquiteturais;
- provisionar Development, Testing, Staging e Production por IaC;
- implementar banco/migrações, outbox, cache, fila e object storage;
- implementar APIs fundamentais e OpenAPI completo;
- criar CI/CD, secrets, backup/restore e smoke tests;
- medir baseline de desempenho e segurança.

## NEX-PLAT-03 — Planejado

- cadastro/verificação/recuperação anti-enumeração;
- login, token rotation/reuse detection, logout e revogação;
- perfil, consentimentos e preferências;
- dispositivos com minimização de fingerprint;
- entitlements/licenças por produto/plano;
- MFA WebAuthn/TOTP e autenticação recente;
- integração contratual com NexactCAD e Website.

## NEX-PLAT-04 — Planejado

- contratos API-first administrativos;
- papéis como bundles de permissões granulares;
- dashboard agregado com frescura de dados;
- usuários, produtos, licenças, dispositivos, sessões e feedbacks;
- versões/downloads e integração futura com Distribution;
- ações críticas, justificativa e auditoria append-only;
- ScrollableContainer, acessibilidade e matriz de DPI/resolução.

## NEX-PLAT-05 — Preparado

- especificado: fronteiras, workflow, canais e política de publicação imutável;
- especificado: modelo de releases, artefatos, notas, compatibilidade e downloads;
- especificado: contratos REST e JSON Schema do manifesto;
- especificado: controles de SHA-256, assinatura KMS, links temporários e CDN;
- pendente de 02–04: serviço, banco/migrações, storage/scan, assinatura real e Admin;
- pendente de 02–04: testes funcionais, segurança, responsividade e deploy.

## NEX-PLAT-06 — Preparado

- especificado: arquitetura OpenTelemetry para logs, métricas e traces;
- especificado: Health Center, severidades, SLO/burn rate e políticas de alerta;
- especificado: contratos REST protegidos e modelo do plano de controle;
- preparado: collector e regras iniciais de alerta versionados;
- pendente de 02–05: backends, instrumentação, dashboards e notification/on-call;
- pendente de 02–05: testes de falha, tracing ponta a ponta, responsividade e deploy.

## NEX-PLAT-07 — Planejado

- manifesto de elegibilidade;
- updates completos e incrementais;
- verificação antes/depois da instalação;
- rollout gradual, kill switch e rollback;
- compatibilidade e versões mínimas.

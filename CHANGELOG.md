# Changelog

## 2026-08-10 — Correções NEX-PLAT-02

- Smoke local passou a aguardar startup por deadline e relatar saída prematura do processo.
- Smoke PostgreSQL completo adicionado ao CI para jornadas REST e autenticação.
- Auditoria persistente adicionada a cadastro, login, refresh e logout.
- JWT passou a exigir `kid` esperado e Base64URL canônico em header, payload e assinatura.
- Login recebeu verificação Argon2 de custo equivalente para contas inexistentes e bloqueio distribuído por HMAC do identificador.
- Feedback passou a aplicar idempotência atômica, detectar conflito de payload e persistir a versão do cliente.
- Readiness/startup agora exigem a última migração conhecida, não apenas uma conexão aberta.
- OpenAPI, DBML, validadores e documentação foram sincronizados com as correções.

## 2026-08-08 — NEX-PLAT-02 (fundação executável)

- Stack Node.js/TypeScript/NestJS/Fastify/PostgreSQL registrada nas ADR-008 e ADR-009.
- API modular com configuração fail-fast, RFC 9457, rate limiting e headers seguros.
- Cadastro, login, refresh rotation, logout, usuário atual, produtos, feedback e health/readiness implementados.
- Argon2id com pepper, JWT EdDSA e refresh tokens opacos armazenados apenas por hash.
- Migração PostgreSQL inicial, runner com checksum/advisory lock, Docker/Compose e CI adicionados.
- Testes unitários de configuração, tokens e senhas adicionados.
- Dependências de produção auditadas e `find-my-way` fixado em 9.7.0 para eliminar GHSA-c96f-x56v-gq3h.

Todas as alterações relevantes da Plataforma NEXACT serão registradas aqui.

## [Unreleased]

### Added

- NEX-PLAT-07 — arquitetura, OpenAPI, DBML e schema do NEXACT Update Center.
- ADR-007 consolidando ownership entre Update Center e Distribution Center.
- NEX-PLAT-H01 — relatório e validações de consolidação/hardening da plataforma 01–07.
- Contrato arquitetural NEX-PLAT-05 para Distribution Center, incluindo artefatos, manifesto físico, segurança e distribuição.
- JSON Schema do manifesto de distribuição e extensões OpenAPI/DBML para releases e artefatos.
- Contrato arquitetural NEX-PLAT-06 para observabilidade com OpenTelemetry, health, SLOs, alertas e diagnóstico.
- Collector OTLP e regras de alerta de referência.
- ADR-006 registrando Observabilidade como NEX-PLAT-06 e Update Center como NEX-PLAT-07.

### Changed

- Releases, canais, políticas, notas e compatibilidade foram realocados do Distribution Center para o Update Center antes de qualquer runtime público.
- Manifesto de distribuição passou a usar `update_release_id` opaco e deixou de carregar decisão de rollout/política.
- Roadmap Executivo, Backlog PMC, modelo de dados e rastreabilidade sincronizados com a revisão de numeração.

## [0.1.0] — 2026-07-31

### Added

- NEX-PLAT-01 — Arquitetura Geral da Plataforma NEXACT.
- Catálogo de módulos/serviços, diagramas e ADRs iniciais.
- Modelo lógico DBML e política de migrações.
- Baseline OpenAPI 3.1 e convenções REST/eventos.
- Arquiteturas de segurança, infraestrutura, observabilidade, Admin e AI.
- Guias de implantação/desenvolvimento, manual técnico e runbooks.
- Roadmap Executivo, Backlog Oficial do PMC e rastreabilidade sincronizados.
- Validador automatizado de documentação arquitetural.

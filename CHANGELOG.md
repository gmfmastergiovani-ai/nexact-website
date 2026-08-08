# Changelog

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

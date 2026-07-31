# Matriz de rastreabilidade NEX-PLAT-01

| Critério | Evidência | Estado |
|---|---|---|
| Arquitetura geral | `architecture/overview.md`, ADR-001 | Atendido |
| Diagrama de serviços e fluxos | `architecture/diagrams.md` | Atendido |
| Módulos definidos | `architecture/service-catalog.md` | Atendido |
| Serviços compartilhados | `architecture/service-catalog.md` | Atendido |
| Banco modelado | `data/model.md`, `specs/platform.dbml` | Atendido |
| Migrações preparadas | política expand/migrate/contract em `data/model.md` | Atendido na arquitetura; execução em 02 |
| APIs padronizadas | `api/standards.md`, `specs/openapi.yaml` | Atendido |
| GraphQL/WebSockets preparados | `api/standards.md` | Atendido |
| Segurança | `security/security-architecture.md`, ADR-004 | Atendido |
| Escalabilidade | `architecture/overview.md`, `operations/infrastructure.md` | Atendido |
| Responsividade Admin | `architecture/admin-experience.md` | Atendido |
| Observabilidade | `operations/observability.md` | Atendido |
| Infraestrutura/DevOps | `operations/infrastructure.md`, `operations/deployment-guide.md` | Atendido |
| Manual técnico | `governance/technical-manual.md` | Atendido |
| Guia de desenvolvimento | `operations/development-guide.md` | Atendido |
| Roadmap e PMC sincronizados | `product/roadmap.md`, `product/pmc-backlog.md` | Atendido |
| Validação automatizada | `scripts/validate-architecture.ps1` | Atendido |

## NEX-PLAT-05 — Distribution Center

| Critério | Evidência | Estado |
|---|---|---|
| Componentes, canais e workflow | `architecture/distribution-center.md` | Preparado |
| Modelo de releases/artefatos | `data/model.md`, `specs/platform.dbml` | Preparado |
| APIs | `specs/openapi.yaml` | Preparado; sem runtime |
| Manifesto, hash e assinatura | `specs/distribution-manifest.schema.json` | Preparado; sem KMS/storage |
| Download/CDN | arquitetura e contrato de grant temporário | Preparado; sem infraestrutura |
| Admin responsivo | regras existentes + backlog PMC | Pendente de NEX-PLAT-04 |
| Testes/deploy | requer backend e ambientes | Bloqueado por NEX-PLAT-02–04 |

## NEX-PLAT-06 — Observabilidade

| Critério | Evidência | Estado |
|---|---|---|
| Logs, métricas e traces | `operations/observability-platform.md` | Preparado |
| Health Center e diagnóstico | documento + OpenAPI | Preparado; sem workloads |
| Collector | `ops/otel-collector.example.yaml` | Configuração de referência |
| Alertas | `ops/alerts/platform.rules.yaml` | Regras iniciais versionadas |
| Dashboard responsivo | especificação de UX | Pendente de NEX-PLAT-04 |
| Centralização/testes/deploy | requer serviços implantados | Bloqueado por NEX-PLAT-02–05 |

## Limites conscientes

NEX-PLAT-01 não afirma que backend, banco, cloud, autenticação, Admin ou deploy estejam operacionais. NEX-PLAT-05/06 também não são marcadas como concluídas apenas por seus contratos: os gates funcionais dependem das sprints anteriores. Não há publicação remota sem remote/deployment target configurado. Registrar limites evita falsos positivos de conclusão.

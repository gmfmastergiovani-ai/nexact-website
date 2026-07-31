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

## Limites conscientes

NEX-PLAT-01 não afirma que backend, banco, cloud, autenticação, Admin ou deploy estejam operacionais. Esses critérios pertencem às sprints 02–04. Também não há publicação remota sem um remote/deployment target configurado. Registrar limites evita falsos positivos de conclusão.


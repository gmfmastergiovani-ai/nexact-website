# Matriz de rastreabilidade NEX-PLAT-01

| Critério | Evidência | Estado |
|---|---|---|
| Arquitetura geral | `architecture/overview.md`, ADR-001 | Atendido |
| Diagrama de serviços e fluxos | `architecture/diagrams.md` | Atendido |
| Módulos definidos | `architecture/service-catalog.md` | Atendido |
| Serviços compartilhados | `architecture/service-catalog.md` | Atendido |
| Banco modelado | `data/model.md`, `specs/platform.dbml` | Atendido |
| Migrações preparadas | política em `data/model.md` e `db/migrations/0001_initial.sql` | Primeira migração executável em 02 |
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

## NEX-PLAT-02 — Fundação executável

| Critério | Evidência | Estado |
|---|---|---|
| Stack/runtime | ADR-008, `package.json` | Implementado localmente |
| Tenancy inicial | ADR-009 | Decidido para contas individuais |
| API modular | `src/`, `specs/openapi.yaml` | Recorte fundamental implementado |
| PostgreSQL/migrações | `db/migrations`, runner com checksum/lock | Implementado; smoke real versionado, execução local aguarda PostgreSQL/Docker |
| Segurança de identidade | Argon2id, mitigação temporal, bloqueio HMAC, JWT EdDSA, refresh hash/rotation, auditoria | Baseline implementada; evolução em 03 |
| Container e CI | `Dockerfile`, `compose.yaml`, workflow CI | Configurados; execução Docker/cloud pendente |
| Qualidade | lint, typecheck, testes, build, smoke local e smoke PostgreSQL no CI | Gates locais aprovados; gate PostgreSQL aguarda executor compatível |

## NEX-PLAT-05 — Distribution Center

| Critério | Evidência | Estado |
|---|---|---|
| Componentes, canais e workflow | `architecture/distribution-center.md` | Preparado |
| Modelo de artefatos/downloads | `data/model.md`, `specs/platform.dbml` | Preparado |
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

## NEX-PLAT-07 — Update Center

| Critério | Evidência | Estado |
|---|---|---|
| Domínio, SemVer, canais e estados | `architecture/update-center.md`, ADR-007 | Preparado |
| `checkForUpdate` e APIs administrativas | `specs/openapi.yaml` | Preparado; sem runtime |
| Políticas, rollout e versão mínima | `specs/platform.dbml` | Preparado; sem migrações |
| Resposta estruturada | `specs/update-check-response.schema.json` | Preparado |
| Distribution × Update | ADR-007, diagramas e IDs opacos | Consolidado |
| ID, Admin, Audit e Observabilidade | `architecture/update-center.md` | Preparado; integrações não implantadas |
| Testes/deploy | requer NEX-PLAT-02–06 operacionais | Bloqueado por dependências |

## NEX-PLAT-H01 — Hardening

| Área | Evidência | Estado |
|---|---|---|
| Fronteiras e ownership | ADR-007 e catálogo | Consolidado |
| API ↔ dados ↔ arquitetura | OpenAPI, DBML, schemas e validador | Consolidado |
| Segurança e segredos | `scripts/validate-security.ps1` e arquitetura de segurança | Consolidado |
| Estados e dependências externas | `governance/hardening-report.md` | Consolidado com ressalvas |
| Roadmap e PMC | documentos de produto + validação automática | Sincronizado |

## Limites conscientes

NEX-PLAT-01 não afirma que backend, banco, cloud, autenticação, Admin ou deploy estejam operacionais. NEX-PLAT-05/06/07 também não são marcadas como operacionais apenas por seus contratos: os gates funcionais dependem das sprints anteriores e de infraestrutura externa. Não há publicação remota sem remote/deployment target configurado. Registrar limites evita falsos positivos de conclusão.

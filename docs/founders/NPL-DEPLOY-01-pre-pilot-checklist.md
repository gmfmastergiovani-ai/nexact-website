# NPL-DEPLOY-01 — Pre-pilot checklist

Data da inspeção local: 2026-09-12. `PASS LOCAL` não equivale a validação do ambiente candidato. `PREPARADO` indica artefato executável existente, mas ainda não aplicado externamente.

| Gate | Status | Evidence |
| --- | --- | --- |
| Shared Environment | **BLOQUEADO EXTERNO** | Nenhum hosting, registry, domínio, remote ou IaC configurado |
| PostgreSQL | **BLOQUEADO EXTERNO** | `compose.yaml` é apenas desenvolvimento; nenhum banco compartilhado acessível |
| Runtime Role | **PREPARADO** | `ops/founders-runtime-role.sql` e checagem efetiva em `founder-pilot-preflight.mjs`; aplicação remota pendente |
| Migrations | **PREPARADO** | Runner checksumado e `db/migrations/0005_founder_mvp.sql`; execução candidata pendente |
| Zero History | **BLOQUEADO EXTERNO** | Preflight consulta memberships, numbers, HOLDs e `last_ordinal`; sem banco candidato para medir |
| TLS | **BLOQUEADO EXTERNO** | Smoke exige `https:` e certificado válido; hostname/certificado inexistentes |
| Auth | **PASS LOCAL / EXTERNO PENDENTE** | JWT/session tests passam; emissão e validação no candidato dependem de deploy/secrets |
| Identity | **PREPARADO / HUMANO PENDENTE** | `PlatformPersonAdapter` usa UUID canônico e allowlist vazia; verificação PF real não executada |
| RBAC | **PASS LOCAL / EXTERNO PENDENTE** | Grants UUID deny-by-default e second reviewer distinto; identidades candidatas não configuradas |
| Backup | **PREPARADO / BLOQUEADO EXTERNO** | Helper seguro existe; backup candidato não executado |
| Restore | **PREPARADO / BLOQUEADO EXTERNO** | Helper exige destino vazio e separado; rehearsal não executado |
| Reconciliation | **PREPARADO / BLOQUEADO EXTERNO** | `founder-reconcile.mjs`; candidato/restore indisponíveis |
| Audit | **PASS UNITÁRIO / CANDIDATO PENDENTE** | Audit tests passam; T13 PostgreSQL existe, mas requer banco isolado |
| Outbox | **PREPARADO / CANDIDATO PENDENTE** | Persistência/retry cobertos no teste PostgreSQL; provider externo não exigido |
| Observability | **PREPARADO / BLOQUEADO EXTERNO** | logs estruturados e health existem; destino e acesso operacional não provisionados |
| Integrity T1–T14 | **BLOQUEADO EXTERNO** | Suite real PostgreSQL presente; agora aceita banco compartilhado isolado `*_founders_test`; não executada nesta estação |
| Security Smoke | **PARCIAL** | Secret scan e trusted proxy passam localmente; HTTP 401/403 e negações DB candidatas pendentes |
| Kill Switch | **PASS LOCAL / CANDIDATO PENDENTE** | Configuração transacional preserva holds/members; comando operacional documentado |
| Flags OFF | **PREPARADO / CANDIDATO PENDENTE** | Migration semeia ambos false e preflight exige false |
| Public Applications OFF | **PASS POR AUSÊNCIA** | Nenhum formulário/endpoint público de candidatura; admin controla criação |
| FD35 OFF | **PASS POR AUSÊNCIA** | Nenhum checkout, cobrança ou oferta FD35 implementado |
| Legal Minimum | **DRAFT — HUMAN/LEGAL REVIEW REQUIRED** | `NF-05-legal-minimum-pilot-draft.md` |

## Critério para promoção

Não promover para `CONTROLLED_PILOT_READY` enquanto existir qualquer gate `BLOQUEADO EXTERNO`, enquanto o legal não estiver aprovado para pessoa real, ou enquanto flags/histórico zero não tiverem sido confirmados no candidato. Nenhum Founder real foi admitido por esta entrega.

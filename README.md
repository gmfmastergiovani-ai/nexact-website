# Plataforma NEXACT

Arquitetura oficial e fundação executável da Plataforma NEXACT. A baseline foi criada na **NEX-PLAT-01** e o runtime começou na **NEX-PLAT-02**.

O backend atual entrega a infraestrutura comum e o recorte mínimo de cadastro, sessão, usuário, catálogo, feedback e health. MFA, dispositivos, licenciamento e o painel administrativo continuam nas sprints NEX-PLAT-03 e NEX-PLAT-04.

## Leitura recomendada

1. [Visão geral](docs/architecture/overview.md)
2. [Módulos e serviços](docs/architecture/service-catalog.md)
3. [Modelo de dados](docs/data/model.md)
4. [Padrão de APIs](docs/api/standards.md)
5. [Arquitetura de segurança](docs/security/security-architecture.md)
6. [Infraestrutura e implantação](docs/operations/infrastructure.md)
7. [Roadmap executivo](docs/product/roadmap.md)
8. [Backlog oficial do PMC](docs/product/pmc-backlog.md)
9. [Rastreabilidade dos requisitos](docs/governance/traceability.md)
10. [Distribution Center](docs/architecture/distribution-center.md)
11. [Plataforma de Observabilidade](docs/operations/observability-platform.md)
12. [NEXACT Update Center](docs/architecture/update-center.md)

## Artefatos executáveis

- `src/`: API modular NestJS/Fastify em TypeScript.
- `db/migrations/`: migrações PostgreSQL imutáveis, checksumadas e aplicadas em ordem.
- `compose.yaml` e `Dockerfile`: ambiente local e imagem provider-neutral.
- `specs/openapi.yaml`: contrato REST mínimo e convenções reutilizáveis.
- `specs/platform.dbml`: modelo lógico inicial do banco.
- `specs/distribution-manifest.schema.json`: manifesto verificável de release/artefatos.
- `specs/update-check-response.schema.json`: decisão verificável de elegibilidade de atualização.
- `ops/otel-collector.example.yaml`: pipeline OTLP de referência com redaction.
- `ops/alerts/platform.rules.yaml`: regras iniciais de burn rate e backlog de filas.
- `scripts/validate-architecture.ps1`: valida links locais, sincronismo do roadmap/backlog e presença dos artefatos obrigatórios.

## Validação

```powershell
pnpm install
pnpm env:init
docker compose up -d postgres
pnpm db:migrate
pnpm validate
```

O CI também executa `pnpm smoke:database` contra PostgreSQL real, cobrindo readiness, cadastro, conflito de cadastro, login, refresh/replay, usuário atual, produtos, feedback idempotente, bloqueio de força bruta e logout.

## Estado

NEX-PLAT-01 está concluída. NEX-PLAT-02 está em execução: o runtime local existe, mas cloud, cache, fila, storage, backup/restore e deploy ainda não foram provisionados.

## Founder MVP (NF-04)

Controlled internal capability under `src/founders`, PostgreSQL migration `0005_founder_mvp.sql`, contracts in `specs/openapi.yaml`. No public applications, billing, or real members seeded. Flags default to false; roles/verified-person UUID lists in `.env.example` default empty.

Admin shell: `/v1/founders/admin`. APIs require existing Platform access tokens and explicit Founder grants. `/v1/admin/founders/operator` exposes the explicit operator grant contract. `/v1/admin/founders/membership-resolution` lets the Website resolve whether Interest List contacts map to active canonical Founder Memberships through Platform identity plus `founder_identity_links`/`founder_memberships`; e-mail is not treated as final proof by itself. Person Identity adapter requires operator-verified Platform subjects; never admits from e-mail matching alone. Lifecycle closure requires a different sensitive reviewer. Audit shares the admission transaction; external outbox delivery remains unconfigured.

Run normal `pnpm db:migrate`, `pnpm build`, `pnpm start:prod` using private environment configuration. `pnpm founders:test` needs `FOUNDERS_TEST_DATABASE_URL` pointing to isolated `nf04_test` on loopback port 55441 (destructive reset of synthetic Founder test state only). In a shared environment, use a dedicated database ending in `_founders_test`, set `PILOT_ENVIRONMENT_ID` and explicitly set `FOUNDERS_TEST_DATABASE_CONFIRMATION=DESTROY_ISOLATED_FOUNDERS_TEST_DATABASE`; the candidate database is never a valid target. `pnpm founders:test-db` creates the isolated test database when the migration identity is allowed to do so. Demo setup (`pnpm founders:demo`, after build) uses separate local `nf04_demo`; it generates private synthetic sessions, no membership. Start `node --env-file=.env.founder-demo dist/main.js`, then use tokens from ignored `tmp/founder-demo.json`. HTTP smoke is first-run-only against that synthetic demo. Never use demo credentials/configuration for a real pilot.

Read-only integrity check: `node scripts/founder-reconcile.mjs` with `DATABASE_URL`. Before real admissions: approve applicable Legal Gate, verify PF mapping/grants, security review, non-owner runtime DB role, backup/restore rehearsal and reconciliation. No deployment/push or real admissions authorized by this code delivery.

## NF-05 controlled pilot preparation

`ops/founders-runtime-role.sql` grants only the implemented module/runtime privileges to a NOLOGIN capability role. Apply with migration/admin credentials, then grant it to a distinct non-owner runtime login through the existing secret mechanism. `pnpm founders:preflight` checks effective privileges, checksum history, flags OFF and empty real generation using runtime credentials; set `PILOT_ENVIRONMENT_ID` to the actual candidate identifier. `NF05_LOCAL_REHEARSAL=true` labels a check explicitly non-candidate and omits the empty-real-generation requirement. Never set it for a pilot gate.

`TRUSTED_PROXY_CIDRS` defaults empty (no trust); configure only actual ingress IP/CIDRs. HTTP/TLS candidate smoke: `node scripts/founder-pilot-http-check.mjs`, with HTTPS `PILOT_URL`, private real test-session `PILOT_REVIEW_TOKEN` and `PILOT_UNPRIVILEGED_TOKEN`. It performs only GETs and never enables admissions.

Backup/restore helper: `scripts/founder-backup-restore.ps1`, using installed PostgreSQL clients and private libpq service/pass files. It refuses archive overwrite and restore into a nonempty or same-named source database; restore never cleans an existing target. Reconcile after restore and validate migration checksums. Scripts prepared locally do not prove a remote backup/restore gate.

No remote target was identified in this execution. No push, deployment, real person or flag activation is authorized implicitly by these helpers. Docker/CI artifacts use the existing Platform delivery mechanism; development compose is not a production deployment.

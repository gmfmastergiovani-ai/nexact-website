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

Admin shell: `/v1/founders/admin`. APIs require existing Platform access tokens and explicit Founder grants. Person Identity adapter requires operator-verified Platform subjects; never matches emails. Lifecycle closure requires a different sensitive reviewer. Audit shares the admission transaction; external outbox delivery remains unconfigured.

Run normal `pnpm db:migrate`, `pnpm build`, `pnpm start:prod` using private environment configuration. `pnpm founders:test` needs `FOUNDERS_TEST_DATABASE_URL` pointing to isolated `nf04_test` on loopback port 55441 (destructive reset of synthetic Founder test state only). `pnpm founders:test-db` creates that test database when absent. Demo setup (`pnpm founders:demo`, after build) uses separate local `nf04_demo`; it generates private synthetic sessions, no membership. Start `node --env-file=.env.founder-demo dist/main.js`, then use tokens from ignored `tmp/founder-demo.json`. HTTP smoke is first-run-only against that synthetic demo. Never use demo credentials/configuration for a real pilot.

Read-only integrity check: `node scripts/founder-reconcile.mjs` with `DATABASE_URL`. Before real admissions: approve applicable Legal Gate, verify PF mapping/grants, security review, non-owner runtime DB role, backup/restore rehearsal and reconciliation. No deployment/push or real admissions authorized by this code delivery.

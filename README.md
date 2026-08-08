# Plataforma NEXACT

Baseline arquitetural oficial do ecossistema NEXACT, criada pela sprint **NEX-PLAT-01**.

Este repositório começa por contratos e decisões deliberadamente independentes de tecnologia. A implementação do backend, identidade e painel administrativo pertence, respectivamente, às sprints NEX-PLAT-02, NEX-PLAT-03 e NEX-PLAT-04.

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

- `specs/openapi.yaml`: contrato REST mínimo e convenções reutilizáveis.
- `specs/platform.dbml`: modelo lógico inicial do banco.
- `specs/distribution-manifest.schema.json`: manifesto verificável de release/artefatos.
- `specs/update-check-response.schema.json`: decisão verificável de elegibilidade de atualização.
- `ops/otel-collector.example.yaml`: pipeline OTLP de referência com redaction.
- `ops/alerts/platform.rules.yaml`: regras iniciais de burn rate e backlog de filas.
- `scripts/validate-architecture.ps1`: valida links locais, sincronismo do roadmap/backlog e presença dos artefatos obrigatórios.

## Validação

```powershell
pnpm --package=@redocly/cli dlx redocly lint specs/openapi.yaml
pnpm --package=@dbml/cli dlx dbml2sql specs/platform.dbml --postgres
& .\scripts\validate-security.ps1
& .\scripts\validate-architecture.ps1
```

## Estado

NEX-PLAT-01: arquitetura consolidada. Nenhum ambiente cloud ou aplicação de produção é criado nesta sprint.

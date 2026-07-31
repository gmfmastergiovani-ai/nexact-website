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

## Artefatos executáveis

- `specs/openapi.yaml`: contrato REST mínimo e convenções reutilizáveis.
- `specs/platform.dbml`: modelo lógico inicial do banco.
- `scripts/validate-architecture.ps1`: valida links locais, sincronismo do roadmap/backlog e presença dos artefatos obrigatórios.

## Validação

```powershell
pwsh -NoProfile -File scripts/validate-architecture.ps1
```

## Estado

NEX-PLAT-01: arquitetura consolidada. Nenhum ambiente cloud ou aplicação de produção é criado nesta sprint.


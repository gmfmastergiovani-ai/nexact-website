# Roadmap Executivo — Plataforma NEXACT

Atualizado em 2026-07-31. Os IDs e estados abaixo são a chave de sincronismo com o Backlog Oficial do PMC.

| ID | Entrega | Estado | Gate de saída |
|---|---|---|---|
| NEX-PLAT-01 | Arquitetura Geral | Concluído | decisões, contratos, dados, segurança, operação e governança validados |
| NEX-PLAT-02 | Plataforma Cloud | Planejado | backend/banco/APIs/ambientes operacionais e testados |
| NEX-PLAT-03 | NEXACT ID | Planejado | identidade, sessões, dispositivos e licenciamento funcionais |
| NEX-PLAT-04 | NEXACT Admin | Planejado | painel real, RBAC backend, auditoria e QA responsivo |
| NEX-PLAT-05 | Distribution Center | Preparado | contratos concluídos; execução aguarda Cloud, ID e Admin |
| NEX-PLAT-06 | Observabilidade e Operação | Preparado | convenções/configuração concluídas; execução aguarda workloads implantados |
| NEX-PLAT-07 | Update Center | Planejado | update incremental/completo, integridade e rollback |

## Horizonte posterior

NEXACT Partners/Marketplace, AI Platform, monetização/billing, APIs públicas e expansão regional entram por discovery e ADRs, após dados reais de uso e requisitos regulatórios. A extração de microsserviços não é um marco de marketing: depende dos sinais descritos em `architecture/overview.md`.

## Dependências

```mermaid
flowchart LR
    P01["01 Arquitetura"] --> P02["02 Cloud"]
    P02 --> P03["03 ID"]
    P02 --> P05["05 Distribution"]
    P03 --> P04["04 Admin"]
    P02 --> P06["06 Observabilidade"]
    P03 --> P06
    P04 --> P06
    P05 --> P06
    P05 --> P07["07 Update"]
    P06 --> P07
```

# Roadmap Executivo — Plataforma NEXACT

Atualizado em 2026-08-10. Os IDs e estados abaixo são a chave de sincronismo com o Backlog Oficial do PMC.

| ID | Entrega | Estado | Gate de saída |
|---|---|---|---|
| NEX-PLAT-01 | Arquitetura Geral | Concluído | decisões, contratos, dados, segurança, operação e governança validados |
| NEX-PLAT-02 | Plataforma Cloud | Em execução | runtime e CI endurecidos; saída exige executar integração em PostgreSQL, serviços gerenciados, ambientes e operação |
| NEX-PLAT-03 | NEXACT ID | Planejado | identidade, sessões, dispositivos e licenciamento funcionais |
| NEX-PLAT-04 | NEXACT Admin | Planejado | painel real, RBAC backend, auditoria e QA responsivo |
| NEX-PLAT-05 | Distribution Center | Preparado | contratos concluídos; execução aguarda Cloud, ID e Admin |
| NEX-PLAT-06 | Observabilidade e Operação | Preparado | convenções/configuração concluídas; execução aguarda workloads implantados |
| NEX-PLAT-07 | Update Center | Preparado | decisão, políticas, rollout, contratos e integração consolidados; execução aguarda 02–06 |
| NEX-PLAT-H01 | Consolidação / Hardening | Concluído | contratos 01–07 auditados, divergências internas corrigidas e dependências externas registradas |

## Horizonte posterior

NEX-PLAT-01 a 07 encerram o escopo funcional arquitetural desta etapa. NEXACT Partners/Marketplace, AI Platform, monetização/billing, APIs públicas e expansão regional só entram após análise do hardening e novo planejamento. A extração de microsserviços depende dos sinais descritos em `architecture/overview.md`.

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
    P07 --> H01["H01 Hardening"]
```

# ADR-003 — PostgreSQL, outbox e consistência explícita

- Status: Aceita
- Data: 2026-07-31

## Decisão

PostgreSQL é a fonte transacional inicial. Cache, busca, analytics e object storage são projeções ou repositórios especializados. Integrações assíncronas usam transactional outbox, consumidores idempotentes, retry/DLQ e sagas; não há transações distribuídas.

## Consequências

Invariantes locais permanecem fortes e falhas parciais são recuperáveis. Fluxos entre módulos têm consistência eventual visível e precisam de estados, compensações e reconciliação.


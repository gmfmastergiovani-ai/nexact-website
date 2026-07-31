# ADR-002 — REST contract-first e eventos versionados

- Status: Aceita
- Data: 2026-07-31

## Decisão

REST/OpenAPI 3.1 é o contrato externo inicial, versionado no caminho. Comunicação assíncrona usa envelopes de evento versionados. GraphQL e WebSockets serão adaptadores opcionais sobre os mesmos casos de uso.

## Consequências

Clientes têm contrato estável e gerável; CI consegue detectar incompatibilidades. A equipe deve atualizar especificação e implementação juntas e sustentar janelas formais de depreciação.


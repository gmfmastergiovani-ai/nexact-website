# ADR-007 — Fronteira entre Update Center e Distribution Center

- Status: Aceita
- Data: 2026-08-08

## Contexto

A baseline NEX-PLAT-05 atribuía releases, canais, compatibilidade, rollout e artefatos ao Distribution Center. O contrato final NEX-PLAT-07 e o hardening exigem uma separação mais coesa, evitando dois centros de decisão sobre atualizações.

## Decisão

O **Update Center** é a fonte de verdade de versões, releases, canais, políticas, elegibilidade, rollout, obrigatoriedade, compatibilidade e notas de atualização. O **Distribution Center** é a fonte de verdade de artefatos físicos, quarentena, hash, assinatura, manifesto de distribuição, storage, CDN, grants de download e telemetria de transferência.

O Distribution Center referencia `update_release_id` como identificador opaco. Não possui foreign key nem escreve tabelas do Update Center. A publicação de uma release só é permitida depois que o Update Center confirma que os artefatos exigidos estão prontos; o fluxo usa interfaces públicas e eventos/outbox.

## Consequências

- Endpoints de criação/publicação de release migram de `/admin/distribution` para `/admin/updates` antes de existir API operacional.
- `versions`, `release_notes` e `compatibility_rules` tornam-se agregados `update_*`.
- Rollback de disponibilidade é decisão do Update Center; rollback físico do software continua capacidade específica do cliente.
- Storage, URLs, hashes e assinatura não são duplicados no Update Center.

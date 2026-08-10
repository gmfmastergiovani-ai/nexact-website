# Modelo de dados inicial

O modelo lógico oficial está em [`specs/platform.dbml`](../../specs/platform.dbml). Ele é independente de ORM; a NEX-PLAT-02 adotou SQL explícito, runner transacional, checksum e advisory lock conforme ADR-008.

## Convenções

- Identificadores: UUID/UUIDv7 gerados pela aplicação; nunca e-mail ou dado mutável.
- Datas: UTC com timezone; apresentação converte para o locale do usuário.
- Exclusão: `deleted_at` somente quando obrigação de retenção permitir; dados pessoais são anonimizados conforme política.
- Concorrência: `version` ou `updated_at` para optimistic locking em agregados mutáveis.
- Integridade: chaves estrangeiras no mesmo módulo; referências entre módulos são IDs opacos e verificadas pela API dona.
- Dados flexíveis: JSON apenas para preferências/metadados evolutivos, nunca para ocultar relações centrais.
- Auditoria: append-only, acesso restrito e retenção separada.
- Segredos: refresh tokens, tokens de recuperação e API keys são armazenados apenas como hash.

## Agregados e propriedade

| Agregado | Tabelas | Módulo proprietário |
|---|---|---|
| Identity | users, profiles, sessions, devices, auth_login_attempts | NEXACT ID |
| Catalog/Entitlement | products, licenses | License/Product |
| Update | update_releases, update_policies, update_release_notes, update_compatibility_rules | Update Center |
| Distribution | artifacts, downloads | Distribution Center |
| Partners | partners, campaigns | NEXACT Partners |
| Content | contents, recommendations | Content/Recommendation |
| Engagement | notifications, feedbacks | Notification/Feedback |
| Operations | audit_logs, statistics, configurations | Audit/Analytics/Admin |
| Request control | idempotency_records | Platform Infrastructure |
| Extensibility | future_modules | Platform Governance |

NEX-PLAT-05 acrescenta `artifacts` e `downloads` ao agregado Distribution. NEX-PLAT-06 acrescenta `monitoring_targets`, `alert_rules` e `alert_events` ao plano de controle operacional. NEX-PLAT-07 acrescenta `update_releases`, `update_policies`, `update_release_notes` e `update_compatibility_rules`. Telemetria de alto volume (logs, métricas e spans) não reside no PostgreSQL transacional; usa backends especializados com retenção própria.

Referências entre Update e Distribution (`update_release_id`) são IDs opacos sem foreign key, preservando ownership modular. Integridade entre módulos é reconciliada por API/evento; FKs permanecem apenas dentro do módulo proprietário.

## Migrações

1. Migrações são imutáveis depois de aplicadas em ambiente compartilhado.
2. Toda mudança é revisada junto ao código e testada do zero e sobre um snapshot compatível.
3. Produção usa **expand/migrate/contract**: adicionar estrutura compatível, migrar dados em lote e só depois remover o legado.
4. Deploy não executa alterações destrutivas sem backup, estimativa de lock, plano de rollback e aprovação.
5. Uma tabela `schema_migrations` registra versão, checksum e horário de aplicação.
6. CI rejeita drift entre modelo, migrações e banco efêmero.

## Particionamento e retenção

`audit_logs`, `statistics` e `downloads` são candidatos a particionamento temporal. Particionar só após medição, preservando índices por período/produto. Políticas de retenção devem ser aprovadas por Segurança/Privacidade antes do go-live; nenhuma duração é presumida como obrigação legal.

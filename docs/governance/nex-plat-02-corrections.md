# NEX-PLAT-02 — Relatório de correções

Data: 2026-08-10

## Resultado

A fundação local foi endurecida sem declarar infraestrutura externa inexistente. O runtime agora possui auditoria de autenticação, mitigação de enumeração temporal, bloqueio distribuído de login, idempotência transacional de feedback, readiness por versão de schema e smoke PostgreSQL completo versionado no CI.

## Problemas corrigidos

| Problema | Correção | Evidência |
|---|---|---|
| Smoke encerrava após três segundos sem diagnóstico | deadline de 20 segundos e detecção de saída do processo | `scripts/smoke-local.mjs` |
| CI validava migração, mas não as jornadas REST | smoke com PostgreSQL cobrindo auth e APIs fundamentais | `scripts/smoke-database.mjs` |
| Login inexistente tinha caminho mais curto | verificação dummy Argon2id de mesmo custo | `PasswordService` |
| Rate limit era somente global | bloqueio distribuído por HMAC, janela e TTL por ambiente | migração `0002_login_attempts.sql` |
| Eventos de autenticação não eram persistidos | auditoria append-only para cadastro/login/refresh/logout | `AuditService` |
| `Idempotency-Key` era apenas validada | advisory lock transacional, replay estável e conflito de payload | migração `0003_idempotency.sql` |
| Versão enviada no feedback era descartada | coluna `client_version` e persistência explícita | migração `0004_feedback_client_version.sql` |
| Readiness aceitava banco sem schema atual | comparação com a última versão de migração | `/v1/health/ready` e `/startup` |

## Limites comprovados

Docker, cliente PostgreSQL, remote Git e hosting não estão instalados/configurados neste workspace. Portanto o smoke integrado e deploy não podem ser declarados executados localmente. O workflow está preparado para executá-los assim que houver runner e serviços autorizados.

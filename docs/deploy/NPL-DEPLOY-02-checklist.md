# NPL-DEPLOY-02 — Railway checklist

Data: 2026-09-12. `PREPARADO` não equivale a execução no Railway.

| Gate | Status | Evidence |
| --- | --- | --- |
| Railway account/login | **HUMAN ACTION REQUIRED** | Railway CLI 5.54.0 respondeu `Unauthorized` |
| Pro Plan | **NÃO VERIFICADO** | Sem acesso ao workspace/billing |
| Project / environment | **NÃO CRIADO** | Destino definido como `NEXACT Platform` / `pilot` |
| Platform API | **PREPARADO** | `Dockerfile` raiz não-root; deploy não executado |
| PostgreSQL | **NÃO PROVISIONADO** | Service Railway e private reference pendentes |
| Private networking | **NÃO VERIFICADO** | Topologia definida; serviços inexistentes |
| Runtime Role | **PREPARADO** | `ops/founders-runtime-role.sql` e preflight; aplicação pendente |
| Secrets | **PREPARADO** | Mapa de variables definido; nenhum valor criado/versionado |
| Railway domain | **NÃO GERADO** | Depende do primeiro deploy saudável |
| Custom domain | **DNS ACTION PENDENTE POSTERIOR** | Proposta `api.nexact.com.br`; CNAME/TXT ainda desconhecidos |
| TLS | **NÃO VERIFICADO** | Smoke exige HTTPS/certificado válido |
| Health | **PASS LOCAL / RAILWAY PENDENTE** | `/v1/health/live` e `/ready` existem; healthcheck Railway não configurado |
| Migrations | **PREPARADO** | Runner checksumado 0001–0005; não executado no Railway |
| Founding 100 / flags | **PREPARADO** | Seed capacity 100/flags false; estado real não medido |
| Zero real history | **NÃO VERIFICADO** | Preflight pronto; candidato inexistente |
| Test isolation | **PASS LOCAL / RAILWAY PENDENTE** | Guard exige banco remoto `*_founders_test` e confirmação explícita |
| Integrity T1–T14 | **RAILWAY PENDENTE** | Suite PostgreSQL real existe; contagem Railway 0 executados |
| Full regression | **PASS LOCAL / RAILWAY PENDENTE** | Última local: 8 arquivos/18 testes PASS e 18 PostgreSQL SKIP |
| Backup | **NÃO EXECUTADO** | Procedimento Railway/`pg_dump` definido |
| Restore | **NÃO EXECUTADO** | Destino separado obrigatório |
| Reconciliation | **NÃO EXECUTADO NO RAILWAY** | Script existente; candidato ausente |
| Auth | **PASS LOCAL / RAILWAY PENDENTE** | Auth existente; tokens reais não configurados |
| Identity / RBAC | **PREPARADO** | UUID/allowlist deny-by-default; grants começam vazios |
| Admin | **PASS LOCAL / RAILWAY PENDENTE** | `/v1/founders/admin`; sem URL Railway |
| Audit / outbox | **PASS LOCAL / RAILWAY PENDENTE** | Atomicidade/retry implementados; logs externos ausentes |
| Logs | **NÃO VERIFICADO** | Requer acesso Railway ao deployment |
| Kill switch | **PASS LOCAL / RAILWAY PENDENTE** | Flags false preservam histórico/HOLDs |
| Security smoke | **PARCIAL** | Secret scan/audit deps/trusted proxy locais PASS; ambiente real pendente |
| Founder 001 dry run | **NÃO EXECUTADO NO RAILWAY** | Deve ocorrer somente no banco isolado |
| Legal | **LEGAL_REVIEW_REQUIRED** | Draft NF-05 existe; nenhuma pessoa real autorizada |
| Public Applications | **OFF** | Capability pública ausente; não criar formulário/Interest List |
| FD35 | **OFF** | Sem checkout, cobrança ou oferta |
| Real Founder | **0 EXECUTADO POR ESTA ENTREGA** | Nenhuma admissão real realizada |

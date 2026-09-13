# NPL-DEPLOY-02 — Railway Platform Deployment Report

> **SUPERSEDED EM 2026-09-13 POR NPL-DEPLOY-03.** Não ativar Railway Pro/Hobby. A diretriz vigente é Trial/crédito gratuito, sem cartão ou plano pago.

## Status

# EXTERNAL_RAILWAY_ACTION_REQUIRED

## Railway Workspace

Não acessível. Nenhum ID sensível existe no repositório.

## Plan

Target decidido: **Railway Pro**. Assinatura/billing não verificáveis sem login.

## Project

Planejado: `NEXACT Platform`. Não criado nem vinculado.

## Environment

Planejado: `pilot`. Não criado.

## Backend

`platform-api`, usando o `Dockerfile` raiz e fonte local via Railway CLI. Preparado, não implantado.

## PostgreSQL

Service persistente Railway planejado; não provisionado.

## Private Networking

Planejada referência privada entre `platform-api` e `Postgres`; não verificada.

## Runtime Role

SQL/grants e preflight prontos; role/login não aplicadas no Railway.

## Secrets

Mapa concluído em `NPL-DEPLOY-02-railway.md`. Nenhum segredo foi criado, exibido ou versionado.

## Domain

Domínio Railway não gerado. Proposta posterior: `api.nexact.com.br`; requer CNAME e TXT fornecidos pelo Railway e autoridade no DNS existente.

## TLS

Não verificável sem domínio/deploy. Smoke exige HTTPS válido.

## Health

Endpoints app/database implementados; Railway healthcheck pendente em `/v1/health/ready`.

## Migrations

0001–0005 e checksums preparados; nenhuma migration executada no Railway.

## Founding 100 Real State

Não mensurável sem banco candidato. Seed define capacity 100 e flags false; não confundir definição com evidência externa.

## Backup

Não executado. Backup de volume/manual e `pg_dump` permanecem gates.

## Restore

Não executado. Rehearsal exige destino separado e vazio.

## Reconciliation

Não executada no Railway.

## Auth

Implementada e validada localmente; tokens/sessões Railway não testados.

## Identity

Platform NEXACT with Controlled Convergence preservada: `person_id` canônico por UUID e allowlist PF explícita.

## RBAC

Reviewer, Operator, Sensitive Reviewer e Owner deny-by-default; grants Railway começam vazios.

## Admin

Implementado em `/v1/founders/admin`; URL Railway inexistente.

## Audit

Audit crítico transacional implementado; gate PostgreSQL Railway pendente.

## Outbox

Persistência/retry implementados; provider de entrega não exigido; logs Railway pendentes.

## Logs

Estruturados na aplicação, mas acesso/log search Railway não validado.

## Feature Flags

Migration semeia `applications_enabled=false` e `admissions_enabled=false`. Estado Railway ainda não existe.

## Kill Switch

Procedimento validado localmente; deve terminar com ambos os flags OFF.

## Integrity Gate

Railway: **0/14 executados**. A suite local PostgreSQL não foi reclassificada como execução externa. Regressão local desta branch: **18 PASS / 0 FAIL / 18 SKIP**; os 18 SKIP são exclusivamente os testes dependentes do PostgreSQL isolado. Lint, typecheck, build, smoke, secret scan, arquitetura, OpenAPI e compilação DBML passaram. Auditoria de produção: nenhuma vulnerabilidade conhecida.

## Security Smoke

Local: secret scan, dependency audit e trusted proxy PASS. Railway: 401/403, TLS, proxy e negações DB ainda não executados.

## Founder 001 Dry Run

Não executado no Railway. O alvo obrigatório é o banco `*_founders_test`, nunca `FOUNDING_100` real.

## Real History After Tests

Não mensurável: banco real não provisionado. Nenhum Founder real foi admitido por este trabalho.

## Legal

**LEGAL_REVIEW_REQUIRED**. Draft NF-05 existente; não bloqueia infraestrutura/testes sintéticos, mas bloqueia pessoa real.

## Commercial

FD35 OFF. Sem checkout, cobrança ou oferta paga.

## Public Applications

OFF. Sem landing, formulário ou Interest List.

## Monthly Cost / Current Usage

Indisponível sem workspace autenticado, recursos/região e tela de usage. Nenhum valor foi inventado.

## Remaining Before Founder 001

Autenticar/autorizar Railway Pro; provisionar e validar os dois services; executar migrations/role/preflight; T1–T14; backup/restore; reconciliation; security smoke; validar domínio/TLS/logs; aprovar Legal Minimum. Ao final, flags OFF e zero history real.

## URLs

Health/admin: inexistentes, pois nenhum domínio/deploy foi criado.

## Git

Branch: `codex/npl-deploy-02-railway`. Push não autorizado e não necessário para `railway up` local. Commit será registrado após validação.

## Next Human Action

Autenticar a Railway CLI em um workspace NEXACT com Pro Plan ativo e retornar ao Codex.

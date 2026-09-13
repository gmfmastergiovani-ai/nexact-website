# NPL-DEPLOY-03 — Zero-Cost Pilot Report

## Status

# ZERO_COST_PILOT_TECHNICALLY_READY

Verificado em 2026-09-13. O piloto técnico está online sem Founder real, sem plano pago e com as flags de ingresso desligadas.

## GitHub

- Repositório privado: `GMF91/nexact-platform`.
- Branch conectada ao Railway: `codex/npl-deploy-03-free-pilot`.
- Auto-deploy habilitado nessa branch.
- Nenhum merge ou alteração direta em `main`/`master` foi realizado.
- Secret scan antes do primeiro push: 137 arquivos verificados, sem material secreto de alta confiança.

## Railway Trial

- Projeto: `NEXACT Platform` (`305c4596-789e-4ac4-9ebf-f35898d4c02b`).
- Environment: `pilot` (`4885fc02-db2c-4d87-88cf-0ee900021acf`).
- Somente dois serviços: `Platform API` e `Postgres`; ambos online.
- Trial: 1 GB RAM, 2 vCPU, 1 GB Disk, 30 dias ou US$ 5,00 de créditos.
- Nenhum plano Hobby/Pro, cartão ou serviço pago foi contratado.

## API

- Serviço: `Platform API` (`7b0b0648-c934-49d3-814c-ddadf1b14cba`).
- Build pelo `Dockerfile` existente e execução como usuário não-root.
- Healthcheck Railway: `/v1/health/ready`, timeout 300 s.
- Região US West; uma réplica.
- Deploy final usa conexão de runtime de privilégio mínimo e não executa migrations no startup.

## PostgreSQL

- Serviço: `Postgres` (`95f2c35b-5210-4f62-8f91-00c96bec5630`).
- Volume persistente: `83e8e88e-7c56-49c9-8b53-4cf14112c6eb`.
- Comunicação permanente somente pela rede privada `postgres.railway.internal`.
- O proxy TCP público usado nos testes foi removido após a limpeza dos bancos sintéticos.
- Runtime login: não-superuser, sem `CREATEDB`, `CREATEROLE`, `BYPASSRLS`, ownership de objetos, DDL, `TRUNCATE` de histórico ou mutação de auditoria.

## URL

`https://platform-api-pilot.up.railway.app`

## HTTPS

PASS. Certificado válido e respostas 200 confirmadas para `/v1/health`, `/v1/health/live`, `/v1/health/ready`, `/v1/health/startup` e `/v1/founders/admin`.

## Migrations

PASS. O runner oficial aplicou e registrou, com checksum, `0001_initial.sql` a `0005_founder_mvp.sql`.

## Integrity Gate

PASS. A suíte PostgreSQL isolada concluiu com código 0: 2 arquivos e 20 testes aprovados. Todos os cenários T1–T14 estão cobertos, incluindo idempotência, expiração e extensão de HOLD, revisão independente, corrida da última vaga, ordinal 101 rejeitado, rollback por falha de auditoria e privilégios mínimos.

O dry run sintético percorreu application → ELIGIBLE → ready → HOLD → admission → ordinal → audit → replay. A latência do proxy externo exigiu timeouts maiores e fast-forward somente de fixtures no banco descartável; as posições finais continuaram validadas pelo serviço e pela disputa concorrente. Nenhuma adaptação temporária permaneceu no código.

## Backup

PASS. Como o piloto não contratou backup gerenciado, foi executado `pg_dump` manual em formato custom, sem owner/ACL. SHA-256: `9b6475cd1775c1da9f9b2c26649445747925253fa9a49d4102a31bc095dae9a6`.

## Restore

PASS. O dump foi restaurado em `nexact_pilot_restore_check`, banco separado do candidato.

## Reconciliation

PASS no restore: 5 migrations, capacidade 100, `last_ordinal=0`, memberships 0, numbers 0, `applications_enabled=false` e `admissions_enabled=false`.

Após a verificação, `nexact_pilot_restore_check` e `nexact_pilot_founders_test` foram removidos. O banco real foi preservado.

## Admin

- `/v1/founders/admin`: 200 via HTTPS.
- `/v1/admin/founders` sem autenticação: 401.
- A autorização 403 sem grant e a rejeição de subject/ordinal indevidos foram validadas pela suíte isolada.

## Security

- JWT Ed25519 e pepper estão somente nas variáveis seladas do Railway.
- IDs de reviewer, admission, sensitive, owner e pessoa verificada permanecem vazios.
- 401 sem auth: PASS.
- 403 sem grant: PASS na suíte isolada.
- Second review distinto: PASS.
- Runtime sem DDL perigoso e auditoria append-only: PASS.
- Secrets fora do Git: PASS.
- HTTPS: PASS.

## Feature Flags

- `applications_enabled=false`.
- `admissions_enabled=false`.
- Public Applications: OFF.
- FD35: OFF.

## Real Founding 100 State

- capacity: 100;
- memberships: 0;
- numbers: 0;
- committed / `last_ordinal`: 0;
- active HOLDs: 0;
- pending/dead outbox: 0;
- Integrity preflight do candidato: PASS.

## Current Cost

Railway Usage em 2026-09-13:

- Current Usage: US$ 0,00;
- Credits Used: US$ 0,00;
- Estimated Month's Cost: US$ 0,00;
- Credits Available: US$ 5,00;
- custo medido do projeto antes do arredondamento: US$ 0,0021, coberto pelo Trial;
- desembolso atual: R$ 0,00.

## Remaining Before Founder 001

Somente bloqueadores humanos reais: aprovação do Legal Minimum, definição dos operadores allowlisted (owner/reviewer/admission/sensitive), cadastro da PF verificada e aceite explícito da pessoa real. Public Applications e FD35 continuam fora deste piloto.

## Next Human Action

Aprovar o Legal Minimum e indicar os operadores/PF allowlisted antes de habilitar ingresso controlado e admitir o Founder 001.

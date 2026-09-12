# NPL-DEPLOY-02 — Railway Shared Platform

## Estado de acesso

Inspeção em 2026-09-12:

- Railway CLI global: ausente;
- Railway CLI temporária verificada: `@railway/cli@5.54.0`;
- `railway whoami`: `Unauthorized. Please login with railway login`;
- `RAILWAY_TOKEN`/`RAILWAY_API_TOKEN`: ausentes;
- projeto/workspace Railway vinculado: ausente;
- remote Git e integração GitHub: ausentes.

Por isso nenhuma conta, projeto, serviço, variável, domínio ou recurso faturável foi criado. O passo externo necessário está no relatório.

## Topologia aprovada

| Item | Valor inicial |
| --- | --- |
| Plano | Railway Pro, a confirmar pelo workspace owner |
| Workspace | NEXACT, existente ou criado pelo owner |
| Project | `NEXACT Platform` |
| Environment | `pilot` |
| Service 1 | `platform-api`, fonte local pelo Railway CLI e `Dockerfile` raiz |
| Service 2 | `Postgres`, template oficial Railway PostgreSQL, persistente |
| Região/recursos | menor configuração estável disponível; não definir sem observar opções e custo no workspace |
| Site público | permanece na Vercel; nenhuma mudança |

Não criar Redis, microservice Founder, Kubernetes ou banco por módulo. O banco não recebe TCP Proxy permanente; API e PostgreSQL se comunicam pela rede privada do mesmo project/environment.

## Bootstrap após autenticação

1. Confirmar no dashboard que o workspace está no **Pro Plan** e que o operador pode criar project, environment, services, variables, domains e backups.
2. Executar `railway login` pelo navegador/dispositivo seguro e validar com `railway whoami`. Não copiar token para chat.
3. Criar ou vincular `NEXACT Platform`; criar/vincular o environment `pilot`.
4. Adicionar somente `Postgres` e o serviço vazio `platform-api`. Railway detectará o `Dockerfile` raiz no `railway up --service platform-api --environment pilot`.
5. Antes de gerar domínio público, configurar variables/secrets e migrations. Usar valores sealed ou entrada por `railway variable set NOME --stdin` para cada segredo.
6. Configurar o healthcheck do serviço em `/v1/health/ready`, timeout de 300 segundos, restart `ALWAYS`, uma réplica e sem scale-out inicial.
7. Gerar domínio `*.up.railway.app` somente depois do preflight; validar HTTPS antes de considerar custom domain.

Railway descontinuou Config-as-Code legado para novos serviços; por isso não há `railway.toml`/`railway.json`. A configuração do serviço deve ser registrada por export/screenshot não sensível no relatório após o deploy.

## Variables do `platform-api`

| Variável | Origem/regra |
| --- | --- |
| `NODE_ENV` | `production` |
| `APP_ENV` | `production` |
| `DATABASE_ENVIRONMENT` | `production` |
| `PRODUCTION_CONFIRMATION` | `NEXACT_PRODUCTION` |
| `HOST` | `::` para bind IPv4/IPv6 no Railway |
| `PORT` | não fixar; Railway injeta |
| `DATABASE_URL` | URL da Runtime Login usando host/porta/database privados referenciados do serviço `Postgres` |
| JWT/pepper/TTLs/login/idempotency | nomes definidos em `.env.example`; secrets sealed, nunca literais em Git |
| `FOUNDERS_*_IDS` | UUIDs verificados; começar vazio e conceder apenas ao piloto controlado |
| `PILOT_ENVIRONMENT_ID` | identificador não sensível do environment pilot |
| `TRUSTED_PROXY_CIDRS` | `100.0.0.0/8`, baseline publicada pelo Railway para seu proxy; confirmar pelo smoke real antes de liberar operação |

`applications_enabled` e `admissions_enabled` são flags reais no registro `FOUNDING_100`, semeadas `false`; não são variables. `public_applications_enabled` e FD35 não existem como capabilities públicas nesta entrega e, portanto, permanecem OFF por ausência. Não inventar variáveis que aparentem controlar código inexistente.

## Banco, migrations e menor privilégio

1. Usar temporariamente a credencial administrativa do serviço `Postgres` somente em uma execução privada/controlada do runner `node dist/database/migrate.js`.
2. Confirmar histórico e checksums 0001–0005, incluindo `0005_founder_mvp.sql`.
3. Aplicar `ops/founders-runtime-role.sql` com Migration/Admin Role.
4. Criar a Runtime Login `nexact_platform_pilot_runtime`, sem ownership/superuser/create, conceder `nexact_founders_runtime` e guardar sua senha como secret sealed.
5. Alterar `DATABASE_URL` da API para a Runtime Login pela private network; remover/rotacionar qualquer admin secret do serviço antes de domínio público.
6. Executar `pnpm founders:preflight` sob a Runtime Login. Deve provar privilégios mínimos, checksum, capacity 100, flags OFF e zero history.

Não configurar pre-deploy permanente com a credencial admin no serviço da API: isso deixaria capacidade de migration disponível ao runtime. Migrations futuras usam uma janela/job operacional separado e a credencial é removida/rotacionada antes da promoção.

## Gates técnicos no Railway

- Criar banco isolado terminando em `*_founders_test`; nunca usar o banco candidato.
- Definir `FOUNDERS_TEST_DATABASE_CONFIRMATION=DESTROY_ISOLATED_FOUNDERS_TEST_DATABASE` apenas na execução isolada e rodar T1–T14 contra PostgreSQL Railway real.
- Executar contract/regression tests e HTTP smoke; registrar PASS/FAIL/SKIP exatos.
- Executar reconciliation no candidato antes e depois dos testes; candidato deve permanecer em zero history.
- Habilitar backup Railway e fazer backup manual pré-piloto. Produzir `pg_dump` fora do Git quando viável.
- Restaurar em database/service separado e vazio, validar migrations/reconciliation e registrar `RESTORE_RECONCILIATION_PASS`.
- Rodar smoke HTTPS read-only, 401/403, ordinal rejeitado, second reviewer distinto, DDL/audit mutation negados e trusted proxy explícito.
- Verificar nos logs: success/failure, replay, capacity conflict, HOLD expirado, estado inválido, audit failure e outbox failure.
- Fechar ambos os flags ao final. Nenhum teste sintético ocorre no `FOUNDING_100` real.

## Domínio e TLS

Primeiro validar o domínio Railway gerado. Como não há hostname oficial de API no repositório, a proposta não vinculante é `api.nexact.com.br`. Depois do deploy técnico, adicionar o custom domain no Railway e criar no provedor DNS atual os registros CNAME e TXT exibidos pelo Railway. Não modificar `nexact.com.br`/Vercel nem comprar domínio.

Railway termina TLS e informa `X-Forwarded-Proto: https`; HTTP público é redirecionado. Validar certificado e o comportamento do proxy no endpoint real. O fluxo atual usa bearer JWT, não cookies de sessão.

## Backup, restore e custo

No Pro, habilitar no mínimo backup de volume diário e executar um backup manual pré-piloto. Fazer restore rehearsal em serviço/database separado; nunca restaurar por cima do candidato saudável. PITR pode ser habilitado se estiver disponível sem criar arquitetura adicional, mas não substitui o `pg_dump` portátil e o rehearsal.

Registrar no relatório o custo/uso exibido por `railway usage` ou dashboard. Não estimar valores antes de existir workspace, região e recursos selecionados.

## Referências Railway

- [Railway CLI e autenticação](https://docs.railway.com/cli/login)
- [Deploy local com `railway up`](https://docs.railway.com/cli/up)
- [PostgreSQL e reference variables](https://docs.railway.com/databases/postgresql)
- [Private networking](https://docs.railway.com/networking/private-networking)
- [Healthchecks](https://docs.railway.com/deployments/healthchecks)
- [Domínios e certificados](https://docs.railway.com/networking/domains/working-with-domains)
- [Backup e restore PostgreSQL](https://docs.railway.com/guides/postgres-backups-restores)

# NPL-DEPLOY-01 — Ambiente mínimo do Controlled Pilot

## Estado apurado

Não existe ambiente compartilhado provisionado ou identificável neste repositório. Não há remote Git, configuração de hosting, domínio, DNS, registry, secrets manager ou infraestrutura como código. Docker e clientes PostgreSQL também não estão disponíveis nesta estação. Portanto, este documento é o contrato executável do ambiente candidato; não é evidência de deploy.

O Founders permanece uma capability do backend NEXACT Platform. A base verificada é `29a0dd181daeddeea7034609d15d68f319cefd51`, descendente do MVP `4720faf652c75f3066cce2815ad4b978176694ba` e da Plataforma `4945aa2`.

## Topologia mínima

1. Um runtime para a imagem produzida pelo `Dockerfile`, executada como usuário não-root.
2. Um PostgreSQL persistente para o candidato, um banco isolado `*_founders_test` e um banco vazio separado para restore.
3. Um ingress HTTPS com certificado válido, logs acessíveis e health checks em `/v1/health/live` e `/v1/health/ready`.
4. Um mecanismo de secrets do provedor. Nenhum segredo deve ser colocado em arquivo versionado, argumento de processo ou relatório.
5. Backup PostgreSQL fora do Git e retenção mínima definida pelo operador.

O admin é servido na mesma origem em `/v1/founders/admin`; CORS não é necessário para este piloto. Se uma origem separada for introduzida, ela exige allowlist explícita antes do deploy. A sessão existente usa JWT em `Authorization`, não cookie; requisitos de cookie seguro não se aplicam ao fluxo atual.

## Identidades e configuração

O job de migration recebe temporariamente `DATABASE_URL` da Migration/Admin Role. A API recebe `DATABASE_URL` de uma Runtime Login separada, não proprietária, membro de `nexact_founders_runtime`. Nunca reutilizar a credencial de migration no runtime.

Variáveis obrigatórias da API:

| Grupo | Variáveis / regra |
| --- | --- |
| Ambiente | `NODE_ENV=production`, `APP_ENV=production`, `DATABASE_ENVIRONMENT=production`, `PRODUCTION_CONFIRMATION=NEXACT_PRODUCTION` |
| Banco | `DATABASE_URL` da Runtime Login; TLS do banco conforme política do provedor |
| Auth | `JWT_ISSUER`, `JWT_AUDIENCE`, `JWT_KEY_ID`, chaves Ed25519 em base64, `PASSWORD_PEPPER` e TTLs |
| Founders | listas UUID `FOUNDERS_REVIEWER_IDS`, `FOUNDERS_ADMISSION_IDS`, `FOUNDERS_SENSITIVE_IDS`, `FOUNDERS_OWNER_IDS` e `FOUNDERS_VERIFIED_PERSON_IDS`; vazias por padrão |
| Rede | `HOST=0.0.0.0` apenas dentro do runtime privado; `TRUSTED_PROXY_CIDRS` contém somente IPs/CIDRs reais do ingress |
| Gate | `PILOT_ENVIRONMENT_ID` identifica o candidato sem conter segredo |

RBAC mínimo: reviewer cria/revisa; admission operator gerencia HOLD e commit; sensitive reviewer aprova transições sensíveis; owner altera flags. Para uma ação com segunda revisão, solicitante e aprovador são UUIDs distintos. Support não recebe permissão Founder por padrão.

## Sequência de implantação

1. Registrar o identificador do ambiente, hostname, região, owners e janela de mudança.
2. Criar os três bancos/targets separados e as identidades Migration/Admin e Runtime.
3. Fazer backup inicial quando o banco candidato já contiver qualquer schema/dado.
4. Executar `pnpm db:migrate` com a Migration/Admin Role. Confirmar `0005_founder_mvp.sql` no histórico e checksum.
5. Aplicar `ops/founders-runtime-role.sql` com a identidade administrativa e conceder `nexact_founders_runtime` à Runtime Login.
6. Construir a imagem imutável do `Dockerfile`, publicar no registry autorizado e implantar a API com secrets do ambiente.
7. Configurar ingress HTTPS e somente então definir os CIDRs reais em `TRUSTED_PROXY_CIDRS`.
8. Com a Runtime Login, executar `pnpm founders:preflight`. O resultado candidato deve ser `PASS`, capacity 100, flags false e histórico zero.
9. No banco isolado `*_founders_test`, definir `FOUNDERS_TEST_DATABASE_CONFIRMATION=DESTROY_ISOLATED_FOUNDERS_TEST_DATABASE`, aplicar migrations e executar `pnpm founders:test`. Nunca apontar este comando ao candidato.
10. Executar backup real com `scripts/founder-backup-restore.ps1`; restaurar em destino vazio e separado; reaplicar grants, executar preflight/reconciliation e registrar `RESTORE_RECONCILIATION_PASS`.
11. Executar `scripts/founder-pilot-http-check.mjs` com tokens de sessão de teste fornecidos por canal seguro. Ele faz somente GETs e exige HTTPS.
12. Manter `applications_enabled=false` e `admissions_enabled=false`. Não existe formulário público, Interest List, checkout, oferta FD35 ou Pro 3D nesta entrega.

## Pausa e recuperação

Kill switch: usando owner autenticado e uma nova `Idempotency-Key`, enviar `POST /v1/admin/founders/configuration` com ambos os flags `false`. Isso bloqueia novas entradas/commits sem alterar memberships, números, RETIRED ou timestamps de HOLD.

Desastre: **STOP ADMISSIONS → backup/recovery → restore em destino separado → migrations/checksums → reconcile → investigar acknowledgements externos históricos → autorização humana para retomar**. Snapshot antigo nunca autoriza reciclar número já reconhecido.

## Evidências a preservar fora do Git

Registrar imagem/digest, horário UTC, operador, ambiente, migration version, resultados dos gates, identificador e SHA-256 do backup, identificador do restore e URL candidata. Não registrar tokens, passwords, URLs de banco ou chaves.

# P07 — APIs Centrais da Plataforma NEXACT

As APIs centrais são o meio oficial de comunicação entre os produtos do ecossistema NEXACT e os serviços da plataforma.

Nenhum produto deve acessar diretamente o banco de dados central. NexactCAD, NEXACT Admin, Website institucional e futuros aplicativos devem utilizar exclusivamente endpoints versionados.

## Base URL

Produção:

```txt
https://www.nexact.com.br/api/v1
```

## Descoberta e documentação

- Manifesto versionado: `GET /api/v1`
- OpenAPI: `GET /api/v1/openapi.json`
- Health check: `GET /api/health`

## Módulos oficiais

- Autenticação: `/api/v1/nexact-id/*`
- Usuários: `/api/v1/users`
- Organizações: `/api/v1/organizations`
- Convites organizacionais: `/api/v1/organizations/invitations/accept`, `/api/v1/organizations/invitations/decline`
- Produtos: `/api/v1/products`
- Planos: `/api/v1/plans`
- Licenciamento: `/api/v1/licensing/*`
- Dispositivos: `/api/v1/devices`
- Downloads: `/api/v1/downloads`
- Downloads latest/history/grants: `/api/v1/downloads/latest`, `/api/v1/downloads/history`, `/api/v1/downloads/:id`
- Distribuição: `/api/v1/distribution`
- Atualizações: `/api/v1/updates/check`
- Feedback: `/api/v1/feedback`, `/api/v1/feedbacks`
- NEXACT Founders Interest List: `/api/v1/founders/interest`
- NEXACT Founders Pilot Batch 01: `/api/admin/founders/interests`
- Admin Feedback: `/api/admin/feedback`, `/api/admin/feedback/:id/history`
- Admin Usuários: `/api/admin/users`
- Admin Organizações: `/api/admin/organizations`, `/api/admin/organizations/teams`, `/api/admin/organizations/invitations`, `/api/admin/organizations/members/:id`
- Admin Catálogo: `/api/admin/products`, `/api/admin/plans`, `/api/admin/catalog/features`, `/api/admin/catalog/packages`, `/api/admin/catalog/plan-features`
- Admin IAM/RBAC: `/api/admin/iam/roles`, `/api/admin/iam/permissions`, `/api/admin/iam/assignments`, `/api/admin/iam/role-permissions`, `/api/admin/iam/bootstrap`
- Admin Observabilidade: `/api/admin/observability`, `/api/admin/observability/logs`, `/api/admin/observability/audit`, `/api/admin/observability/metrics`, `/api/admin/observability/alerts`
- Portal do Desenvolvedor: `/api/v1/developer-portal`
- Configurações: `/api/v1/configurations`
- Auditoria: `/api/v1/audit`

Aliases de compatibilidade preservados:

- `/api/v1/apps`
- `/api/v1/companies`
- `/api/v1/feedbacks`
- `/api/v1/settings`

## Distribuição e atualizações

Endpoints oficiais:

- `GET /api/v1/downloads`
- `GET /api/v1/downloads/latest`
- `GET /api/v1/downloads/history`
- `GET /api/v1/downloads/:id`
- `GET /api/v1/distribution`
- `GET /api/v1/distribution/releases`
- `GET /api/v1/distribution/installers`
- `POST /api/v1/updates/check`

Esses endpoints centralizam instaladores, canais, plataformas, versões, release notes e manifestos assinados. Eles são a base para o NexactCAD e futuros produtos validarem atualizações sem acessar banco, storage ou CDN diretamente.

`GET /api/v1/downloads/:id` é a borda oficial para solicitar arquivos. Downloads protegidos validam sessão NEXACT ID e licença antes de retornar ou redirecionar para o arquivo.

## Feedback centralizado

Produtos como NexactCAD devem enviar sugestões, bugs, dúvidas, elogios, arquivos preparados e diagnósticos exclusivamente por `POST /api/v1/feedbacks`.

O NEXACT Admin consome a triagem por `GET /api/admin/feedback`, com autenticação via NEXACT ID, RBAC, pesquisa, filtros, status, prioridade, categoria e histórico auditável.

### NEXACT Founders Interest List

O Website institucional usa `POST /api/v1/founders/interest` para registrar interesse futuro no Founding 100.

Esse endpoint não cria candidatura, HOLD, Founder Membership, Founder Number, reserva de vaga ou prioridade ordinal. Os registros ficam separados por `metadata.kind = "founders_interest"` e podem ser consultados no Admin via `/admin/feedback?q=Founders%20Interest%20List`.

### NEXACT Founders Controlled Pilot

O NEXACT Admin usa APIs protegidas por NEXACT ID e RBAC para operar o Pilot Batch 01:

- `GET /api/admin/founders/interests`
- `POST /api/admin/founders/interests/{id}/invite`
- `POST /api/admin/founders/interests/{id}/convert`

O convite registra auditoria e e-mail transacional, mas não cria candidatura, HOLD, Founder Membership, Founder Number ou admissão.

A conversão cria uma candidatura controlada separada com `metadata.source = "CONTROLLED_PILOT_INTEREST_LIST"` e mantém elegibilidade, Second Review e admissão como etapas manuais futuras.

## Usuários e organizações

O gerenciamento central de identidade organizacional expõe consulta de usuários, organizações, equipes, membros e convites.

Produtos do ecossistema devem usar:

- `GET /api/v1/users` para consulta controlada de contas quando autorizado.
- `GET /api/v1/organizations` para organizações/workspaces.
- `POST /api/v1/organizations/invitations/accept` para aceite de convite.
- `POST /api/v1/organizations/invitations/decline` para recusa de convite.

O NEXACT Admin usa `/api/admin/users` e `/api/admin/organizations/*`, sempre com token NEXACT ID e validação server-side de perfil.

## Catálogo central

Produtos, serviços, módulos, planos, recursos, benefícios e pacotes são administrados pelo Catálogo Central.

O licenciamento consome este catálogo para derivar recursos disponíveis por plano/produto, evitando regras comerciais hardcoded nos aplicativos.

## Envelope padrão de sucesso

```json
{
  "ok": true,
  "data": {},
  "meta": {
    "apiVersion": "v1",
    "generatedAt": "2026-07-29T00:00:00.000Z",
    "requestId": "request-id"
  }
}
```

## Envelope padrão de erro

```json
{
  "ok": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dados inválidos."
  },
  "meta": {
    "apiVersion": "v1",
    "generatedAt": "2026-07-29T00:00:00.000Z",
    "requestId": "request-id"
  }
}
```

## Paginação, filtros e ordenação

Parâmetros suportados:

- `page`: página atual, começando em `1`;
- `limit`: limite por página, máximo `100`;
- `q` ou `search`: busca textual;
- `sort`: campo de ordenação;
- `order`: `asc` ou `desc`;
- `filter[campo]`: filtros preparados para expansão futura.

Exemplo:

```txt
GET /api/v1/products?page=1&limit=20&q=facil&sort=name&order=asc
```

## Segurança

As APIs centrais foram preparadas com:

- JWT via `Authorization: Bearer <token>`;
- refresh token no NEXACT ID;
- autorização baseada em perfis;
- rate limit por origem;
- CORS configurável por variável `API_CORS_ORIGIN`;
- validação server-side;
- logs e auditoria preparados;
- erros padronizados.

APIs administrativas em `/api/admin/*` exigem token e perfil administrativo.

## Observabilidade

O monitoramento administrativo é exposto por:

- `GET /api/admin/observability`
- `GET /api/admin/observability/logs`
- `GET /api/admin/observability/audit`
- `POST /api/admin/observability/metrics`
- `GET /api/admin/observability/alerts`
- `POST /api/admin/observability/alerts`

Esses endpoints centralizam logs, auditoria, métricas, saúde dos serviços e alertas operacionais.

## Portal do Desenvolvedor

O endpoint `GET /api/v1/developer-portal` expõe a documentação técnica oficial em formato consumível por futuras automações.

Ele retorna referência de APIs, guias de integração, arquitetura, versões, changelog e índice de pesquisa.

## IAM/RBAC central

Autorização administrativa é resolvida pelo módulo IAM/RBAC. Novas APIs devem validar permissões server-side usando permissões granulares e não apenas nomes de papéis.

Fluxo recomendado:

1. validar sessão NEXACT ID;
2. consultar permissão pelo IAM;
3. aplicar escopo quando necessário;
4. registrar eventos sensíveis em auditoria.

Endpoints administrativos:

- `GET /api/admin/iam/roles`
- `POST /api/admin/iam/roles`
- `POST /api/admin/iam/roles/:id/duplicate`
- `GET /api/admin/iam/permissions`
- `POST /api/admin/iam/assignments`
- `POST /api/admin/iam/role-permissions`
- `POST /api/admin/iam/bootstrap`

## Integrações

As APIs centrais integram:

- Banco de Dados Central via Prisma;
- NEXACT ID;
- Sistema de Licenciamento;
- Gerenciamento de Dispositivos;
- NEXACT Admin;
- Website institucional.

## Regras para produtos NEXACT

- Não acessar Prisma, Supabase ou PostgreSQL diretamente a partir de aplicativos.
- Sempre consumir `/api/v1`.
- Sempre enviar `Authorization` quando o endpoint exigir sessão.
- Sempre tratar `ok: false` e códigos HTTP.
- Nunca duplicar regra crítica no cliente.
- Usar `/api/v1/openapi.json` como fonte para geração futura de SDK.

## Evolução futura

- Swagger UI visual.
- SDK oficial TypeScript.
- SDK desktop para NexactCAD.
- Webhooks.
- API keys por produto.
- Escopos OAuth.
- Versionamento `v2` quando houver breaking changes.

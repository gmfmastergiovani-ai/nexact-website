# NEXACT Admin

O NEXACT Admin é o painel administrativo oficial da Plataforma NEXACT. Ele centraliza a operação do ecossistema em uma interface web modular, responsiva e alinhada ao Design System oficial.

## Módulos iniciais

- Dashboard executivo
- Usuários
- Organizações
- Perfis e permissões
- Produtos
- Licenças
- Dispositivos
- Feedback
- Downloads
- Auditoria
- Configurações

## Rotas principais

- `/admin`
- `/admin/dashboard`
- `/admin/users`
- `/admin/organizations`
- `/admin/roles`
- `/admin/products`
- `/admin/licenses`
- `/admin/devices`
- `/admin/feedback`
- `/admin/downloads`
- `/admin/audit`
- `/admin/settings`

As rotas de interface usam componentes reutilizáveis em `src/components/admin`. As operações sensíveis devem ocorrer por APIs protegidas, não por acesso direto ao banco pela interface.

## APIs administrativas

- `GET /api/admin/overview`
- `GET /api/admin/devices`
- `GET /api/admin/downloads`
- `GET /api/admin/feedback`
- `PATCH /api/admin/feedback/:id`
- `GET /api/admin/feedback/:id/history`
- `GET /api/admin/licenses`
- `GET /api/admin/users`
- `GET /api/admin/organizations`
- `POST /api/admin/organizations`
- `GET /api/admin/organizations/teams`
- `POST /api/admin/organizations/teams`
- `GET /api/admin/organizations/invitations`
- `POST /api/admin/organizations/invitations`
- `PATCH /api/admin/organizations/members/:id`
- `GET /api/admin/products`
- `POST /api/admin/products`
- `GET /api/admin/plans`
- `POST /api/admin/plans`
- `GET /api/admin/catalog/features`
- `POST /api/admin/catalog/features`
- `GET /api/admin/catalog/packages`
- `POST /api/admin/catalog/packages`
- `POST /api/admin/catalog/plan-features`
- `GET /api/admin/iam/roles`
- `POST /api/admin/iam/roles`
- `GET /api/admin/iam/permissions`
- `POST /api/admin/iam/assignments`
- `POST /api/admin/iam/role-permissions`
- `POST /api/admin/iam/bootstrap`

Todas as APIs administrativas exigem autenticação via NEXACT ID e validação administrativa server-side com `assertAdminUser`.

## IAM/RBAC

O módulo `/admin/roles` usa `iamService` para operar o sistema central de papéis, permissões, escopos, heranças e políticas. O catálogo oficial inclui papéis como `admin`, `support`, `developer`, `manager`, `moderator`, `finance`, `beta-tester`, `user` e `guest`.

As decisões administrativas agora utilizam permissões granulares como `iam:administer`, `users:administer`, `organizations:administer`, `products:administer`, `licenses:administer`, `downloads:administer`, `releases:administer`, `analytics:view` e `audit:view`.

Documentação complementar: `docs/IAM-RBAC.md`.

## Painel Central de Feedback

O módulo de feedback permite triagem por categoria, prioridade, status, canal, plataforma e produto. A página `/admin/feedback` apresenta indicadores, pesquisa, filtros rápidos, caixa de entrada operacional e endpoints de suporte para atualização futura por interface interativa.

## Central de Downloads

A página `/admin/downloads` apresenta a Central Oficial de Downloads com busca, filtros por produto/plataforma/canal/categoria/acesso, versões recomendadas, release notes, histórico por produto e endpoints de distribuição. A autorização de downloads protegidos é preparada por NEXACT ID e Sistema Central de Licenciamento.

## Monitoramento, logs e auditoria

As páginas `/admin/analytics`, `/admin/logs` e `/admin/audit` usam `observabilityService` para apresentar saúde dos serviços, métricas de runtime, erros recentes, alertas, logs técnicos e trilha permanente de auditoria.

APIs:

- `GET /api/admin/observability`
- `GET /api/admin/observability/logs`
- `GET /api/admin/observability/audit`
- `POST /api/admin/observability/metrics`
- `GET /api/admin/observability/alerts`
- `POST /api/admin/observability/alerts`

Documentação complementar: `docs/OBSERVABILITY-AUDIT.md`.

## Portal do Desenvolvedor

O NEXACT Admin e a equipe técnica passam a utilizar `/desenvolvedores` como fonte oficial da documentação técnica da plataforma.

O portal reúne APIs, guias, arquitetura, versionamento e histórico de alterações. A versão consumível por automações está disponível em `GET /api/v1/developer-portal`.

## Usuários e organizações

As páginas `/admin/users` e `/admin/organizations` foram conectadas ao serviço `identityManagementService`.

O módulo permite consultar contas NEXACT ID, organizações, equipes, membros e convites, preparando CRUD, suspensão, transferência de ownership, auditoria, licenciamento por organização e limites futuros de dispositivos por licença.

## Catálogo central

As páginas `/admin/products` e `/admin/plans` usam `catalogService` para exibir produtos, serviços, módulos, recursos, pacotes, planos, benefícios e vínculos com licenças.

O catálogo é consumido por APIs administrativas e pelo Sistema Central de Licenciamento para resolver recursos disponíveis por plano/produto.

## Segurança

O painel foi preparado com:

- proteção de APIs administrativas;
- IAM/RBAC central para papéis administrativos, escopos, herança e políticas;
- validação server-side;
- estrutura de auditoria;
- separação entre interface administrativa e serviços de backend;
- fallback seguro quando o banco ainda não está configurado no ambiente.

Papéis com leitura administrativa:

- `ADMIN`
- `DEVELOPER`
- `SUPPORT`

Papéis com escrita administrativa:

- `ADMIN`
- `DEVELOPER`

## Dashboard executivo

O dashboard utiliza `adminOverviewService` para gerar indicadores:

- usuários cadastrados;
- usuários ativos;
- organizações;
- produtos cadastrados;
- licenças ativas;
- licenças por tipo;
- dispositivos ativos;
- feedbacks recebidos;
- downloads realizados;
- últimos eventos de auditoria.

Quando `DATABASE_URL` não está configurada, o serviço retorna um modo `safe-fallback` para manter a interface operacional sem quebrar build, preview ou deploy.

## Fluxo administrativo

1. Administrador autentica pelo NEXACT ID.
2. A interface navega pelos módulos administrativos.
3. Ações sensíveis chamam APIs em `/api/admin/*`.
4. APIs validam sessão e papel administrativo.
5. Serviços consultam o banco central via Prisma.
6. Eventos críticos devem ser registrados em auditoria.

## Evolução futura

- paginação real por módulo;
- CRUD completo por entidade;
- busca server-side;
- filtros persistentes;
- realtime para indicadores;
- auditoria detalhada por ação;
- níveis avançados de permissão administrativa;
- integração com métricas, billing e IA operacional.

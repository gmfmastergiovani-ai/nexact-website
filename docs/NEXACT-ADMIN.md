# NEXACT Admin

O NEXACT Admin é o painel administrativo oficial da Plataforma NEXACT. Ele centraliza a operação do ecossistema em uma interface web modular, responsiva e alinhada ao Design System oficial.

## Módulos iniciais

- Dashboard executivo
- Usuários
- Organizações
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

Todas as APIs administrativas exigem autenticação via NEXACT ID e validação administrativa server-side com `assertAdminUser`.

## Painel Central de Feedback

O módulo de feedback permite triagem por categoria, prioridade, status, canal, plataforma e produto. A página `/admin/feedback` apresenta indicadores, pesquisa, filtros rápidos, caixa de entrada operacional e endpoints de suporte para atualização futura por interface interativa.

## Central de Downloads

A página `/admin/downloads` apresenta a Central Oficial de Downloads com busca, filtros por produto/plataforma/canal/categoria/acesso, versões recomendadas, release notes, histórico por produto e endpoints de distribuição. A autorização de downloads protegidos é preparada por NEXACT ID e Sistema Central de Licenciamento.

## Segurança

O painel foi preparado com:

- proteção de APIs administrativas;
- RBAC para papéis administrativos;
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

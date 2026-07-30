# Painel Central de Feedback — P10

O Painel Central de Feedback é o módulo oficial da Plataforma NEXACT para receber, organizar, classificar e acompanhar sugestões, bugs, dúvidas, elogios e solicitações enviados pelos produtos do ecossistema.

Inicialmente ele atende o NexactCAD, mas a estrutura foi criada para ser reutilizada por qualquer produto atual ou futuro da NEXACT.

## Objetivo

- Centralizar todo feedback em uma estrutura auditável.
- Registrar origem técnica do envio: produto, versão, canal, sistema operacional, arquitetura, idioma e usuário.
- Permitir triagem administrativa por status, prioridade e categoria.
- Preparar anexos, logs e diagnósticos para futuras integrações de storage.
- Evitar acesso direto ao banco pelos produtos. Todo consumo deve ocorrer via API.

## Modelo lógico

O módulo utiliza as entidades já existentes e expandidas no banco central:

- `Feedback`
- `FeedbackComment`
- `FeedbackAttachment`
- `AuditLog`
- `App`
- `User`

Campos adicionados em P10:

- `category`
- `productVersion`
- `channel`
- `platform`
- `architecture`
- `language`
- `diagnostics`
- `metadata`

## Categorias oficiais

- `bug`
- `suggestion`
- `question`
- `praise`
- `performance`
- `interface`
- `licensing`
- `update`
- `other`

## Status oficiais

- `new`
- `in-review`
- `in-development`
- `resolved`
- `published`
- `archived`

Internamente, os status são mapeados para o enum Prisma `FeedbackStatus`, preservando compatibilidade com status legados como `RECEIVED`, `TRIAGE`, `PLANNED`, `ANSWERED` e `CLOSED`.

## Prioridades

- `low`
- `medium`
- `high`
- `critical`

## APIs públicas

### `GET /api/v1/feedbacks`

Lista feedbacks com pesquisa e filtros preparados.

Filtros aceitos:

- `q`
- `filter[status]`
- `filter[category]`
- `filter[priority]`
- `filter[channel]`
- `filter[platform]`
- `filter[product]`
- `sort`
- `order`

### `POST /api/v1/feedbacks`

Recebe feedback dos produtos NEXACT.

Campos principais:

- `title`
- `description`
- `appId` ou `appSlug`
- `category`
- `priority`
- `productVersion`
- `channel`
- `platform`
- `architecture`
- `language`
- `diagnostics`
- `attachments`

## APIs administrativas

Todas as rotas administrativas exigem NEXACT ID e perfil administrativo compatível.

- `GET /api/admin/feedback`
- `POST /api/admin/feedback`
- `GET /api/admin/feedback/:id`
- `PATCH /api/admin/feedback/:id`
- `DELETE /api/admin/feedback/:id`
- `GET /api/admin/feedback/:id/history`

## Fluxo de atendimento

1. Produto envia feedback para `/api/v1/feedbacks`.
2. Plataforma registra origem técnica, usuário e anexos preparados.
3. NEXACT Admin lista o feedback em `/admin/feedback`.
4. Equipe classifica categoria, prioridade e status.
5. Observações internas são registradas em `FeedbackComment`.
6. Ações críticas são registradas em `AuditLog`.
7. Feedback pode ser resolvido, publicado ou arquivado.

## Integrações

- Banco de Dados Central via Prisma.
- NEXACT ID para autenticação administrativa.
- APIs Centrais para consumo por produtos.
- NEXACT Admin para triagem operacional.
- Sistema de Releases por meio de campos `productVersion` e `channel`.

## Pendências futuras

- Upload real de anexos para storage/CDN.
- Notificações automáticas ao usuário.
- Classificação assistida por IA.
- Fluxos customizados por produto.
- SLA por categoria e prioridade.
- Dashboard analítico de feedbacks por release.

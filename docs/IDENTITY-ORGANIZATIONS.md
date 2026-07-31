# P12 — Gerenciamento Central de Usuários e Organizações

Este módulo centraliza a governança de usuários, organizações, equipes, membros e convites da Plataforma NEXACT.

Ele foi criado para atender inicialmente o NexactCAD e permanecer reutilizável para todos os produtos atuais e futuros do ecossistema.

## Objetivo

- Gerenciar contas NEXACT ID.
- Vincular usuários a organizações.
- Organizar membros por equipes.
- Controlar convites por e-mail.
- Preparar ownership, administração, suspensão, remoção e transferência.
- Integrar com licenciamento, dispositivos, auditoria, Admin e APIs centrais.

Nenhum aplicativo deve acessar diretamente o banco. Todo produto deve consumir as APIs oficiais.

## Entidades

| Entidade                 | Finalidade                                                                   |
| ------------------------ | ---------------------------------------------------------------------------- |
| `User`                   | Conta central do NEXACT ID.                                                  |
| `Company`                | Organização, empresa, pessoa, escritório, instituição ou estrutura custom.   |
| `OrganizationMember`     | Vínculo entre usuário e organização, com papel e status.                     |
| `OrganizationTeam`       | Equipe interna de uma organização.                                           |
| `OrganizationInvitation` | Convite controlado por token, e-mail, papel, validade e status.              |
| `AuditLog`               | Registro de eventos críticos: criação, convite, aceite, recusa e alterações. |

## Tipos de organização

- `individual`
- `company`
- `office`
- `institution`
- `custom`

## Papéis de membros

- `owner`
- `admin`
- `member`
- `billing`
- `viewer`

## Status de convites

- `pending`
- `accepted`
- `declined`
- `canceled`
- `expired`

## APIs administrativas

Todas exigem NEXACT ID e perfil administrativo.

- `GET /api/admin/users`
- `GET /api/admin/organizations`
- `POST /api/admin/organizations`
- `GET /api/admin/organizations/teams`
- `POST /api/admin/organizations/teams`
- `PATCH /api/admin/organizations/teams/:id`
- `DELETE /api/admin/organizations/teams/:id`
- `GET /api/admin/organizations/invitations`
- `POST /api/admin/organizations/invitations`
- `DELETE /api/admin/organizations/invitations/:id`
- `PATCH /api/admin/organizations/members/:id`

## APIs públicas/versionadas

- `GET /api/v1/users`
- `GET /api/v1/organizations`
- `GET /api/v1/companies`
- `POST /api/v1/organizations/invitations/accept`
- `POST /api/v1/organizations/invitations/decline`

## Fluxo de convite

1. Administrador cria convite para uma organização.
2. A plataforma gera token único e validade.
3. O convite permanece com status `pending`.
4. O usuário aceita ou recusa pela API versionada.
5. Em caso de aceite com sessão NEXACT ID, a plataforma cria ou reativa `OrganizationMember`.
6. Todo evento crítico é registrado em auditoria.

## Segurança

- Validação server-side com Zod.
- Proteção administrativa com `assertAdminUser` e `assertAdminWriteUser`.
- Token único por convite.
- Expiração de convites.
- Proteção contra duplicidade de membros com índice único por organização e usuário.
- Soft delete/status preparado para organizações, equipes e membros.
- Auditoria em ações críticas.

## Interface administrativa

- `/admin/users`: visão de contas, status, papéis, organizações, licenças e dispositivos.
- `/admin/organizations`: visão de organizações, equipes, convites e membros.

As páginas usam os serviços centrais diretamente no servidor e documentam os endpoints que deverão alimentar futuras interações client-side.

## Integrações preparadas

- NEXACT ID.
- Sistema Central de Licenciamento.
- Gerenciamento de Dispositivos.
- NEXACT Admin.
- APIs Centrais.
- Auditoria.
- Futuros níveis de RBAC por organização/equipe.

## Pendências futuras

- Envio real de e-mail de convite organizacional.
- Tela interativa para criação/edição em modais.
- Paginação real.
- Histórico detalhado por usuário e organização.
- Transferência completa de ownership pela interface.
- RBAC granular por organização.
- Limites de membros/dispositivos por plano/licença.

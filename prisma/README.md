# NEXACT Prisma — Banco de Dados Central

## Arquivos

- `schema.prisma`: modelo oficial do Banco de Dados Central.
- `migrations/000001_init/migration.sql`: baseline SQL completo gerado pelo Prisma.
- `seed.mjs`: seed inicial para desenvolvimento/homologação.

## Comandos

```bash
npm run db:generate
npm run db:validate
npm run db:migrate:dev
npm run db:migrate:deploy
npm run db:seed
```

## Variáveis

Configurar em `.env.local` ou no provedor de deploy:

```bash
DATABASE_URL=
DIRECT_URL=
DATABASE_SHADOW_URL=
```

## Entidades centrais

- Organizações: `Company`
- Usuários e NEXACT ID: `User`, `NexactIdentity`, `AuthAccount`, `AuthToken`
- Produtos: `App`
- Licenças: `Plan`, `License`, `LicenseHistory`, `Subscription`
- Dispositivos: `UserDevice`
- Downloads e instaladores: `Download`, `InstallerPackage`
- Atualizações: `ProductRelease`
- Feedback: `Feedback`, `FeedbackComment`, `FeedbackAttachment`
- Auditoria e logs: `AuditLog`, `ApplicationLog`, `PlatformEvent`
- Configurações: `Setting`, `OrganizationSetting`

## Convenções

- Usar PostgreSQL/Supabase como banco oficial.
- Manter `deletedAt` para soft delete em entidades operacionais.
- Usar enums para estados oficiais.
- Não persistir tokens em texto puro; utilizar campos `*Hash`.
- Relacionamentos devem preservar consistência referencial e evitar cascata indevida em dados auditáveis.
- Não versionar segredos em `.env.example`.
- Supabase Auth poderá preencher `User.supabaseAuthId`, mas NEXACT ID é representado por `User.nexactId` e `NexactIdentity`.

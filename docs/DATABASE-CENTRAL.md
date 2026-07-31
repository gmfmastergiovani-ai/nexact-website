# P02 — Banco de Dados Central da Plataforma NEXACT

## Objetivo

Implementar a estrutura definitiva do Banco de Dados Central da Plataforma NEXACT, preparada para atender inicialmente o NexactCAD e, futuramente, todos os produtos e serviços do ecossistema.

Nenhuma página pública depende diretamente desta documentação ou da migration para renderizar.

## ORM oficial

O ORM oficial é Prisma.

Arquivos principais:

- `prisma/schema.prisma`
- `prisma/migrations/000001_init/migration.sql`
- `prisma/seed.mjs`
- `prisma.config.ts`

## Banco oficial

PostgreSQL com Supabase como ambiente preferencial.

## Entidades implementadas

| Domínio              | Entidades                                                                                            |
| -------------------- | ---------------------------------------------------------------------------------------------------- |
| Organizações         | `Company`, `OrganizationSetting`, `OrganizationMember`, `OrganizationTeam`, `OrganizationInvitation` |
| Usuários / NEXACT ID | `User`, `NexactIdentity`, `AuthAccount`, `AuthToken`, `UserProfile`, `UserPreference`, `UserSession` |
| Produtos             | `App`, `ProductFeature`, `CommercialPackage`, `PackageProduct`                                       |
| Licenciamento        | `Plan`, `PlanFeature`, `PlanBenefit`, `PackagePlan`, `License`, `LicenseHistory`, `Subscription`     |
| Dispositivos         | `UserDevice`                                                                                         |
| Downloads            | `Download`, `InstallerPackage`                                                                       |
| Atualizações         | `ProductRelease`                                                                                     |
| Feedback             | `Feedback`, `FeedbackComment`, `FeedbackAttachment`                                                  |
| Documentação         | `DocumentationCategory`, `DocumentationArticle`                                                      |
| Notificações         | `Notification`                                                                                       |
| Auditoria e logs     | `AuditLog`, `ApplicationLog`, `PlatformEvent`                                                        |
| Configurações        | `Setting`                                                                                            |
| IA                   | `AIJob`                                                                                              |

## Segurança preparada

A modelagem inclui campos para:

- Hash de senha: `User.passwordHash`
- Provedores de autenticação: `AuthAccount`
- Tokens seguros por hash: `AuthToken.tokenHash`
- Sessões: `UserSession`
- Dispositivos: `UserDevice`
- Auditoria: `AuditLog`
- Configurações sensíveis: `OrganizationSetting.encrypted`
- Convites organizacionais: `OrganizationInvitation.token`
- Vínculos únicos por organização/usuário: `OrganizationMember`

As regras reais de autenticação, criptografia e autorização serão implementadas em sprints específicas.

## Convenções adotadas

- IDs `cuid()` por padrão.
- `createdAt` e `updatedAt` em entidades mutáveis.
- `deletedAt` para soft delete onde aplicável.
- Índices em chaves de busca, status e relações frequentes.
- Constraints únicas para slugs, identificadores externos e relações críticas.
- Enums para estados oficiais.
- Tokens e credenciais representados por hash, nunca por valor bruto.

## Seeds iniciais

O seed cria:

- Workspace demo da NEXACT.
- Usuário administrador demo com NEXACT ID.
- Conta de autenticação NEXACT ID demo.
- Planos Gratuito, Premium e Empresarial.
- Aplicativos oficiais do Ecossistema Fácil.
- Produto inicial `NexactCAD`.
- Releases e instaladores placeholders registrados como metadados.
- Licença trial demo para NexactCAD.
- Dispositivo demo vinculado ao NexactCAD.
- Configurações globais e de organização.
- Registro de auditoria do seed.

## Catálogo central

A partir da P13, `App` representa produtos, serviços e módulos comerciais. `Plan` representa a oferta comercial e `ProductFeature`/`PlanFeature` definem quais recursos ficam disponíveis por plano.

Licenças podem receber recursos explicitamente ou herdar recursos do catálogo central no momento da criação.

## Execução

Com banco configurado:

```bash
npm run db:generate
npm run db:validate
npm run db:migrate:deploy
npm run db:seed
```

Para desenvolvimento:

```bash
npm run db:migrate:dev
```

## Observação operacional

No ambiente local desta sprint, `DATABASE_URL` não estava configurada e não havia PostgreSQL local disponível. A migration SQL foi gerada e validada offline pelo Prisma; a execução real deve ocorrer em ambiente com PostgreSQL/Supabase configurado.

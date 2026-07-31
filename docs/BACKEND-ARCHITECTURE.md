# NEXACT Backend Architecture

## Atualização P04 — Gerenciamento de Dispositivos

O módulo central de dispositivos foi implementado com APIs autenticadas,
integração com NEXACT ID e consulta administrativa preparada para o NEXACT
Admin.

Documentação complementar: `docs/DEVICE-MANAGEMENT.md`.

## Atualização P05 — Sistema Central de Licenciamento

O módulo central de licenciamento foi implementado como fonte server-side de
decisão sobre uso de produtos, planos, vigência, limites de dispositivos e
status de licença.

Documentação complementar: `docs/LICENSING-SYSTEM.md`.

## Atualização P14 — IAM/RBAC Central

O sistema central de perfis, papéis e permissões foi implantado com modelos
Prisma, serviço de autorização, APIs administrativas, página `/admin/roles`,
herança, escopos, políticas preparadas para ABAC e auditoria de decisões
críticas.

Documentação complementar: `docs/IAM-RBAC.md`.

## Atualização P15 — Monitoramento e Observabilidade

A infraestrutura central de observabilidade foi implantada com logs técnicos,
auditoria permanente, métricas operacionais, alertas, dashboard administrativo
e APIs protegidas.

Documentação complementar: `docs/OBSERVABILITY-AUDIT.md`.

## Atualização P16 — Portal do Desenvolvedor

O Portal do Desenvolvedor foi implantado como fonte oficial de documentação
técnica, reunindo APIs, guias, arquitetura, versionamento, changelog e pesquisa.

Documentação complementar: `docs/DEVELOPER-PORTAL.md`.

Esta documentação descreve a infraestrutura técnica preparada para a Plataforma NEXACT. A Sprint cria contratos, camadas e endpoints mock sem alterar páginas existentes e sem conectar banco, autenticação ou pagamentos reais.

## Objetivo

Preparar a plataforma para produção com uma arquitetura modular, segura, escalável e compatível com múltiplos aplicativos do ecossistema NEXACT.

## Camadas

```txt
src/server/
├── api/              # Helpers de resposta HTTP
├── auth/             # Estratégias, providers, RBAC e tokens
├── config/           # Variáveis de ambiente e feature flags
├── database/         # Arquitetura conceitual Prisma/PostgreSQL/Supabase
├── domain/           # Modelos de domínio em TypeScript
├── events/           # Eventos de domínio e event bus
├── mock/             # Dados simulados temporários
├── observability/    # Logs e health check
├── repositories/     # Contratos e implementação em memória
├── security/         # Políticas de segurança
├── services/         # Serviços por domínio
├── storage/          # Abstração para S3, Supabase Storage e R2
└── testing/          # Estratégia de testes
```

## Domínios estruturados

- Usuários
- Empresas
- Aplicativos
- Licenças
- Assinaturas
- Planos
- Feedbacks
- Painel Central de Feedback com categorias, status, prioridade, origem técnica,
  anexos preparados e histórico auditável.
- Downloads
- Central de Downloads com catálogo, filtros, histórico, release notes, recomendados,
  autorização por licença e auditoria de eventos.
- Documentação
- Notificações
- Autenticação
- IAM/RBAC com perfis, papéis, permissões, escopos, herança e políticas.
- Auditoria
- Observabilidade com logs, métricas, alertas e diagnóstico operacional.
- Portal do Desenvolvedor com documentação técnica, API reference e guias.
- Logs
- IA
- Configurações

## Serviços

Serviços preparados:

- `UserService`
- `CompanyService`
- `AppService`
- `LicenseService`
- `SubscriptionService`
- `PlanService`
- `FeedbackService`
- `DownloadService`
- `DocumentationService`
- `NotificationService`
- `AuthService`
- `AIService`

Os serviços utilizam repositories por contrato, permitindo trocar a implementação em memória por Prisma/Supabase futuramente.

## Repositories

A camada de repository define um contrato genérico:

- `create`
- `findById`
- `list`
- `update`
- `delete`

Nesta Sprint, a implementação `InMemoryRepository` sustenta os endpoints mock. Ela não deve ser usada como persistência definitiva.

## APIs REST mock

Endpoints preparados:

- `GET /api/health`
- `GET /api/v1/users`
- `GET /api/v1/companies`
- `GET /api/v1/apps`
- `GET /api/v1/licenses`
- `GET /api/v1/subscriptions`
- `GET /api/v1/plans`
- `GET /api/v1/feedbacks`
- `POST /api/v1/feedbacks`
- `GET /api/admin/feedback`
- `PATCH /api/admin/feedback/:id`
- `GET /api/admin/feedback/:id/history`
- `GET /api/v1/downloads`
- `GET /api/v1/downloads/latest`
- `GET /api/v1/downloads/history`
- `GET /api/v1/downloads/:id`
- `GET /api/v1/documentation`
- `GET /api/v1/notifications`
- `GET /api/v1/auth`
- `GET /api/v1/audit`
- `GET /api/v1/logs`
- `GET /api/v1/ai`
- `GET /api/v1/settings`

Todos retornam dados simulados ou descrições de arquitetura.

## Autenticação preparada

Arquitetura preparada para:

- JWT
- Refresh Token com rotação
- OAuth
- Google
- Microsoft
- GitHub
- Apple
- Magic Link
- 2FA
- RBAC

Nenhum provider real foi conectado nesta Sprint.

## Banco de dados

Compatibilidade planejada:

- PostgreSQL
- Supabase
- Prisma

As migrations definitivas ainda não foram criadas. A modelagem atual deve orientar a futura criação do `schema.prisma`.

## Eventos

Eventos previstos:

- `UserCreated`
- `LicenseActivated`
- `FeedbackCreated`
- `AppDownloaded`
- `SubscriptionRenewed`

O event bus atual é em memória e serve como contrato inicial.

## Storage

Abstração compatível com:

- Amazon S3
- Supabase Storage
- Cloudflare R2

Downloads e arquivos futuros devem ser associados a IDs/refs, não a caminhos absolutos locais.

## Segurança

Políticas documentadas em código para:

- Rate limit
- CSRF
- CORS
- Headers seguros
- Sanitização
- Validação na borda da API

Bibliotecas concretas devem ser escolhidas na Sprint de backend real.

## Observabilidade

Preparado para:

- Health check
- Logs estruturados
- Auditoria
- Monitoramento futuro

## Testes

Estratégia preparada para:

- Unitários
- Integração
- E2E

Candidatos previstos: Vitest e Playwright.

## Próxima etapa recomendada

Criar o `schema.prisma`, conectar Supabase/PostgreSQL em ambiente de desenvolvimento e substituir gradualmente os repositories em memória por implementations reais.

## Atualização — integração real preparada

A plataforma agora possui:

- Prisma instalado e configurado.
- Supabase JS instalado.
- `prisma/schema.prisma` com modelos, relacionamentos, índices, constraints e soft delete.
- `prisma/seed.mjs` para dados iniciais.
- Clients reais para Prisma e Supabase.
- Supabase Auth preparado para login, cadastro e recuperação de senha.
- Supabase Storage preparado para URLs assinadas.
- Middleware global com headers de segurança.
- Endpoints principais alternando entre Prisma real e fallback mock quando `DATABASE_URL` não existir.

### Importante

Sem `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY`, a aplicação permanece em modo seguro local/mock. Para homologação, configurar essas variáveis em `.env.local` ou no provedor de deploy.

### Scripts de banco

```bash
npm run db:generate
npm run db:validate
npm run db:migrate:dev
npm run db:migrate:deploy
npm run db:seed
```

### Namespaces de API

- Public: rotas públicas existentes e leitura de catálogo quando aplicável.
- Authenticated: `/api/v1/users`, `/api/v1/feedbacks`, `/api/v1/notifications`.
- Admin: preparado para `/api/admin/*`.
- Internal: preparado para `/api/internal/*`.

## Atualização PMC-001.10 — início da Fase 2

A arquitetura passa a considerar a Plataforma NEXACT como backend compartilhado para produtos do ecossistema. O primeiro consumidor previsto é o NexactCAD, sem acoplamento exclusivo a esse produto.

Foram adicionados:

- Registro lógico da Fase 2 em `src/modules/phase-2`.
- Contratos de domínio para dispositivos, instaladores e atualizações.
- Documentação específica em `docs/PHASE-2-ARCHITECTURE.md`.

### Novos domínios preparados

- `Device`: ativação, confiança, vínculo com usuário, empresa, licença e produto.
- `InstallerPackage`: distribuição de instaladores por plataforma, canal, versão e checksum.
- `ProductRelease`: releases, canais, rollout, changelog e compatibilidade.

### Preservação obrigatória

Esta preparação não altera páginas públicas, URLs, SEO, navegação, layouts ou funcionalidades existentes. A Fase 2 deve evoluir o backend de forma independente da experiência institucional.

## Atualização P01 — infraestrutura central implantada

A Plataforma NEXACT agora possui uma camada central em `src/platform`, responsável por contratos globais e independentes de UI.

Essa camada centraliza:

- Configuração da plataforma.
- Manifesto de módulos.
- Limites entre site institucional, plataforma, backend, APIs, serviços, administração e recursos compartilhados.
- Contratos de erro.
- Contratos de log.
- Tipagens comuns.
- Utilitários puros.

Documentação complementar: `docs/PLATFORM-INFRASTRUCTURE.md`.

## Atualização P02 — Banco de Dados Central

A modelagem Prisma foi consolidada como Banco de Dados Central da Plataforma NEXACT.

Foram adicionados e/ou consolidados domínios para:

- NEXACT ID.
- Contas de autenticação.
- Tokens seguros.
- Organizações.
- Produtos.
- Licenças e assinaturas.
- Dispositivos.
- Downloads e instaladores.
- Releases e atualizações.
- Feedback.
- Auditoria, logs e eventos.
- Configurações globais e organizacionais.

Documentação complementar: `docs/DATABASE-CENTRAL.md`.

## P06 — NEXACT Admin

A Sprint P06 adicionou a camada administrativa oficial da Plataforma NEXACT sem alterar a experiência pública.

Estrutura preparada:

- interface modular em `/admin`;
- módulos de usuários, organizações, produtos, licenças, dispositivos, feedback, downloads, auditoria e configurações;
- API protegida `GET /api/admin/overview`;
- serviço `adminOverviewService` para métricas executivas;
- validação administrativa server-side via `assertAdminUser`;
- permissões administrativas mapeadas em `adminRoutePermissions`;
- fallback seguro quando o banco central ainda não está configurado no ambiente.

As operações administrativas devem evoluir sempre por APIs da Plataforma e serviços server-side, evitando dependência de acesso direto ao banco pela interface.

## P07 — APIs Centrais

A Sprint P07 consolidou a camada oficial e versionada de APIs da Plataforma NEXACT.

Estrutura adicionada:

- manifesto em `GET /api/v1`;
- documentação OpenAPI em `GET /api/v1/openapi.json`;
- contratos padronizados de resposta com `ok`, `data`, `error` e `meta`;
- metadados com versão, data de geração e `requestId`;
- parser centralizado de paginação, filtros, busca e ordenação;
- aliases oficiais para Organizações, Produtos, Configurações e Feedback;
- CORS configurável e resposta `OPTIONS`;
- rate limit básico no proxy para proteção contra abuso.

As APIs centrais passam a ser o canal oficial para NexactCAD, NEXACT Admin, Website institucional e futuros produtos, preservando a regra de que nenhum aplicativo deve acessar diretamente o banco central.

## P08 — Distribuição e Atualizações

A Sprint P08 adicionou a infraestrutura oficial de distribuição de instaladores e gerenciamento de atualizações.

Estrutura criada:

- serviço `distributionService`;
- catálogo em `GET /api/v1/distribution`;
- releases em `GET /api/v1/distribution/releases`;
- instaladores em `GET /api/v1/distribution/installers`;
- verificação de atualização em `POST /api/v1/updates/check`;
- rota administrativa protegida `GET /api/admin/downloads`;
- manifesto de atualização assinado com HMAC-SHA256;
- documentação em `docs/DISTRIBUTION-UPDATES.md`.

A infraestrutura suporta múltiplos produtos, plataformas, arquiteturas e canais, com fallback seguro quando o banco central ainda não possui releases publicadas.

### P11 — Central de Downloads

A Sprint P11 adicionou a Central Oficial de Downloads:

- serviço `downloadCenterService`;
- interface `/admin/downloads`;
- catálogo em `GET /api/v1/downloads`;
- versão recomendada em `GET /api/v1/downloads/latest`;
- histórico em `GET /api/v1/downloads/history`;
- solicitação de arquivo em `GET /api/v1/downloads/:id`;
- API administrativa protegida `GET /api/admin/downloads`;
- validação de acesso por sessão, licença e perfil administrativo;
- auditoria de solicitações como `download.requested`.

## P09 — Gerenciamento de Releases

A Sprint P09 adicionou o sistema administrativo central para gerenciar releases.

Estrutura criada:

- serviço `releaseManagementService`;
- interface `/admin/releases`;
- APIs protegidas em `/api/admin/releases`;
- criação, edição, publicação, cancelamento e clonagem de releases;
- histórico em `/api/admin/releases/:id/history`;
- validação server-side com Zod;
- registro de auditoria em `AuditLog`;
- documentação em `docs/RELEASE-MANAGEMENT.md`.

O fluxo usa as tabelas `ProductRelease` e `InstallerPackage` já existentes no Banco de Dados Central e mantém a distribuição pública através das APIs da Sprint P08.

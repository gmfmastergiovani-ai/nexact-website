# PMC-001.10 — Fase 2 da Plataforma NEXACT

## Contexto

A Fase 2 prepara a Plataforma NEXACT para deixar de ser apenas um site institucional com catálogo público e passar a sustentar a infraestrutura central do ecossistema.

O primeiro consumidor previsto dessa infraestrutura é o NexactCAD, mas a arquitetura deve permanecer genérica para todos os produtos atuais e futuros da NEXACT.

Esta etapa não altera funcionalidades, páginas públicas, navegação, SEO ou experiência do usuário final.

## Objetivos da Fase 2

- Banco de Dados Central
- NEXACT ID
- NEXACT Admin
- APIs
- Licenciamento
- Gerenciamento de Dispositivos
- Distribuição de Instaladores
- Atualizações
- Feedback
- Suporte a futuros produtos do ecossistema

## Organização da solução

```txt
src/
├── app/                    # Rotas públicas, portal, admin e API handlers
├── components/             # Design System e componentes visuais
├── data/                   # Dados estáticos e conteúdo institucional
├── modules/
│   └── phase-2/            # Registro lógico dos módulos da plataforma
└── server/                 # Backend compartilhado
    ├── admin/              # Permissões e operação administrativa
    ├── api/                # Helpers HTTP
    ├── auth/               # NEXACT ID, Supabase Auth e estratégias
    ├── config/             # Environment e feature flags
    ├── database/           # Prisma e PostgreSQL/Supabase
    ├── domain/             # Modelos de domínio
    ├── events/             # Eventos e event bus
    ├── middleware/         # Rate limit, RBAC e políticas de borda
    ├── observability/      # Health, logs e monitoramento
    ├── repositories/       # Contratos de persistência
    ├── security/           # Políticas de segurança
    ├── services/           # Serviços por domínio
    ├── storage/            # Supabase Storage/S3/R2
    ├── supabase/           # Clients Supabase
    ├── testing/            # Estratégia de testes
    └── validation/         # Schemas e validação
```

## Módulos preparados

| Módulo                   | Estado    | Responsabilidade                                                       |
| ------------------------ | --------- | ---------------------------------------------------------------------- |
| Backend                  | Existente | Serviços, domínios, repositories, eventos, segurança e observabilidade |
| APIs                     | Existente | Endpoints REST versionados em `src/app/api`                            |
| Banco de Dados Central   | Existente | PostgreSQL, Supabase e Prisma                                          |
| NEXACT ID                | Preparado | Identidade única, sessão, preferências, dispositivos e acesso          |
| NEXACT Admin             | Existente | Operação administrativa, auditoria e RBAC                              |
| Produtos                 | Existente | Catálogo, metadados, disponibilidade e produtos futuros                |
| Licenciamento            | Existente | Planos, licenças, assinaturas e limites                                |
| Dispositivos             | Preparado | Ativação, revogação, fingerprint, confiança e histórico                |
| Downloads e Instaladores | Preparado | Pacotes, plataformas, checksums e links seguros                        |
| Atualizações             | Preparado | Releases, canais, changelog e rollout                                  |
| Feedback                 | Existente | Feedback público, beta, admin e vinculado a produtos                   |

## Novos contratos de domínio

Foram preparados contratos TypeScript para a Fase 2:

- `Device`
- `InstallerPackage`
- `ProductRelease`

Esses contratos ficam em `src/server/domain` e não criam tabelas, migrations ou APIs novas nesta etapa.

## Limites preservados

- O site institucional continua em `src/app`.
- O catálogo público e as páginas existentes permanecem com as mesmas URLs.
- A navegação pública não foi alterada.
- SEO, canonical, Open Graph, sitemap e robots permanecem sob os arquivos existentes.
- Nenhuma funcionalidade de negócio nova foi ativada nesta etapa.

## Diretrizes para próximas sprints

1. Criar migrations incrementais apenas quando os contratos forem aprovados.
2. Implementar APIs reais por domínio sem quebrar `/api/v1`.
3. Conectar NEXACT ID ao consumo do NexactCAD.
4. Criar fluxo de ativação de dispositivo vinculado a licença.
5. Preparar distribuição de instaladores com storage seguro e checksum.
6. Criar manifesto de atualização por produto e canal.
7. Integrar feedback com produto, versão, dispositivo e usuário.

## Critério de compatibilidade

Toda evolução da Fase 2 deve passar por:

```bash
npm run lint
npm run typecheck
npm run build
```

Quando aplicável, também executar:

```bash
npm run test
npm run assets:validate
```

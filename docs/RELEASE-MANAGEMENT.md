# P09 — Sistema de Gerenciamento de Releases

O Sistema de Gerenciamento de Releases permite organizar, criar, editar, publicar, cancelar, clonar e auditar versões dos produtos da Plataforma NEXACT.

O primeiro produto atendido é o NexactCAD, mas o fluxo é genérico para qualquer produto do ecossistema.

## Interface administrativa

- `/admin/releases`

## APIs administrativas

Todas as rotas exigem NEXACT ID e perfil administrativo.

- `GET /api/admin/releases`
- `POST /api/admin/releases`
- `GET /api/admin/releases/:id`
- `PATCH /api/admin/releases/:id`
- `DELETE /api/admin/releases/:id`
- `POST /api/admin/releases/:id/publish`
- `POST /api/admin/releases/:id/cancel`
- `POST /api/admin/releases/:id/clone`
- `GET /api/admin/releases/:id/history`

## Funcionalidades

- Cadastro de nova versão.
- Edição de versão.
- Publicação imediata.
- Agendamento de publicação por `scheduledAt`.
- Cancelamento de publicação.
- Clonagem de release existente.
- Histórico por auditoria.
- Controle por canal.
- Associação de instaladores e checksums.

## Canais

- `development`
- `preview`
- `beta`
- `stable`

Internamente, o canal `development` é persistido como `INTERNAL` para compatibilidade com o schema Prisma atual.

## Release notes

O payload administrativo aceita release notes estruturadas:

- `summary`
- `newFeatures`
- `improvements`
- `fixes`
- `breakingChanges`
- `specialNotes`
- `locale`

Nesta fase, as notas são persistidas em texto formatado no campo `releaseNotes`, mantendo compatibilidade com o schema atual. O formato já prepara evolução futura para múltiplos idiomas em estrutura dedicada.

## Exemplo de criação

```json
{
  "appSlug": "nexactcad",
  "version": "0.2.0",
  "channel": "stable",
  "title": "NexactCAD 0.2.0",
  "publishNow": false,
  "rolloutPercentage": 0,
  "releaseNotes": {
    "locale": "pt-BR",
    "summary": "Primeira release operacional do NexactCAD.",
    "newFeatures": ["Gerenciamento central de versão"],
    "improvements": [],
    "fixes": [],
    "breakingChanges": [],
    "specialNotes": []
  },
  "installers": [
    {
      "platform": "windows",
      "architecture": "x64",
      "fileName": "nexactcad-setup-0.2.0-windows-x64.exe",
      "checksum": "sha256-pendente",
      "requiresLicense": true
    }
  ]
}
```

## Auditoria

As ações abaixo registram `AuditLog`:

- `ReleaseCreated`
- `ReleaseCreatedAndPublished`
- `ReleaseUpdated`
- `ReleasePublished`
- `ReleasePublicationCanceled`
- `ReleaseCloned`

## Integrações

- NEXACT Admin.
- APIs Centrais.
- Sistema de Distribuição.
- Sistema de Atualizações.
- Tabelas Prisma `ProductRelease`, `InstallerPackage` e `AuditLog`.

## Pendências futuras

- Formulário visual conectado à sessão administrativa.
- Upload real de instaladores.
- Validação de assinatura digital do binário.
- Storage/CDN com URLs assinadas.
- Comparação visual entre versões.
- Release notes multilíngues normalizadas em tabela própria.

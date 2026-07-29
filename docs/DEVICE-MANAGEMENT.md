# Gerenciamento de Dispositivos

O módulo de Gerenciamento de Dispositivos centraliza os dispositivos vinculados
ao NEXACT ID. Ele atende inicialmente o NexactCAD, mas foi projetado para
qualquer produto atual ou futuro do ecossistema NEXACT.

## Objetivos

- Registrar dispositivos automaticamente.
- Associar cada dispositivo a uma conta NEXACT ID.
- Controlar autorização, revogação e remoção lógica.
- Registrar primeira ativação, último acesso, sistema operacional e versão do aplicativo.
- Preparar a futura limitação de dispositivos por licença.
- Permitir consulta administrativa pelo NEXACT Admin.

## Estrutura

Modelo principal:

```txt
UserDevice
```

Campos relevantes:

- `id`
- `userId`
- `appId`
- `licenseId`
- `name`
- `fingerprint`
- `platform`
- `appVersion`
- `trustLevel`
- `activationStatus`
- `trusted`
- `activatedAt`
- `lastSeenAt`
- `revokedAt`
- `deletedAt`
- `metadata`

## Fluxo de registro

```mermaid
sequenceDiagram
  participant CAD as NexactCAD
  participant ID as NEXACT ID
  participant DEV as Device Service
  participant DB as Banco Central

  CAD->>ID: Login com device.fingerprint
  ID->>DB: Valida usuário e senha
  ID->>DEV: Registra/atualiza dispositivo
  DEV->>DB: Upsert em UserDevice
  DEV->>DB: Registra AuditLog
  ID->>DB: Cria sessão vinculada ao deviceId
  ID-->>CAD: Tokens + sessão
```

## Endpoints do usuário

### Listar dispositivos

```http
GET /api/v1/devices
Authorization: Bearer <access-token>
```

Filtros opcionais:

- `appId`
- `appSlug`
- `status`
- `includeRemoved`

### Registrar dispositivo

```http
POST /api/v1/devices
Authorization: Bearer <access-token>
Content-Type: application/json
```

Body:

```json
{
  "fingerprint": "nexactcad-device-fingerprint",
  "name": "Notebook principal",
  "platform": "WINDOWS",
  "appSlug": "nexactcad",
  "appVersion": "1.0.0",
  "licenseId": "license-id-opcional"
}
```

### Ver detalhes

```http
GET /api/v1/devices/{id}
Authorization: Bearer <access-token>
```

### Renomear/atualizar

```http
PATCH /api/v1/devices/{id}
Authorization: Bearer <access-token>
Content-Type: application/json
```

Body:

```json
{
  "name": "Estação de engenharia",
  "appVersion": "1.0.1"
}
```

### Revogar

```http
DELETE /api/v1/devices/{id}?action=revoke
Authorization: Bearer <access-token>
```

Revoga o dispositivo e encerra sessões ativas vinculadas.

### Remover

```http
DELETE /api/v1/devices/{id}
Authorization: Bearer <access-token>
```

Executa remoção lógica (`deletedAt`) e revoga sessões vinculadas.

## Endpoint administrativo

```http
GET /api/admin/devices
Authorization: Bearer <access-token>
```

Acesso permitido para:

- `ADMIN`
- `DEVELOPER`
- `SUPPORT`

Filtros:

- `userId`
- `email`
- `appId`
- `appSlug`
- `status`
- `includeRemoved`

## Integração com NEXACT ID

O endpoint de login do NEXACT ID aceita o payload `device`.
Quando informado, o dispositivo é registrado automaticamente e a sessão criada
é vinculada ao `deviceId`.

## Integração com Licenciamento

O Sistema Central de Licenciamento pode vincular dispositivos autorizados a uma
licença. Quando uma licença é expirada, suspensa ou revogada, os dispositivos
relacionados são sincronizados automaticamente e perdem autorização.

Exemplo:

```json
{
  "email": "usuario@nexact.com.br",
  "password": "Senha123",
  "device": {
    "fingerprint": "nexactcad-device-fingerprint",
    "name": "Notebook principal",
    "platform": "WINDOWS",
    "appSlug": "nexactcad",
    "appVersion": "1.0.0"
  }
}
```

## Segurança

- `fingerprint` é único no banco.
- Um fingerprint já vinculado a outro usuário retorna `CONFLICT`.
- Operações de usuário validam o vínculo `device.userId`.
- Revogação e remoção encerram sessões ativas do dispositivo.
- Eventos relevantes são registrados em `AuditLog`.

## Pendências futuras

- Limite de dispositivos por licença.
- Painel visual no Portal do Cliente.
- Painel visual no NEXACT Admin.
- Confiança avançada do dispositivo.
- Fingerprint assinado pelo cliente desktop.
- Histórico dedicado além de `AuditLog`.

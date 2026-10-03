# Sistema Central de Licenciamento

O Sistema Central de Licenciamento é a fonte oficial de decisão sobre acesso a
produtos e serviços da Plataforma NEXACT. Toda validação de uso deve ocorrer no
servidor, nunca exclusivamente no cliente.

## Objetivos

- Controlar direitos de uso.
- Associar licenças ao NEXACT ID.
- Associar licenças a produtos e planos.
- Controlar limite de dispositivos.
- Controlar vigência, carência e situação.
- Automatizar expiração, renovação, suspensão, revogação e reativação.
- Sincronizar dispositivos quando uma licença perde autorização.
- Assinar decisões de licenciamento para proteger contra manipulação.

## Tipos preparados

O campo `License.type` é textual e extensível, permitindo novos tipos sem
reestruturação do banco.

A partir da P13, licenças podem herdar recursos do Catálogo Central. Quando `createAutomatic` recebe uma lista vazia de recursos, o serviço resolve os recursos configurados para o plano e produto em `ProductFeature`/`PlanFeature`.

Tipos iniciais:

- `FREE`
- `BETA`
- `TRIAL`
- `MONTHLY`
- `ANNUAL`
- `LIFETIME`
- `EDUCATIONAL`
- `CORPORATE`

## Ciclo de vida

Status suportados:

- `PENDING`
- `TRIAL`
- `ACTIVE`
- `SUSPENDED`
- `EXPIRED`
- `REVOKED`

```mermaid
stateDiagram-v2
  [*] --> PENDING
  PENDING --> TRIAL
  PENDING --> ACTIVE
  TRIAL --> ACTIVE
  TRIAL --> EXPIRED
  ACTIVE --> SUSPENDED
  ACTIVE --> EXPIRED
  ACTIVE --> REVOKED
  SUSPENDED --> ACTIVE
  SUSPENDED --> REVOKED
  EXPIRED --> ACTIVE
  REVOKED --> [*]
```

## Modelo

Campos principais de `License`:

- `userId`
- `companyId`
- `appId`
- `planId`
- `status`
- `type`
- `source`
- `seats`
- `deviceLimit`
- `features`
- `validFrom`
- `validUntil`
- `graceUntil`
- `activatedAt`
- `renewedAt`
- `suspendedAt`
- `revokedAt`
- `lastValidatedAt`
- `metadata`

Histórico:

```txt
LicenseHistory
```

Registra ação, ator, status anterior, status novo, notas e metadados.

## Assinatura de decisões

As decisões retornadas por `/api/v1/licensing/validate` possuem assinatura
HMAC-SHA256.

Variável recomendada:

```env
LICENSE_SIGNING_SECRET=
```

Fallback:

```env
NEXACT_ID_JWT_SECRET=
```

Em produção, pelo menos uma dessas variáveis deve estar configurada.

## Endpoints do usuário

### Listar licenças

```http
GET /api/v1/licenses
Authorization: Bearer <access-token>
```

Alias:

```http
GET /api/v1/licensing/licenses
```

### Criar licença automática

```http
POST /api/v1/licenses
Authorization: Bearer <access-token>
Content-Type: application/json
```

Body:

```json
{
  "appSlug": "nexactcad",
  "planSlug": "premium",
  "type": "TRIAL",
  "deviceLimit": 2,
  "features": ["cad:read", "cad:export"],
  "validUntil": "2026-08-29T00:00:00.000Z",
  "graceDays": 7
}
```

### Validar autorização de uso

```http
POST /api/v1/licensing/validate
Authorization: Bearer <access-token>
Content-Type: application/json
```

Body:

```json
{
  "appSlug": "nexactcad",
  "deviceFingerprint": "nexactcad-device-fingerprint"
}
```

Resposta:

```json
{
  "ok": true,
  "data": {
    "allowed": true,
    "reason": "VALID",
    "checkedAt": "2026-07-29T00:00:00.000Z",
    "license": {
      "id": "license-id",
      "status": "ACTIVE",
      "type": "TRIAL",
      "deviceLimit": 2,
      "signature": "..."
    },
    "signature": "..."
  }
}
```

### Alterar ciclo de vida

```http
PATCH /api/v1/licensing/licenses/{id}?action=renew
PATCH /api/v1/licensing/licenses/{id}?action=suspend
PATCH /api/v1/licensing/licenses/{id}?action=revoke
PATCH /api/v1/licensing/licenses/{id}?action=reactivate
PATCH /api/v1/licensing/licenses/{id}?action=upgrade
PATCH /api/v1/licensing/licenses/{id}?action=downgrade
```

## Endpoint administrativo

```http
GET /api/admin/licenses
Authorization: Bearer <access-token>
```

Permitido para:

- `ADMIN`
- `DEVELOPER`
- `SUPPORT`

Filtros:

- `userId`
- `email`
- `appId`
- `appSlug`
- `status`
- `includeExpired`

## Integração com dispositivos

Quando uma licença é:

- expirada;
- suspensa;
- revogada;

o sistema sincroniza dispositivos vinculados à licença:

- `activationStatus = REVOKED`
- `trustLevel = BLOCKED`
- `trusted = false`
- `revokedAt = now`

## Entitlement assinado do NexactCAD Early Access

`POST /api/v1/licensing/entitlement` reutiliza NEXACT ID, `License`, `Plan` e o
catálogo central. O plano `nexactcad-early-access`, identificado internamente
como `NEXACTCAD_EARLY_ACCESS`, custa zero e só pode ser concedido por operador
com `admin:write`; o fluxo self-service recusa esse plano.

O contrato preserva a compatibilidade do Desktop:

- product ID comercial: `nexactcad.desktop`;
- campo `product` do snapshot v1: `nexactcad`;
- audience: `nexactcad-desktop`;
- assinatura: Ed25519;
- catálogo Architecture: `nca-15.1`, 36 capabilities;
- baseline Topography: `nct-14b`, 51 capabilities;
- catálogo combinado Early Access: `nexactcad-ea-1`, 87 capabilities.

O catálogo é negociado para que versões atuais do Desktop recebam somente os
IDs que reconhecem. A licença da coorte precisa conter o catálogo completo e
nenhuma capability desconhecida; qualquer divergência produz um snapshot
assinado vazio. Revogação, expiração, plano inelegível e dispositivo não
vinculado também falham fechados.

Para tornar uma conta de homologação elegível, um administrador deve primeiro
associá-la a uma organização e então chamar `POST /api/admin/licenses` com o ID
do usuário, `appSlug: "nexactcad"`, `planSlug: "nexactcad-early-access"`,
`type: "BETA"` e `source: "ADMIN_EARLY_ACCESS"`. Não há exceção por e-mail.

As variáveis `NEXACT_ENTITLEMENT_PRIVATE_KEY_BASE64` (PKCS#8 DER em Base64) e
`NEXACT_ENTITLEMENT_KEY_ID` são obrigatórias para emissão. O key ID deve ser o
fingerprint SHA-256 da chave pública correspondente; a chave privada nunca é
retornada ou registrada em log.

## Integração com NexactCAD

Fluxo recomendado:

1. Autenticar no NEXACT ID.
2. Registrar dispositivo no login ou via `/api/v1/devices`.
3. Validar licença em `/api/v1/licensing/validate`.
4. Usar somente permissões retornadas pelo servidor.
5. Renovar validação periodicamente.

## Pendências futuras

- Integração com gateway de pagamento.
- Webhooks de pagamento para renovação automática.
- Portal visual para troca de plano.
- Limites por assento/usuário.
- Políticas por recurso avançadas.
- Job agendado para expiração em lote.

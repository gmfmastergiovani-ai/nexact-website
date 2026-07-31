# NEXACT ID

O NEXACT ID é o sistema oficial de identidade digital da Plataforma NEXACT.
Ele centraliza autenticação, sessões e gerenciamento de conta para o NexactCAD,
para o site institucional e para todos os produtos atuais e futuros do ecossistema.

## Objetivo

- Cadastro de usuários.
- Autenticação por e-mail e senha.
- Emissão de Access Token JWT.
- Emissão de Refresh Token rotativo.
- Gerenciamento de sessões.
- Verificação de e-mail preparada.
- Recuperação e alteração de senha.
- Estrutura preparada para autenticação em dois fatores.

## Segurança

As senhas são protegidas com `crypto.scrypt`, usando salt individual por senha.
O Access Token utiliza JWT assinado com HMAC-SHA256.

Variáveis:

- `NEXACT_ID_JWT_SECRET`
- `NEXACT_ID_ACCESS_TOKEN_TTL_SECONDS`
- `NEXACT_ID_REFRESH_TOKEN_TTL_SECONDS`
- `NEXACT_ID_PASSWORD_RESET_TTL_SECONDS`
- `NEXACT_ID_EMAIL_VERIFICATION_TTL_SECONDS`
- `RESEND_API_KEY`
- `TRANSACTIONAL_EMAIL_FROM`
- `TRANSACTIONAL_EMAIL_REPLY_TO`

Em produção, `NEXACT_ID_JWT_SECRET` deve ser configurado no ambiente seguro.

## E-mail transacional

O NEXACT ID utiliza envio transacional real através do Resend quando
`RESEND_API_KEY` está configurada.

Fluxos integrados:

- verificação de e-mail após cadastro;
- recuperação de senha.

Em desenvolvimento ou em ambientes sem `RESEND_API_KEY`, o serviço não tenta
enviar e-mail externo. O retorno informa `emailDelivery.sent: false` e
`emailDelivery.provider: "disabled"`.

Em produção com Resend configurado, os tokens de verificação e reset não são
expostos na resposta da API; eles são enviados exclusivamente por e-mail.

## Fluxo

```mermaid
sequenceDiagram
  participant App as Cliente NEXACT
  participant API as NEXACT ID API
  participant DB as Banco Central

  App->>API: POST /api/v1/nexact-id/login
  API->>DB: Busca usuário por e-mail
  API->>API: Verifica senha com scrypt
  API->>DB: Cria sessão e refresh token
  API-->>App: Access Token + Refresh Token
  App->>API: POST /api/v1/nexact-id/session/refresh
  API->>DB: Valida e rotaciona refresh token
  API-->>App: Novo par de tokens
```

## Endpoints

| Método   | Endpoint                                       | Autenticação  | Finalidade                |
| -------- | ---------------------------------------------- | ------------- | ------------------------- |
| `GET`    | `/api/v1/nexact-id`                            | Pública       | Status e capacidades      |
| `POST`   | `/api/v1/nexact-id/register`                   | Pública       | Cadastro                  |
| `POST`   | `/api/v1/nexact-id/login`                      | Pública       | Login                     |
| `POST`   | `/api/v1/nexact-id/logout`                     | Opcional      | Logout                    |
| `POST`   | `/api/v1/nexact-id/password/forgot`            | Pública       | Solicitar recuperação     |
| `POST`   | `/api/v1/nexact-id/password/reset`             | Pública       | Redefinir senha           |
| `POST`   | `/api/v1/nexact-id/password/change`            | Bearer Token  | Alterar senha             |
| `GET`    | `/api/v1/nexact-id/email/verify?token=<token>` | Pública       | Verificar e-mail por link |
| `POST`   | `/api/v1/nexact-id/email/verify`               | Pública       | Verificar e-mail por API  |
| `POST`   | `/api/v1/nexact-id/session/refresh`            | Refresh Token | Renovar sessão            |
| `GET`    | `/api/v1/nexact-id/sessions`                   | Bearer Token  | Listar sessões            |
| `DELETE` | `/api/v1/nexact-id/sessions?sessionId=<id>`    | Bearer Token  | Encerrar sessão           |

## Contrato de login para NexactCAD

```json
{
  "email": "usuario@nexact.com.br",
  "password": "Senha123",
  "device": {
    "fingerprint": "nexactcad-device-fingerprint",
    "name": "Notebook principal",
    "platform": "WINDOWS"
  }
}
```

O cliente desktop deve armazenar tokens apenas em storage seguro do sistema
operacional e nunca persistir a senha localmente.

O payload `device` também registra/atualiza o dispositivo no módulo central de
Gerenciamento de Dispositivos. A documentação completa está em
`docs/DEVICE-MANAGEMENT.md`.

## Respostas

Sucesso:

```json
{
  "ok": true,
  "data": {}
}
```

Erro:

```json
{
  "ok": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dados inválidos."
  }
}
```

## Códigos de erro

- `VALIDATION_ERROR`
- `UNAUTHORIZED`
- `FORBIDDEN`
- `NOT_FOUND`
- `CONFLICT`
- `RATE_LIMITED`
- `INTERNAL_ERROR`

## 2FA

A estrutura está preparada com `TokenPurpose.TWO_FACTOR` e
`User.twoFactorReady`, mas o desafio 2FA ainda não é executado nesta etapa.

## Pendências planejadas

- Envio real de e-mail transacional.
- Tela dedicada de confirmação de e-mail.
- 2FA com TOTP/e-mail.
- Integração OAuth real.
- Revogação administrativa de sessões.
- Detecção avançada de risco.
- Persistência distribuída do rate limit.

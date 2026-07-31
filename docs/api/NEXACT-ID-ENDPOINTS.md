# API Reference — NEXACT ID

Base URL pública:

```txt
https://nexact.com.br/api/v1/nexact-id
```

Ambiente local:

```txt
http://localhost:3000/api/v1/nexact-id
```

## Endpoints

| Método   | Endpoint                                       | Autenticação  | Finalidade                |
| -------- | ---------------------------------------------- | ------------- | ------------------------- |
| `GET`    | `/api/v1/nexact-id`                            | Pública       | Status e capacidades      |
| `POST`   | `/api/v1/nexact-id/register`                   | Pública       | Cadastro                  |
| `POST`   | `/api/v1/nexact-id/login`                      | Pública       | Login                     |
| `POST`   | `/api/v1/nexact-id/logout`                     | Opcional      | Logout por sessão/token   |
| `POST`   | `/api/v1/nexact-id/password/forgot`            | Pública       | Solicitar recuperação     |
| `POST`   | `/api/v1/nexact-id/password/reset`             | Pública       | Redefinir senha           |
| `POST`   | `/api/v1/nexact-id/password/change`            | Bearer Token  | Alterar senha             |
| `GET`    | `/api/v1/nexact-id/email/verify?token=<token>` | Pública       | Verificar e-mail por link |
| `POST`   | `/api/v1/nexact-id/email/verify`               | Pública       | Verificar e-mail          |
| `POST`   | `/api/v1/nexact-id/session/refresh`            | Refresh Token | Renovar sessão            |
| `GET`    | `/api/v1/nexact-id/sessions`                   | Bearer Token  | Listar sessões            |
| `DELETE` | `/api/v1/nexact-id/sessions?sessionId=<id>`    | Bearer Token  | Encerrar sessão           |

## Headers

```http
Content-Type: application/json
Authorization: Bearer <access-token>
```

## Exemplo de resposta autenticada

```json
{
  "ok": true,
  "data": {
    "tokenType": "Bearer",
    "expiresInSeconds": 900,
    "accessToken": "<jwt>",
    "refreshToken": "<jwt>",
    "session": {
      "id": "<session-id>",
      "expiresAt": "2026-08-28T00:00:00.000Z"
    },
    "emailDelivery": {
      "provider": "resend",
      "id": "<message-id>",
      "sent": true
    },
    "user": {
      "id": "<user-id>",
      "nexactId": "nxt_<uuid>",
      "email": "usuario@nexact.com.br",
      "fullName": "Usuário NEXACT",
      "role": "CLIENT",
      "emailVerified": false
    }
  }
}
```

## E-mail transacional

Provider oficial preparado: Resend.

Variáveis obrigatórias para envio real:

```env
RESEND_API_KEY=
TRANSACTIONAL_EMAIL_FROM=NEXACT <noreply@nexact.com.br>
TRANSACTIONAL_EMAIL_REPLY_TO=contato@nexact.com.br
```

Quando `RESEND_API_KEY` não estiver configurada, os endpoints continuam
funcionando em modo seguro sem envio externo.

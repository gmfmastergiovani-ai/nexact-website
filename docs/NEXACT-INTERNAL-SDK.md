# SDK Interno da Plataforma NEXACT

## Instalação e compatibilidade

O SDK está em `src/sdk` e é importado por `@/sdk` dentro do monorepo. A API pública usa apenas Web APIs (`fetch`, Web Crypto e armazenamento adaptável), permitindo uso em NexactCAD Desktop, Mobile, web e futuros produtos. Adaptadores nativos devem implementar `KeyValueStorage` e fornecer um segredo obtido do Keychain/Keystore/Credential Manager.

Para atualizar, sincronize a versão da Plataforma, execute a suíte de compatibilidade e leia o changelog. A API v1 preserva compatibilidade semântica; mudanças incompatíveis exigirão um novo entrypoint major.

## Inicialização

```ts
import { BrowserKeyValueStorage } from "@/platform/sync";
import { NexactSdk } from "@/sdk";

const nexact = new NexactSdk({
  baseUrl: "https://nexact.com.br",
  product: "nexactcad",
  version: "1.0.0",
  channel: "stable",
  storage: new BrowserKeyValueStorage(),
  getEncryptionSecret: () => platformKeychain.get("nexact-cache-key"),
}).start();
```

`start()` ativa conectividade e sincronização em segundo plano. Chame `destroy()` ao encerrar o aplicativo.

## Referência pública

| Módulo           | Interfaces principais                                          |
| ---------------- | -------------------------------------------------------------- |
| `auth`           | `login`, `logout`, `refresh`, `getAccessToken`                 |
| `licensing`      | `list`, `validate`, `getReleasedFeatures`                      |
| `devices`        | `list`, `register`, `update`, `remove`                         |
| `api`            | `request` para extensões versionadas `/api/v1/*`               |
| `featureFlags`   | `all`, `isEnabled`, `refresh`                                  |
| `configurations` | `all`, `value`, `refresh`                                      |
| `sync`           | `start`, `stop`, `sync`, `recover`, `enqueue`, `onStateChange` |
| `cache`          | `get`, `set`, `remove`, sempre criptografados                  |
| `downloads`      | `list`, `latest`                                               |
| `updates`        | `check`                                                        |
| `telemetry`      | `setConsent`, `send`                                           |
| `feedback`       | `send`                                                         |

## Fluxo recomendado do NexactCAD

1. Inicialize o SDK com adaptadores Windows e segredo do Credential Manager.
2. Use `auth.login`; o SDK armazena e renova tokens automaticamente.
3. Registre a máquina com `devices.register`.
4. Exija `licensing.validate` antes de liberar recursos pagos.
5. Leia flags e parâmetros exclusivamente por `featureFlags` e `configurations`.
6. Grave alterações locais por `sync.enqueue`; o engine cuidará de reconexão e conflitos.
7. Consulte `updates.check` e `downloads.latest` para distribuição.
8. Envie telemetria somente depois de `telemetry.setConsent({ status: "accepted" })`.
9. Use `feedback.send` para bugs e sugestões.

## Erros e segurança

Todas as falhas são `NexactSdkError` com códigos `AUTHENTICATION`, `LICENSE`, `NETWORK`, `TIMEOUT`, `API`, `INVALID_DATA` ou `MISUSE`. O HTTP client impõe timeout, normaliza envelopes da API e repete uma chamada uma única vez após renovar um token expirado.

HTTPS é obrigatório fora de localhost. Tokens usam cache AES-GCM, são limpos no logout e não são expostos aos módulos consumidores. O SDK não desabilita validações server-side: licença, IAM, configuração crítica, consentimento e assinatura continuam sob autoridade da Plataforma.

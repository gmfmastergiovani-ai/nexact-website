# P08 — Distribuição de Instaladores e Atualizações

A infraestrutura de distribuição da Plataforma NEXACT centraliza instaladores, versões, canais e manifestos de atualização para todos os produtos do ecossistema.

O primeiro consumidor previsto é o NexactCAD, mas a arquitetura é genérica e suporta qualquer aplicativo NEXACT.

## Canais oficiais

- `stable`: canal estável para produção.
- `beta`: canal de validação com beta testers.
- `preview`: canal de demonstração e pré-lançamento.
- `development`: canal interno de desenvolvimento.

## Plataformas suportadas

- Windows
- macOS
- Linux
- Android
- iOS
- Web

Arquiteturas preparadas:

- `x64`
- `x86`
- `arm64`
- `universal`

## APIs oficiais

- `GET /api/v1/distribution`
- `GET /api/v1/distribution/releases`
- `GET /api/v1/distribution/installers`
- `POST /api/v1/updates/check`
- `GET /api/admin/downloads`

O endpoint administrativo exige NEXACT ID e perfil administrativo.

## Modelo de release

Cada release possui:

- produto;
- versão;
- canal;
- status;
- data de publicação;
- release notes;
- changelog;
- versão mínima suportada;
- percentual de rollout;
- indicador de breaking change;
- instaladores vinculados.

## Modelo de instalador

Cada instalador possui:

- produto;
- release;
- plataforma;
- arquitetura;
- nome do arquivo;
- checksum;
- tamanho;
- storage key;
- status;
- exigência de autenticação/licença;
- data de expiração opcional.

## Manifesto de atualização

`POST /api/v1/updates/check`

Exemplo:

```json
{
  "product": "nexactcad",
  "platform": "windows",
  "channel": "stable",
  "currentVersion": "0.1.0"
}
```

Resposta:

```json
{
  "ok": true,
  "data": {
    "latest": null,
    "policy": {
      "channel": "stable",
      "mandatory": false,
      "updateMode": "none"
    },
    "signature": {
      "algorithm": "HMAC-SHA256",
      "keyId": "platform-update-signing",
      "value": "assinatura"
    }
  }
}
```

## Assinatura

As informações de atualização são assinadas com HMAC-SHA256.

Variável recomendada para produção:

```txt
UPDATE_SIGNING_SECRET
```

Enquanto a variável não estiver configurada, a aplicação usa fallback local para não quebrar desenvolvimento, preview ou build. Antes de liberar atualizações reais, a variável deve ser configurada na Vercel.

## Segurança

- Downloads protegidos devem exigir autenticação.
- Instalações licenciadas devem validar licença antes de liberar link real.
- Links diretos de storage/CDN não devem ser expostos sem política de expiração.
- Downloads devem registrar evento de auditoria.
- Checksum deve ser obrigatório antes de publicação real.
- Releases arquivadas ou bloqueadas não devem ser oferecidas ao cliente.

## Fluxo de atualização

1. Produto consulta `POST /api/v1/updates/check`.
2. Plataforma identifica produto, plataforma, canal e versão atual.
3. Serviço seleciona a release publicada mais recente.
4. Plataforma retorna política de atualização.
5. Manifesto é assinado.
6. Cliente valida assinatura e decide entre atualização manual, automática ou nenhuma ação.

## Integrações futuras

- Storage privado.
- CDN.
- URLs assinadas.
- Changelog automático.
- Auditoria por download.
- Rollout progressivo.
- Atualizações obrigatórias por versão mínima.
- SDK de atualização para NexactCAD.

## Gerenciamento administrativo

A partir da P09, releases são gerenciadas por:

- `/admin/releases`
- `/api/admin/releases`

O Admin pode criar, editar, publicar, cancelar e clonar releases por APIs protegidas, sem alteração manual no servidor.

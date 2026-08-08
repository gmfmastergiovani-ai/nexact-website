# NEX-PLAT-05 — Arquitetura do Distribution Center

## Estado de implementação

Contrato e desenho prontos para implementação. O serviço funcional depende da Platform API, persistência, identidade e painel administrativo previstos em NEX-PLAT-02 a 04.

## Fronteira

O Distribution Center é dono dos artefatos físicos, quarentena, hash, assinatura, manifesto, storage/CDN, grants e registro de downloads. File Service fornece o adaptador de objetos; Authorization decide quem opera; Audit preserva ações; Analytics recebe eventos minimizados. O Update Center é dono de releases, versões, canais, políticas, notas, compatibilidade e rollout, conforme [ADR-007](adrs/ADR-007-update-distribution-ownership.md).

## Componentes

| Componente | Responsabilidade |
|---|---|
| DistributionManager | resolução física de artefato e grants de download |
| ManifestManager | manifesto físico e vínculo opaco com a release |
| ArtifactManager | upload em quarentena, metadados, plataformas e arquitetura |
| DownloadManager | links temporários, telemetria e proteção contra abuso |
| IntegrityManager | SHA-256, assinatura, verificação e provenance |

## Estado do artefato

```mermaid
stateDiagram-v2
    [*] --> Quarantined
    Quarantined --> Validating: upload concluído
    Validating --> Quarantined: falha corrigível
    Validating --> Ready: scan, hash e assinatura válidos
    Ready --> Available: release publicada pelo Update Center
    Available --> Blocked: release pausada ou retirada
    Blocked --> Available: release retomada
```

Artefato nunca é sobrescrito. Correção gera um novo artefato. Bloqueio impede novos grants, preserva auditoria e não apaga evidência. O Update Center controla disponibilidade da release; o Distribution apenas aplica a decisão.

## Pipeline de publicação

1. Receber `update_release_id` opaco de uma release em preparação.
2. Iniciar upload multipart por URL limitada, direto ao storage de quarentena.
3. Validar tamanho, MIME real, extensão, malware e política do tipo de artefato.
4. Calcular SHA-256 do conteúdo armazenado; gerar SBOM/provenance quando aplicável.
5. Assinar digest/manifesto com chave em KMS/HSM; o serviço não exporta private key.
6. Informar readiness do artefato ao Update Center por API/evento idempotente.
7. Após publicação autorizada da release, habilitar grants e invalidar apenas apontadores CDN mutáveis.

## Resolução inteligente

O Update Center envia `update_release_id`, plataforma, arquitetura e locale já elegíveis. O Distribution:

1. confirma que a release está disponível pela interface pública;
2. seleciona o artefato pronto para plataforma/arquitetura/locale;
3. valida entitlement quando o download não é público;
4. retorna manifesto, hash, assinatura e link temporário de curta duração.

Sem candidato, retorna motivo estável (`ARTIFACT_NOT_READY`, `ARTIFACT_NOT_FOUND`, `DOWNLOAD_NOT_ALLOWED`) sem vazar objetos privados.

## Integridade e assinatura

SHA-256 é obrigatório e extensível por `algorithm`. Assinaturas usam chave assimétrica versionada, `key_id`, timestamp e cadeia/certificado quando aplicável. Clientes verificam hash, assinatura, produto, versão, validade e trust root antes de executar. Rotação preserva chaves públicas necessárias para artefatos ainda suportados.

## Segurança e privacidade

- Links assinados têm TTL curto, escopo de objeto e, quando necessário, vínculo a entitlement.
- Rate limit combina rede, usuário, dispositivo, produto e artifact ID.
- Logs não incluem URL assinada, token, IP bruto ou hardware invasivo.
- Downloads públicos usam CDN; origem aceita apenas identidade da CDN.
- Exclusão física de release publicada exige política de retenção e procedimento de incidente.

## Eventos

`distribution.artifact.ready.v1`, `distribution.artifact.blocked.v1`, `distribution.download.requested.v1`, `distribution.download.completed.v1`, `distribution.download.failed.v1` e `distribution.signature.failed.v1`. Eventos de download são idempotentes e minimizados.

## Critérios funcionais bloqueados

Upload, hash real, assinatura KMS, download CDN, APIs em execução e preview administrativo só podem ser validados após NEX-PLAT-02–04. A matriz de testes deve cobrir workflow de artefato, replay/idempotência, autorização, assinatura inválida, bloqueio por release, acessibilidade e resoluções/DPI.

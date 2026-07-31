# NEX-PLAT-05 — Arquitetura do Distribution Center

## Estado de implementação

Contrato e desenho prontos para implementação. O serviço funcional depende da Platform API, persistência, identidade e painel administrativo previstos em NEX-PLAT-02 a 04.

## Fronteira

O Distribution Center é dono de releases, canais, artefatos, notas, regras de compatibilidade e registro de downloads. File Service é dono dos objetos físicos e da quarentena; Authorization decide quem publica; Audit preserva ações; Analytics recebe eventos minimizados. Update Center consome releases publicados, mas não escreve dados de distribuição.

## Componentes

| Componente | Responsabilidade |
|---|---|
| DistributionManager | consulta pública/autenticada e resolução de download |
| VersionManager | SemVer/versão nativa, unicidade e ordenação |
| ArtifactManager | upload em quarentena, metadados, plataformas e arquitetura |
| ReleaseManager | workflow, publicação atômica e rollback de visibilidade |
| ReleaseNotesManager | Markdown sanitizado e conteúdo localizado |
| DownloadManager | links temporários, telemetria e proteção contra abuso |
| IntegrityManager | SHA-256, assinatura, verificação e provenance |
| ChannelManager | stable, preview, beta, enterprise, internal e canary |

## Estado de release

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Validating: solicitar validação
    Validating --> Draft: falha corrigível
    Validating --> Ready: scan, hash e assinatura válidos
    Ready --> Published: publicação autorizada
    Published --> Paused: interromper distribuição
    Paused --> Published: retomar
    Published --> Superseded: nova release recomendada
    Draft --> Withdrawn: descartar
    Ready --> Withdrawn: retirar
    Published --> Withdrawn: incidente crítico
```

Publicação nunca sobrescreve artefato. Correção gera novo artefato/release. `Withdrawn` bloqueia novos links, preserva auditoria e não apaga evidência. Rollback altera a versão recomendada/canal; não altera binários já baixados.

## Pipeline de publicação

1. Criar release em `draft` e registrar produto/canal/versão.
2. Iniciar upload multipart por URL limitada, direto ao storage de quarentena.
3. Validar tamanho, MIME real, extensão, malware e política do tipo de artefato.
4. Calcular SHA-256 do conteúdo armazenado; gerar SBOM/provenance quando aplicável.
5. Assinar digest/manifesto com chave em KMS/HSM; o serviço não exporta private key.
6. Validar compatibilidade e presença de release notes.
7. Aprovação separada para stable/enterprise; autenticação recente e justificativa.
8. Publicar transação + outbox; invalidar CDN somente nos apontadores mutáveis.

## Resolução inteligente

Entrada explícita tem precedência sobre detecção: `product`, `channel`, `os`, `architecture`, `locale`, versão atual e entitlement. User-Agent é apenas sugestão e nunca autoriza acesso. A resolução:

1. filtra releases publicadas no canal permitido;
2. aplica entitlement e rollout determinístico por sujeito/dispositivo;
3. elimina incompatíveis por SO, arquitetura e faixa de versão;
4. escolhe a maior versão elegível pela política do produto;
5. retorna manifesto, hash, assinatura e link temporário de curta duração.

Sem candidato, retorna motivo estável (`NO_COMPATIBLE_RELEASE`, `CHANNEL_NOT_ALLOWED`, `UPDATE_NOT_REQUIRED`) sem vazar artefatos privados.

## Canais

| Canal | Público | Aprovação | Uso |
|---|---:|---|---|
| stable | conforme produto | dupla | disponibilidade geral |
| preview | autenticado | simples | validação antecipada |
| beta | autenticado/opt-in | simples | testes públicos controlados |
| enterprise | entitlement | dupla | políticas contratuais |
| internal | equipe | dupla | builds internos |
| canary | allowlist/coorte | automatizada + kill switch | rollout progressivo |

## Integridade e assinatura

SHA-256 é obrigatório e extensível por `algorithm`. Assinaturas usam chave assimétrica versionada, `key_id`, timestamp e cadeia/certificado quando aplicável. Clientes verificam hash, assinatura, produto, versão, validade e trust root antes de executar. Rotação preserva chaves públicas necessárias para artefatos ainda suportados.

## Segurança e privacidade

- Links assinados têm TTL curto, escopo de objeto e, quando necessário, vínculo a entitlement.
- Rate limit combina rede, usuário, dispositivo, produto e artifact ID.
- Logs não incluem URL assinada, token, IP bruto ou hardware invasivo.
- Downloads públicos usam CDN; origem aceita apenas identidade da CDN.
- Exclusão física de release publicada exige política de retenção e procedimento de incidente.

## Eventos

`distribution.release.published.v1`, `distribution.release.withdrawn.v1`, `distribution.download.requested.v1`, `distribution.download.completed.v1`, `distribution.download.failed.v1` e `distribution.signature.failed.v1`. Eventos de download são idempotentes e minimizados.

## Critérios funcionais bloqueados

Upload, hash real, assinatura KMS, download CDN, APIs em execução e preview administrativo só podem ser validados após NEX-PLAT-02–04. A matriz de testes deve cobrir o workflow, replay/idempotência, autorização, assinatura inválida, rollout, acessibilidade e resoluções/DPI.


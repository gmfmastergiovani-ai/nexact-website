# NEX-PLAT-07 — NEXACT Update Center

## Estado

Arquitetura, domínio, modelo, OpenAPI e schema de resposta preparados. A operação real depende da Platform API, NEXACT ID/Admin, banco, Distribution Center, CDN/KMS e observabilidade ainda não implantados.

## Responsabilidade

O Update Center decide **se**, **quando** e **para quem** uma atualização é oferecida. Ele não armazena nem assina binários. Sua fonte de verdade contém releases, versões, canais, políticas, compatibilidade, notas, rollout e estado de disponibilidade.

| Update Center | Distribution Center |
|---|---|
| release/version/channel | artefato e quarentena |
| elegibilidade e política | SHA-256 e assinatura KMS/HSM |
| versão mínima e obrigatoriedade | manifesto físico e SBOM/provenance |
| rollout determinístico | storage, CDN e download grant |
| pausa, retirada e recomendação | telemetria de transferência |
| notas e compatibilidade | verificação física do pacote |

A fronteira normativa está na [ADR-007](adrs/ADR-007-update-distribution-ownership.md).

## Versionamento

Semantic Versioning é o padrão quando o produto puder cumpri-lo: `MAJOR.MINOR.PATCH[-PRERELEASE][+BUILD]`. A comparação ignora build metadata e considera prerelease inferior à versão final correspondente. Produtos com versão nativa diferente devem fornecer um comparador por `version_scheme`, registrado no catálogo, sem ordenar strings lexicalmente.

Cada release registra `semantic_version`, `build_number`, `build_id`, `commit_sha`, canal, datas e status. O servidor classifica a versão atual como anterior, atual, posterior, incompatível, bloqueada ou descontinuada. Cliente em versão posterior nunca recebe downgrade automático; qualquer exceção exige política explícita, assinatura válida e aprovação administrativa reforçada.

## Canais canônicos

`stable`, `preview`, `beta`, `alpha`, `enterprise`, `internal` e `canary`. Produtos habilitam apenas o subconjunto necessário. Canal solicitado pelo cliente não amplia entitlement; o backend resolve o canal efetivo por produto, sujeito e política.

## Estados

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Ready: metadados e artefatos válidos
    Ready --> Published: autorização + autenticação recente
    Published --> Paused: pausar novos checks
    Paused --> Published: retomar
    Published --> Superseded: release posterior recomendada
    Published --> Withdrawn: retirar por incidente
    Paused --> Withdrawn
    Draft --> Withdrawn
```

Distribuição física só ocorre para `published`. `paused` interrompe novas ofertas e downloads ainda não iniciados conforme política; não desinstala software. `withdrawn` preserva auditoria e evidência.

## `checkForUpdate`

`POST /updates/check` recebe produto, versão atual, plataforma, arquitetura, canal solicitado e identificadores mínimos de instalação/dispositivo/tenant quando autorizados. POST evita expor contexto em query strings e permite evolução compatível.

Fluxo de decisão:

1. validar produto, versão, canal e contexto autorizado;
2. carregar política efetiva por produto/canal/plataforma/arquitetura;
3. classificar a versão atual e aplicar `minimum_supported_version`;
4. filtrar releases `published`, disponíveis e compatíveis;
5. calcular coorte determinística com HMAC server-side sobre o identificador estável e `rollout_seed` público/versionado;
6. selecionar a maior release elegível sem downgrade;
7. solicitar ao Distribution Center o artefato pronto para a plataforma;
8. retornar decisão, política, notas, hash, assinatura e grant temporário quando permitido.

Respostas distinguem `up_to_date`, `update_available`, `update_required`, `unsupported` e `not_eligible`. Ausência temporária de rollout não é erro. O contrato estruturado está em [`specs/update-check-response.schema.json`](../../specs/update-check-response.schema.json).

## Tipos de política

- `optional`: usuário pode adiar.
- `recommended`: incentivo explícito, sem bloqueio imediato.
- `required`: cliente abaixo do mínimo ou release crítica deve atualizar para continuar jornadas protegidas.

Obrigatoriedade é decisão server-side auditada, com motivo e janela de vigência. Clientes offline aplicam uma política de tolerância documentada por produto; nenhum segredo é embutido no cliente.

## Rollout determinístico

O bucket é `HMAC-SHA256(server_secret, scope + stable_subject) mod 10000`, comparado a `rollout_percentage × 100`. `stable_subject` usa `installation_id` aleatório por instalação, ou tenant/device apenas quando autorizado. O mesmo seed mantém a coorte estável; trocar seed cria uma nova segmentação e é ação auditada. Nenhum hardware fingerprint invasivo participa.

## Pausa e rollback

- **Pausa:** impede novas ofertas sem alterar o artefato.
- **Rollback de disponibilidade:** retira/pausa a release problemática e volta a recomendar uma release anterior ainda assinada e suportada.
- **Rollback instalado:** capacidade opcional do cliente, nunca presumida; exige compatibilidade de dados e plano próprio.

O kill switch deve ser rápido, autorizado por `updates.release.pause`, auditado e observável. Anti-rollback impede oferecer versão inferior à instalada, exceto política de emergência explícita e assinada.

## Integrações

- **Distribution Center:** consulta readiness do artefato e obtém manifesto/grant; não duplica storage, hash ou assinatura.
- **NEXACT ID:** autentica operadores e fornece contexto; não existe credencial paralela.
- **NEXACT Admin:** consome APIs administrativas, com confirmação, motivo e autenticação recente nas ações críticas.
- **Observabilidade:** recebe métricas agregadas, logs redigidos e traces; Audit Service recebe mudanças administrativas.

Eventos: `update.release.created.v1`, `update.release.published.v1`, `update.release.paused.v1`, `update.release.withdrawn.v1`, `update.rollout.changed.v1`, `update.policy.changed.v1`, `update.check.completed.v1`, `update.installation.reported.v1`.

## RBAC e auditoria

Permissões mínimas: `updates.read`, `updates.release.create`, `updates.release.publish`, `updates.release.pause`, `updates.release.withdraw`, `updates.rollout.write`, `updates.policy.write`. Publicar, retirar, reduzir versão mínima ou autorizar downgrade exige autenticação recente, justificativa e futura dupla aprovação/MFA conforme risco.

Auditoria usa o modelo central append-only: ator, ação, recurso, resultado, estado anterior/posterior redigido, motivo, timestamp e correlation ID. Não há tabela de auditoria paralela.

## Segurança

TLS, JWT curto para operações protegidas, manifesto e artefato assinados, SHA-256, chaves públicas versionadas e grants temporários. O cliente verifica produto, release, versão, hash, assinatura, validade e trust root antes de instalar. Respostas não expõem storage key, private URL permanente, segredo de coorte ou dados pessoais desnecessários.

## Observabilidade

Métricas de baixa cardinalidade: `nexact_update_checks_total`, `nexact_update_decisions_total`, `nexact_update_downloads_total`, `nexact_update_installations_total`, `nexact_update_installation_failures_total` e `nexact_update_check_duration_seconds`. Labels permitidas: produto, canal, plataforma, decisão e classe de resultado; nunca IDs de usuário/dispositivo/instalação.

## Gates operacionais

Serviço, migrações, integração real, rollout, assinatura, downloads, telemetria e Admin permanecem pendentes das sprints NEX-PLAT-02–06 operacionais. Não há simulação de integração ou downgrade automático nesta entrega.

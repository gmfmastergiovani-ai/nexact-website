# Catálogo de módulos e serviços

## Módulos de produto

| Módulo | Capacidades | Dono dos dados | Dependências permitidas |
|---|---|---|---|
| NEXACT ID | cadastro, autenticação, sessões, perfil, dispositivos e licenciamento | identidade, sessão, perfil e vínculo de licença | notificações, auditoria |
| NEXACT Admin | governança operacional, RBAC, configurações e consultas | funções administrativas e configurações | APIs públicas de todos os módulos |
| Distribution Center | artefatos, manifestos físicos, hashes, assinaturas, storage/CDN e downloads | artefatos e downloads | arquivos, auditoria, analytics |
| Update Center | releases, versões, canais, políticas, elegibilidade, compatibilidade, rollout e rollback de disponibilidade | releases e políticas de atualização | distribuição, dispositivos, auditoria |
| NEXACT Partners | parceiros, campanhas, conteúdo e marketplace futuro | parceiros, campanhas e catálogo | conteúdo, recomendação, analytics |
| AI Platform | assistentes, agentes, automações e recomendações inteligentes | políticas, execuções e avaliações | conteúdo, arquivos, auditoria |

## Serviços compartilhados

| Serviço | Contrato principal | Eventos principais |
|---|---|---|
| Authentication | credenciais, tokens, MFA e revogação | `identity.session.created.v1`, `identity.login.failed.v1` |
| Authorization | decisão de acesso por sujeito, ação, recurso e contexto | `authorization.denied.v1` |
| User | ciclo de vida e estado do usuário | `user.created.v1`, `user.status.changed.v1` |
| Profile | preferências, idioma e dados pessoais | `profile.updated.v1` |
| Product Catalog | identificadores, plataformas, status e esquema de versão dos produtos | `product.updated.v1` |
| License | entitlement por produto/plano/período | `license.changed.v1` |
| Device | registro, confiança, limite e revogação | `device.registered.v1`, `device.revoked.v1` |
| Partner | parceiros e relações comerciais | `partner.status.changed.v1` |
| Content | conteúdo localizado e publicação | `content.published.v1` |
| Recommendation | seleção explicável de conteúdo/oferta | `recommendation.served.v1` |
| Distribution | artefatos, manifesto físico e downloads | `distribution.artifact.ready.v1`, `distribution.download.completed.v1` |
| Update | release, elegibilidade, política, rollout e rollback de disponibilidade | `update.release.published.v1`, `update.check.completed.v1` |
| Analytics | ingestão e agregação de eventos consentidos | `analytics.aggregated.v1` |
| Feedback | captura, triagem e vínculo ao produto | `feedback.created.v1`, `feedback.status.changed.v1` |
| Notification | preferência, template, entrega e retry | `notification.sent.v1`, `notification.failed.v1` |
| AI | provedores, políticas, execução e avaliação | `ai.execution.completed.v1` |
| File | upload, scan, metadados e URL assinada | `file.ready.v1`, `file.quarantined.v1` |
| Audit | trilha append-only de ações relevantes | `audit.recorded.v1` |
| Logging | logs técnicos estruturados e redigidos | não é fonte de eventos de domínio |

## Contrato padrão de evento

Todo evento contém `id`, `type`, `version`, `occurred_at`, `producer`, `correlation_id`, `subject`, `data_classification` e `payload`. Consumidores ignoram campos desconhecidos. Mudanças incompatíveis geram um novo sufixo de versão.

## Responsabilidades transversais

- Autenticação identifica; autorização decide; o serviço de negócio executa.
- Auditoria registra ações de segurança/negócio; logging explica comportamento técnico. Um não substitui o outro.
- Analytics só recebe dados necessários, pseudonimizados quando possível e submetidos a retenção/consentimento.
- File Service nunca serve conteúdo recém-enviado antes da validação de tipo, tamanho e malware.

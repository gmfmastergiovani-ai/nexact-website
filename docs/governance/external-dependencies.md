# Dependências externas para operação

Esta matriz separa prontidão arquitetural de operação real. Nenhuma dependência abaixo é simulada ou provisionada pelo hardening.

| Dependência | Classificação | Componentes | Condição de saída |
|---|---|---|---|
| Stack/backend e runtime escolhidos por ADR | Atendida localmente | 02–07 | ADR-008 e aplicação modular executável |
| PostgreSQL e migrações automatizadas | Parcial | 02–07 | migrações/runner e smoke integrado existem; banco isolado por ambiente, drift/restore ainda devem ser executados |
| NEXACT ID e autorização backend | Necessária agora | 03–07 | autenticação, RBAC e revogação operacionais |
| NEXACT Admin | Necessária para produção | 04–07 | ações críticas, confirmação e auditoria integradas |
| Object storage e pipeline de quarentena | Necessária agora | 05/07 | upload/scan imutável e grants temporários |
| KMS/HSM e trust roots | Necessária para produção | 05/07 | assinatura/verificação e rotação ensaiadas |
| CDN e origem privada | Necessária para produção | 05/07 | download protegido, cache e invalidação testados |
| Backends OTLP de logs/métricas/traces | Necessária agora | 06/07 | collector exportando dados redigidos |
| Alert manager/on-call e dashboards | Necessária para produção | 06/07 | alertas entregues, owners/runbooks e SLOs calibrados |
| Secrets manager e identidades de workload | Necessária agora | 02–07 | nenhum segredo estático no repositório/imagem |
| DNS, TLS e domínios | Necessária para produção | 02–07 | endpoints reais com certificados/renovação |
| CI/CD, registry e artifact signing | Parcial | 02–07 | CI e smoke PostgreSQL versionados; registry, SBOM/scan, assinatura e promoção ainda pendentes |
| Remote Git oficial | Necessária agora | governança | branch/commit publicados no repositório autorizado |
| Hosting/orquestração | Necessária agora | 02–07 | ambientes Development–Production provisionados |
| Multi-região/residência de dados | Futura/opcional | plataforma | decisão baseada em escala e requisitos jurídicos |
| GraphQL/WebSockets | Futura/opcional | APIs | caso de uso aprovado sem duplicar regras |

“Necessária agora” significa necessária para iniciar implementação operacional, não autorização para provisionamento externo automático.

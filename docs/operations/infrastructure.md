# Infraestrutura, ambientes e implantação

## Topologia de referência

- DNS/CDN/WAF na borda; load balancer/gateway para APIs.
- Containers imutáveis e stateless em orquestração gerenciada. Kubernetes é uma opção de escala, não requisito da primeira implantação.
- PostgreSQL gerenciado com alta disponibilidade, PITR, encryption e connection pooling.
- Cache distribuído para dados efêmeros; nunca fonte exclusiva de entitlement ou auditoria.
- Object storage versionado para instaladores/conteúdo, com CDN, lifecycle e URLs assinadas.
- Fila/event bus com DLQ para trabalho assíncrono e outbox no banco.
- Secrets manager/KMS, registro privado e stack OpenTelemetry.

## Ambientes

| Ambiente | Dados | Acesso | Deploy |
|---|---|---|---|
| Development | sintéticos | equipe | contínuo por branch/local |
| Testing | sintéticos e descartáveis | CI/equipe | automático |
| Staging | anonimizados/sintéticos, paridade estrutural | restrito | promoção de release candidate |
| Production | reais | mínimo, just-in-time | promoção aprovada e auditada |

Cada ambiente usa contas/projetos, bancos, buckets, chaves, domínios e credenciais distintos. A aplicação falha ao iniciar se detectar combinação incompatível (por exemplo, modo Development com host/segredo marcado Production). Produção nunca é populada automaticamente com mocks.

## CI/CD

1. Lint, typecheck, testes unitários e validação de contratos.
2. Testes de integração com banco/fila efêmeros e migração do zero.
3. SAST, dependency/secret scan, SBOM e container scan.
4. Build único, versionado por commit, assinado e armazenado no registry.
5. Deploy em Testing/Staging, smoke tests e verificação de migração.
6. Promoção do mesmo artefato para Production, canary/blue-green quando suportado.
7. Verificação automática de SLO; rollback do app e compensação de migração compatível.

Feature flags separam deploy de release, têm dono/data de expiração e não contêm segredo.

## Backup e recuperação

- Backups automáticos criptografados, PITR e cópia em domínio de falha separado.
- Restauração testada trimestralmente; backup sem restore testado não é considerado controle válido.
- Runbook registra RPO/RTO medidos, dependências, comunicação e reconciliação de filas.
- Artefatos publicados são imutáveis e replicáveis a partir do registry/storage.

## Escalabilidade

Escalar API e workers horizontalmente com autoscaling por latência, CPU, fila e saturação de conexões. Usar CDN para públicos, cache com invalidação explícita, paginação e índices. Réplicas de leitura e particionamento entram após métricas. Evitar cache de decisões críticas além da janela de revogação aceitável.

## FinOps e capacidade

Recursos recebem tags de produto, ambiente, owner e cost center. Definir budgets e alertas. Testes de carga por marcos (10 mil, 100 mil, 1 milhão de usuários registrados) medem concorrência realista, e não apenas volume cadastral.


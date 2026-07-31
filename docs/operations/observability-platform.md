# NEX-PLAT-06 — Plataforma de Observabilidade

## Estado de implementação

Convenções, contratos, regras iniciais e configuração de collector estão preparados. Centralização real, dashboards e alertas operacionais dependem dos serviços e ambientes de NEX-PLAT-02–05.

## Arquitetura

```mermaid
flowchart LR
    Apps["APIs, workers, Admin e clientes"] --> SDK["OpenTelemetry SDK"]
    Infra["DB, fila, cache, storage e CDN"] --> Collect["Collectors/integrações"]
    SDK --> Collect
    Collect --> Logs["Log backend"]
    Collect --> Metrics["Metrics backend"]
    Collect --> Traces["Trace backend"]
    Logs --> UI["HealthCenter / DiagnosticCenter"]
    Metrics --> UI
    Traces --> UI
    Metrics --> Alert["AlertManager"]
    Logs --> Alert
    Alert --> Notify["Notification/on-call"]
```

Aplicações emitem OTLP para collector local/privado; credenciais de vendors não ficam na aplicação. O collector aplica batch, limites, redaction e roteamento por ambiente. Produção nunca compartilha dataset ou chave com Development.

## Componentes

| Componente | Responsabilidade |
|---|---|
| HealthCenter | catálogo de targets, liveness/readiness e visão de dependências |
| MonitoringManager | configuração, owners, SLOs e manutenção |
| MetricsEngine | métricas técnicas e de jornada com cardinalidade controlada |
| StructuredLogging | schema, redaction, retenção e consulta |
| TraceManager | propagação W3C, amostragem e análise de caminho crítico |
| AlertManager | regras, severidade, deduplicação, silenciamento e escalonamento |
| DiagnosticCenter | correlação logs-métricas-traces e timelines de incidente |

## Convenções de telemetria

- W3C `traceparent` e `tracestate`; `X-Request-Id` é correlação amigável, não substitui trace ID.
- Resource attributes obrigatórios: `service.name`, `service.version`, `deployment.environment.name`, `cloud.region` quando aplicável.
- HTTP/database/messaging seguem convenções semânticas OpenTelemetry.
- `user.id`, quando indispensável para segurança, é pseudonimizado e restrito; e-mail, token, corpo e query não entram por padrão.
- Labels nunca recebem request ID, user ID, URL completa, mensagem de erro ou outro valor ilimitado.

## Health Center

Cada target declara owner, criticidade, ambiente, endpoint, intervalo, timeout e dependências. Liveness verifica somente processo; readiness verifica capacidade mínima de servir; synthetic checks validam jornadas externas separadamente. O dashboard distingue `healthy`, `degraded`, `unhealthy`, `maintenance` e `unknown`.

Banco, storage e CDN não expõem detalhes ao público. O status público apresenta componentes agregados; o Admin protegido contém diagnóstico técnico.

## Logs

Schema mínimo: timestamp, severity, service, version, environment, event name, outcome, trace/span/request IDs e error type sanitizado. Segurança, auditoria e logs técnicos têm stores/retention/acessos distintos. Logs de auditoria são append-only e não podem ser apagados por operador comum.

## Métricas

- APIs: request rate, error rate, duration e in-flight.
- Recursos: CPU, memória, disco, rede, pool/conexões e saturação.
- Dependências: latência/erro de banco, cache, fila, storage, CDN e terceiros.
- Jornadas: login, refresh, licença, publicação, assinatura, download e notificações.
- Negócio: usuários, sessões e downloads apenas como agregados governados, não labels de alta cardinalidade.

## Tracing

Propagação atravessa gateway, API, serviço, repository, banco, fila e worker. Erros registram status sem payload sensível. Amostragem head-based cobre baseline; tail sampling preserva erros/latência alta e reduz traces saudáveis. Links unem produtor/consumidor assíncrono quando parent-child não representar a causalidade.

## Alertas

Severidades operacionais:

| Nível | Significado | Resposta |
|---|---|---|
| INFO | evento informativo, sem ação imediata | dashboard/ticket opcional |
| WARNING | degradação ou tendência com margem | horário comercial ou prevenção |
| ERROR | impacto parcial confirmado | resposta prioritária |
| CRITICAL | jornada crítica indisponível, segurança ou perda de dados | on-call imediato |

Alertas baseiam-se em sintomas/SLO e burn rate, incluem owner/runbook, agrupam duplicatas e respeitam maintenance windows auditadas. Silêncio tem autor, motivo e expiração. A regra inicial versionada está em `ops/alerts/platform.rules.yaml`.

## APIs administrativas

Consultas de saúde, métricas, logs, alertas e traces exigem permissões separadas (`observability.health.read`, `metrics.read`, `logs.read`, `alerts.manage`, `traces.read`). Toda consulta tem janela/limite; logs e traces aplicam redaction e filtros allowlisted. Exportações são auditadas.

## Dashboard e responsividade

O painel apresenta disponibilidade, SLO/error budget, serviços, alertas, saturação, histórico e tendências. Usa carregamento incremental, virtualização/paginação e auto-refresh pausável. Gráficos têm tabela/descrição alternativa e não dependem apenas de cor. Aplica a matriz 1366×768 a 2560×1440, janela reduzida, teclado e DPI 100–200%.

## Retenção e custo

Retenção é configurada por classe/ambiente após requisitos legais e de diagnóstico. Sampling, tiers de storage, budgets e alertas de ingestão impedem custo ilimitado. Nunca reduzir auditoria/segurança sem análise formal.

## Critérios funcionais bloqueados

“Todos os serviços monitorados”, centralização real, tracing ponta a ponta, alertas entregues e dashboard funcional requerem workloads implantados. Após NEX-PLAT-02–05, validar por falhas injetadas, traces sintéticos, alert tests, controle de acesso e exercícios de incidente.


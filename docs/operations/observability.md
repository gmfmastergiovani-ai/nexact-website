# Observabilidade e operação

## Telemetria

- Logs JSON com `timestamp`, `severity`, `service`, `environment`, `version`, `request_id`, `trace_id`, `event`, `outcome` e IDs não sensíveis.
- Métricas RED para APIs (rate, errors, duration) e USE para recursos (utilization, saturation, errors).
- Tracing distribuído OpenTelemetry com W3C Trace Context, amostragem e redaction.
- Error tracking agrupa por versão/ambiente, sem payload sensível.

## Health checks

- `/health/live`: apenas processo/event loop; nunca depende do banco.
- `/health/ready`: dependências mínimas para receber tráfego, com timeout.
- `/health/startup`: inicialização/migração quando aplicável.
- Status público agrega disponibilidade sem expor topologia ou erro interno.

## Sinais e SLOs iniciais

| Jornada | SLI | Objetivo inicial |
|---|---|---|
| Login/refresh | sucesso e latência | 99,9% / p95 < 500 ms |
| Consulta de licença | sucesso e latência | 99,9% / p95 < 300 ms |
| Download | disponibilidade do artefato | 99,9% |
| Admin | sucesso de operações autorizadas | 99,5% |

Objetivos são propostas e serão calibrados com baselines. Alertas usam burn rate do error budget e sintomas do usuário, não apenas CPU. Cada alerta acionável aponta para owner e runbook.

## Dashboards e alertas

Dashboards por ambiente mostram tráfego, erros, latência, saturação, filas/DLQ, pool do banco, cache, autenticação, releases e custo. Alertas críticos: indisponibilidade, erro elevado, latência sustentada, backlog crescente, falha de backup, certificado próximo do vencimento, mudança administrativa anômala e detecção de abuso.

## Diagnóstico e incidentes

Severidade, comando do incidente, canal, cronologia, mitigação e comunicação seguem runbook. Postmortem sem culpabilização registra impacto, detecção, causa, fatores contribuintes e ações com dono/prazo. Logs de auditoria são preservados separadamente da telemetria operacional.


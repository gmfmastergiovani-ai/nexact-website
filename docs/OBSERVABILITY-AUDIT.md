# P15 — Monitoramento, Observabilidade e Auditoria

O Sistema Central de Monitoramento, Observabilidade e Auditoria consolida a visibilidade operacional da Plataforma NEXACT.

Ele registra logs, eventos auditáveis, métricas, saúde dos serviços e alertas para que NEXACT Admin, APIs Centrais, NEXACT ID, Licenciamento, Downloads, IAM/RBAC e futuros produtos operem com rastreabilidade.

## Objetivos

- Registrar logs técnicos com severidade, origem, serviço e request id.
- Preservar auditoria administrativa permanente.
- Coletar métricas de runtime e negócio.
- Expor saúde dos serviços.
- Preparar alertas operacionais.
- Permitir diagnóstico pelo NEXACT Admin.

## Modelos

Modelos Prisma usados:

- `ApplicationLog`
- `AuditLog`
- `PlatformEvent`
- `ObservabilityMetric`
- `ObservabilityAlert`

`ApplicationLog` foi expandido com:

- `source`
- `service`
- `severity`
- `requestId`
- `ipAddress`
- `userAgent`
- `durationMs`

## Serviço central

Arquivo principal:

```txt
src/server/observability/observability-service.ts
```

Responsabilidades:

- `recordLog`
- `recordAudit`
- `recordMetric`
- `createAlert`
- `getDashboard`
- `listLogs`
- `listAudit`
- `listAlerts`

Quando `DATABASE_URL` não está configurado, o serviço retorna modo `safe-fallback`, preservando build, preview e desenvolvimento local.

## APIs administrativas

Endpoints:

- `GET /api/admin/observability`
- `GET /api/admin/observability/logs`
- `GET /api/admin/observability/audit`
- `POST /api/admin/observability/metrics`
- `GET /api/admin/observability/alerts`
- `POST /api/admin/observability/alerts`

Todas as rotas usam NEXACT ID e validação administrativa server-side.

## NEXACT Admin

Páginas:

- `/admin/analytics`: dashboard central de monitoramento.
- `/admin/logs`: consulta de logs técnicos.
- `/admin/audit`: consulta de auditoria permanente.

## Logs

Logs devem conter:

- data/hora;
- origem;
- serviço;
- contexto;
- severidade;
- request id;
- mensagem;
- metadados opcionais.

Erros de APIs convertidos por `apiFromServiceResult` geram log automaticamente em `ApplicationLog` quando o banco está configurado.

## Métricas

Métricas preparadas:

- tempo de resposta;
- memória RSS;
- heap usado;
- uptime;
- sessões ativas;
- downloads;
- feedbacks;
- erros nas últimas 24h;
- eventos de auditoria nas últimas 24h.

## Auditoria

Auditoria registra alterações administrativas e eventos sensíveis, incluindo:

- permissões;
- licenças;
- produtos;
- usuários;
- organizações;
- configurações;
- publicações;
- downloads;
- feedbacks.

Auditoria deve ser tratada como permanente e imutável. Correções futuras devem gerar novos eventos, não alterar histórico existente.

## Alertas

Alertas suportam:

- `info`
- `warning`
- `critical`

Status inicial:

- `open`

Estados futuros preparados:

- `acknowledged`
- `resolved`

O envio por e-mail, push, Slack ou outro canal será conectado em etapa futura.

## Segurança

- Logs e auditoria são acessíveis apenas por APIs administrativas protegidas.
- Acesso depende de NEXACT ID e IAM/RBAC.
- Eventos críticos devem incluir ator, entidade, IP e user agent sempre que possível.
- Dados sensíveis não devem ser gravados em texto puro nos metadados.

## Evolução futura

- integração com provedor externo de APM;
- tracing distribuído;
- dashboards realtime;
- alertas por e-mail e push;
- retenção configurável;
- exportação de auditoria;
- correlação automática por request id;
- métricas por produto e por organização.

# P20 — Sistema de Telemetria, Diagnóstico e Relatórios Técnicos

Este documento define a arquitetura oficial de telemetria opt-in da Plataforma NEXACT.

## Princípios

- A telemetria é sempre opcional.
- Nenhum evento técnico é aceito sem consentimento explícito.
- O usuário pode aceitar, recusar, alterar ou revogar sua decisão.
- Relatórios técnicos manuais exigem pré-visualização antes do envio.
- A plataforma não coleta arquivos, desenhos, documentos, conteúdo de projeto ou dados pessoais desnecessários.
- Metadados sensíveis são descartados no servidor.
- Logs técnicos passam por sanitização antes de serem armazenados.

## Dados permitidos

- Identificador pseudônimo do usuário ou instalação.
- Produto, versão, canal, sistema operacional, arquitetura e idioma.
- Tempo de inicialização.
- Tempo de abertura de arquivo, sem conteúdo do arquivo.
- Tempo de operações internas.
- Tempo de resposta de APIs.
- Erros, exceções e crashes.
- Uso aproximado de memória e CPU.

## Dados proibidos

- Arquivos do usuário.
- Desenhos, documentos e entidades do projeto.
- Conteúdo de arquivos.
- Senhas, tokens, segredos e chaves.
- CPF, telefone, e-mail e outros dados pessoais sem necessidade operacional.

## Endpoints

### `GET /api/v1/telemetry/consent`

Consulta a preferência atual.

Parâmetros:

- `appId`
- `subjectId`

### `POST /api/v1/telemetry/consent`

Registra aceite, recusa ou revogação.

Campos:

- `subjectId`
- `appId`
- `status`: `accepted`, `declined` ou `revoked`
- `channel`
- `consentVersion`

### `POST /api/v1/telemetry/events`

Registra evento técnico somente quando o consentimento está ativo.

Tipos previstos:

- `startup`
- `file-open`
- `operation`
- `api`
- `error`
- `exception`
- `crash`

### `POST /api/v1/telemetry/reports`

Recebe relatório técnico manual após pré-visualização do usuário.

O campo `previewAccepted` deve ser `true`.

### `GET /api/admin/telemetry`

Retorna dashboard administrativo agregado. Requer usuário administrador via NEXACT ID.

## Painéis

- `/telemetria`: tela de consentimento e exemplo de relatório manual.
- `/admin/telemetry`: painel administrativo com métricas agregadas, opt-ins, falhas por versão, plataformas afetadas e relatórios recentes.

## Retenção

A retenção técnica inicial é documentada como 90 dias. A implementação está preparada para evoluir para políticas configuráveis por produto, canal e tipo de evento.

## Integrações futuras

- Persistência definitiva via Prisma/PostgreSQL.
- Vinculação com releases e downloads.
- Alertas automáticos no módulo de observabilidade.
- Correlação com feedbacks quando o usuário anexar relatório técnico manualmente.
- Dashboards históricos por produto e canal.

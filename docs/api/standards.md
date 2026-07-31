# Padrão de APIs

## REST e versionamento

- Base pública: `/v1`; versão principal no caminho.
- Recursos em plural e `kebab-case`; JSON em `snake_case`; timestamps RFC 3339 UTC.
- Métodos seguem semântica HTTP. `PUT` substitui, `PATCH` altera parcialmente e `DELETE` deve ser idempotente.
- Versão principal permanece compatível: campos opcionais podem ser adicionados, campos não são removidos ou reinterpretados.
- Depreciação é publicada em documentação e headers `Deprecation`/`Sunset`, com telemetria de consumidores.

## Autenticação e contexto

Access token JWT curto no header `Authorization: Bearer`. Refresh token é opaco, rotativo e aceito apenas no endpoint dedicado. APIs não confiam em papel ou permissão enviado pelo cliente; o backend deriva o contexto.

Headers comuns:

| Header | Uso |
|---|---|
| `X-Request-Id` | UUID fornecido ou gerado no edge |
| `traceparent` | propagação W3C Trace Context |
| `Idempotency-Key` | obrigatório para criações/operações críticas repetíveis |
| `Accept-Language` | localização de conteúdo, nunca de códigos de erro |

## Paginação, filtros e ordenação

- Cursor opaco para coleções mutáveis: `?limit=50&cursor=...`; máximo padrão 100.
- Offset apenas em relatórios estáveis quando o custo estiver limitado.
- Filtros são allowlisted: `filter[status]=active`; ordenação: `sort=-created_at,name`.
- Resposta inclui `data` e `meta.next_cursor`; totais são opcionais porque podem ser caros.

## Erros

Formato `application/problem+json` (RFC 9457), com `type`, `title`, `status`, `detail`, `instance`, `code`, `request_id` e `errors`. `detail` nunca revela stack, consulta, segredo ou existência de conta quando isso facilitar enumeração.

| Status | Uso |
|---|---|
| 400 | requisição malformada |
| 401 | autenticação ausente/inválida |
| 403 | identidade válida sem permissão |
| 404 | recurso ausente ou ocultado por política |
| 409 | conflito de estado/duplicidade |
| 422 | validação semântica |
| 429 | limite excedido, com `Retry-After` |

## Rate limiting

Limites combinam IP/rede, sujeito, dispositivo, produto e rota. Login, recuperação e registro usam limites mais restritos e proteção progressiva; endpoints administrativos têm orçamento próprio. Respostas são uniformes para reduzir enumeração. Valores concretos são configurados e medidos por ambiente no NEX-PLAT-02.

## GraphQL e WebSockets

GraphQL, quando adotado, é adaptador sobre casos de uso existentes, com depth/complexity limits, persisted queries e autorização por campo/recurso. WebSockets usam token curto no handshake, reautorização e quotas de conexão; eventos não carregam segredos nem substituem uma fonte durável.

## Contrato e compatibilidade

`specs/openapi.yaml` é a fonte de verdade mínima. CI deve validar sintaxe, lint, breaking changes e exemplos. SDKs gerados não contêm lógica de autorização.


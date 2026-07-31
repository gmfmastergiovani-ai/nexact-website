# Feature Flags e Configuração Remota

## Arquitetura

O Platform Core mantém `FeatureFlag`, `RemoteConfiguration` e o histórico imutável `ConfigurationChange` no banco central. Cada registro pertence a um produto do catálogo, é versionado e só pode ser alterado por usuário autenticado com a permissão IAM `settings:configure`.

As regras aceitam canal (`development`, `preview`, `beta`, `stable`), intervalo de versão, tipo de licença, organização, usuário, grupos e região. Campos presentes são combinados com AND; listas do mesmo campo usam OR. O rollout usa uma distribuição determinística baseada na chave e no sujeito, evitando alternância entre consultas.

## APIs

- `GET|POST|PATCH|DELETE /api/admin/feature-flags`: administração e filtros.
- `GET|POST|PATCH|DELETE /api/admin/remote-configurations`: parâmetros tipados.
- `GET /api/admin/configuration-history`: histórico administrativo.
- `GET /api/v1/runtime-config?product=nexactcad&version=...&channel=...`: snapshot resolvido para o produto autenticado.

O tipo de licença é revalidado no servidor e não é aceito como autoridade do cliente. Configurações críticas devem continuar validadas pelo serviço de domínio responsável; a flag apenas controla exposição/comportamento permitido.

## Sincronização e cache

`RuntimeConfigClient` consulta automaticamente, aceita atualização sob demanda por `refresh()`, respeita o menor TTL entregue e usa ETag. O snapshot só entra no cache depois de resposta válida e recebe checksum de integridade. Em falha temporária, `refresh()` retorna a última configuração válida com a origem `stale-cache`; dados corrompidos são descartados.

No NexactCAD, instancie o cliente com `product: "nexactcad"`, URL da Plataforma e um provedor de access token do NEXACT ID. Consulte `get()` na inicialização e `refresh()` em reconexões ou ações manuais.

## Auditoria

Criações, alterações, ativações, desativações e exclusões lógicas geram simultaneamente um `ConfigurationChange` com estado anterior/posterior e um `AuditLog` global. Exclusões preservam o histórico e impedem nova entrega aos clientes.

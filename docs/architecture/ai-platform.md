# Preparação da AI Platform

A AI Platform é uma camada governada, não acesso direto de módulos a provedores. Ela abstrai modelos, quotas, políticas, ferramentas, prompts versionados, avaliações e custos.

## Componentes futuros

- Model Gateway com roteamento, timeout, retry e budgets.
- Registry de prompts/agentes e versões imutáveis.
- Tool Gateway com allowlist, autorização por ação e aprovação humana.
- RAG/Content adapters com ACL propagada e citação de origem.
- Evaluation pipeline para qualidade, segurança, regressão e custo.
- Execution ledger auditável, com redaction e retenção por classe.

## Guardrails

Dados restritos não são enviados a provedor sem contrato/base autorizada. Conteúdo recuperado não eleva permissão. Ações com efeito externo ou destrutivo exigem política e, conforme risco, confirmação humana. Prompts e respostas não são logs livres de retenção; telemetria é minimizada. Recomendações comerciais devem ser identificáveis e explicáveis por `reason_code`/versão.


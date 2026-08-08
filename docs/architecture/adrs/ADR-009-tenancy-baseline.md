# ADR-009 — Baseline de tenancy

- Estado: Aceito
- Data: 2026-08-08
- Escopo: NEX-PLAT-02

## Contexto

Os primeiros clientes são contas individuais e os requisitos de organização, workspace, residência regional e isolamento físico ainda não foram aprovados. Inventar essas cardinalidades agora fixaria uma fronteira de segurança sem requisito verificável.

## Decisão

A primeira migração implementa identidade global por usuário e catálogo global por produto. Nenhuma linha é implicitamente compartilhada entre organizações. Recursos futuros que exijam colaboração só serão criados após ADR específica de tenancy, com `tenant_id` obrigatório, autorização server-side e estratégia explícita de isolamento/migração.

Não será adicionado `tenant_id` anulável preventivo às tabelas atuais. A evolução seguirá expand/contract e backfill auditado antes de qualquer constraint obrigatória.

## Consequências

- O runtime atual atende contas individuais sem fingir isolamento organizacional.
- NEX-PLAT-03 deve decidir organizações/workspaces antes de implementar recursos compartilhados.
- APIs podem carregar contexto de tenant no futuro, mas não aceitam um tenant não autorizado como fonte de verdade.

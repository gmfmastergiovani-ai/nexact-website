# NF-05 — Founder 001 runbook

**Não executar até todos os gates do pre-pilot estarem aprovados.** Applications e admissions começam e terminam em `false`. Uma janela para pessoa real exige autorização humana registrada.

1. Dois operadores confirmam ambiente candidato, backup/restore PASS, reconciliation PASS, 14/14 PASS, legal aprovado, capacidade 100 e histórico real zero.
2. Reviewer verifica a pessoa física, cria/vincula o usuário Plataforma e inclui somente seu UUID em `FOUNDERS_VERIFIED_PERSON_IDS` pelo secrets manager.
3. Owner abre somente `applications_enabled`; admission continua `false`.
4. Reviewer cria a application controlada, registra policy version, requisitos, motivo e marca `ELIGIBLE`.
5. Admission Operator confirma FIFO/Ready e cria o HOLD. Registrar expiração sem alterá-la manualmente.
6. Segundo ator distinto revisa pessoa, application, elegibilidade, HOLD, flags, zero history e checklist; registra aprovação operacional fora da API antes do commit.
7. Owner abre `admissions_enabled` somente na janela aprovada. Admission Operator envia o commit sem ordinal fornecido pelo cliente e preserva a `Idempotency-Key`.
8. Confirmar exatamente `NEXACT FOUNDER · 001/100`, audit `founders.admitted`, identity link, HOLD `CONSUMED`, outbox persistido e capacity `committed=1`, `available=99`, `integrity=true`.
9. Repetir a mesma requisição com a mesma chave e payload; confirmar resultado idêntico e nenhuma nova posição.
10. Owner fecha imediatamente `applications_enabled=false` e `admissions_enabled=false`; executar reconciliation e arquivar evidências não sensíveis.

Se qualquer confirmação divergir: **STOP ADMISSIONS**, não apagar dados, não reutilizar número, preservar logs/audit/outbox e iniciar o procedimento de recuperação.

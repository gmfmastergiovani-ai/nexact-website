# Founder 001 — checklist de autorização e execução humana

> **Estado:** `HUMAN_CREDENTIAL_ACTION_REQUIRED`
> **Legal mínimo:** `FOUNDERS-PILOT-LEGAL-MINIMUM-v1`
> Este documento prepara a primeira admissão real. Não adiciona pessoa à allowlist, não ativa flags e não autoriza o commit.

## 1. Responsáveis humanos obrigatórios

Duas contas ativas distintas da Plataforma precisam ser indicadas; nenhuma identidade é presumida neste documento.

| Responsabilidade | Configuração mínima | Identidade |
| --- | --- | --- |
| Operador primário/de admissão | UUID em `FOUNDERS_OWNER_IDS` e `FOUNDERS_ADMISSION_IDS`, durante a janela autorizada | **INDISPONÍVEL — nenhuma conta ativa** |
| Segundo revisor | UUID diferente em `FOUNDERS_REVIEWER_IDS`; incluir também em `FOUNDERS_SENSITIVE_IDS` se executar aprovação sensível em duas pessoas | **INDISPONÍVEL — nenhuma conta ativa** |

O segundo revisor não pode ser a mesma pessoa nem a mesma conta do operador primário. Não conceder papéis adicionais sem necessidade operacional.

Consulta somente leitura realizada em 13 de setembro de 2026 no banco real `nexact-platform-pilot`: **0 contas com `users.status='active'`**. Portanto, não existem nomes ou UUIDs candidatos a listar e nenhum grant Founder atual pode ser atribuído a uma conta ativa.

Para resolver o bloqueio, duas pessoas distintas devem criar contas separadas por `POST /v1/auth/register`, informando os aceites exigidos e um nome de exibição. O cadastro atual nasce com estado `pending`; como a API não expõe fluxo de ativação, um responsável autorizado deverá executar o mecanismo controlado e auditável descrito abaixo para cada UUID antes de qualquer grant Founder. Não improvisar alteração direta no banco nem adicionar os UUIDs às variáveis enquanto as contas não aparecerem como `active` em nova consulta somente leitura.

O helper `scripts/register-pilot-operator.ps1` coleta a senha diretamente no terminal humano, envia o cadastro por HTTPS e exibe somente nome, UUID e status. A senha não é recebida pelo agente nem gravada em arquivo. Após os dois cadastros, `scripts/founder-operator-activate.mjs` executa a transição `pending` → `active` em uma transação controlada, exige ambiente e confirmação explícitos, valida identidades distintas, bloqueia se Founding 100 ou flags divergirem e grava `auth.user.activated` com estado anterior, estado novo, contexto, timestamp e correlação na auditoria.

## 2. Pessoa física e allowlist

Escolher exatamente uma pessoa física real somente após aprovação humana deste gate. Não usar e-mail como identidade canônica.

Procedimento futuro, ainda não executado:

1. verificar a identidade e a elegibilidade da pessoa por procedimento humano controlado;
2. criar ou vincular uma conta ativa da Plataforma;
3. confirmar que o UUID canônico corresponde a `users.id`/`person_id`;
4. coletar aceite afirmativo de `FOUNDERS-PILOT-LEGAL-MINIMUM-v1` e registrar os quatro campos mínimos;
5. incluir somente esse UUID em `FOUNDERS_VERIFIED_PERSON_IDS` pelo gerenciador de segredos;
6. realizar revisão independente antes de abrir qualquer janela de admissão.

Nenhuma pessoa foi escolhida ou adicionada durante a preparação deste documento.

## 3. Evidência técnica atual

Em 13 de setembro de 2026, o preflight somente leitura `node scripts/founder-pilot-preflight.mjs` foi novamente executado na instância real `nexact-platform-pilot` e retornou `PASS`:

- geração Founding 100 com capacidade 100;
- `applications_enabled=false` e `admissions_enabled=false`;
- `last_ordinal=0`, Founder Numbers 0, memberships 0 e HOLDs ativos 0;
- outbox pendente 0 e dead-letter 0;
- runtime com privilégios mínimos, migrations `0001` a `0005` íntegras e estado vazio antes da primeira pessoa.

O endpoint `/v1/health/ready` também retornou `status=ok`. Esta evidência não substitui a repetição da consulta abaixo imediatamente antes da janela autorizada.

Public Applications e FD35 continuam ausentes/desligados conforme a configuração e o escopo implantados; nenhuma funcionalidade pública ou comercial foi criada neste gate.

## 4. Checklist obrigatório antes da admissão

- [x] Legal Minimum human-approved (`FOUNDERS-PILOT-LEGAL-MINIMUM-v1`, decisão `APPROVED_FOR_CLOSED_CONTROLLED_PILOT`; contato `feedback@nexact.com.br`).
- [ ] participant identified (uma pessoa física escolhida por decisão humana).
- [ ] PF verified.
- [ ] `person_id` linked à conta ativa da Plataforma; e-mail não usado como chave canônica.
- [ ] Primary Operator configured por UUID.
- [ ] Second Reviewer configured por UUID realmente distinto.
- [ ] Founding 100 real state = 0 committed, confirmado pela consulta somente leitura abaixo.
- [ ] applications flag intentionally enabled only if required, somente na janela controlada.
- [ ] admissions flag intentionally enabled for controlled operation, somente após autorização explícita.
- [ ] application/invitation created.
- [ ] Legal Minimum v1 accepted, com os quatro campos mínimos de aceite.
- [ ] eligibility = `ELIGIBLE`.
- [ ] `ready_for_admission` confirmado.
- [ ] HOLD active e dentro da expiração.
- [ ] two-person verification registrada.
- [ ] Admission Commit enviado sem ordinal do cliente e com `Idempotency-Key` preservada.
- [ ] result = `001/100`.
- [ ] membership = `ACTIVE`.
- [ ] audit PASS, incluindo `founders.admitted`, identity link e outbox.
- [ ] capacity = 99 disponíveis e `integrity=true`.
- [ ] idempotency replay returns same Founder, sem consumir nova posição.
- [ ] admissions returned to OFF after controlled operation; applications também retornada a OFF.

Antes de abrir a janela, confirmar adicionalmente que backup/restore, reconciliação, suíte T1–T14 e segurança permanecem aprovados, que somente a PF verificada está na allowlist e que Public Applications e FD35 continuam desligados.

## 5. Consulta segura de pré-admissão

Executar no PostgreSQL real imediatamente antes da janela. A transação é estritamente somente leitura.

```sql
BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY;

WITH state AS (
  SELECT
    g.id AS generation,
    g.capacity,
    g.last_ordinal,
    (SELECT count(*)::int FROM founder_numbers WHERE generation_id = g.id) AS numbers,
    (SELECT count(*)::int FROM founder_memberships WHERE generation_id = g.id) AS memberships,
    (SELECT count(DISTINCT ordinal)::int FROM founder_numbers WHERE generation_id = g.id) AS unique_ordinals,
    (SELECT coalesce(max(ordinal), 0)::int FROM founder_numbers WHERE generation_id = g.id) AS maximum_ordinal,
    (
      SELECT count(*)::int
      FROM founder_capacity_holds
      WHERE generation_id = g.id
        AND state = 'ACTIVE'
        AND expires_at > transaction_timestamp()
    ) AS active_holds
  FROM founder_generations g
  WHERE g.id = 'FOUNDING_100'
)
SELECT
  generation,
  capacity,
  numbers AS committed,
  numbers,
  memberships,
  (
    generation = 'FOUNDING_100'
    AND capacity = 100
    AND last_ordinal = 0
    AND numbers = 0
    AND memberships = 0
    AND unique_ordinals = 0
    AND maximum_ordinal = 0
    AND active_holds = 0
  ) AS integrity
FROM state;

COMMIT;
```

Resultado obrigatório antes de prosseguir:

| generation | capacity | committed | numbers | memberships | integrity |
| --- | ---: | ---: | ---: | ---: | --- |
| `FOUNDING_100` | 100 | 0 | 0 | 0 | `true` |

Qualquer linha ausente, adicional ou divergente exige **STOP**. Não abrir applications/admissions, não corrigir dados manualmente, não apagar registros e não escolher outro número.

## 6. Janela controlada — somente após autorização

Seguir [NF-05-founder-001-runbook.md](./NF-05-founder-001-runbook.md). `applications_enabled` pode ficar `true` apenas durante a candidatura controlada; `admissions_enabled` somente durante o commit autorizado. O ordinal nunca é escolhido pelo cliente. Preservar `Idempotency-Key`, auditoria e evidências não sensíveis.

## 7. Estado obrigatório após o commit autorizado

Não executar nesta preparação. Após a admissão, o resultado esperado é:

| Verificação | Valor esperado |
| --- | --- |
| generation | `FOUNDING_100` |
| committed | 1 |
| available | 99 |
| Founder Number | `001` (`NEXACT FOUNDER · 001/100`) |
| membership | `ACTIVE` |
| integrity | `true` |

Confirmar também HOLD `CONSUMED`, audit `founders.admitted`, vínculo de identidade, outbox persistido e replay idempotente sem nova posição.

## 8. Encerramento obrigatório

Ao terminar, confirmar novamente:

- [ ] `applications_enabled=false`;
- [ ] `admissions_enabled=false`;
- [ ] Public Applications desligado;
- [ ] FD35 desligado;
- [ ] reconciliação `integrity=true`;
- [ ] evidências não sensíveis arquivadas.

Em qualquer divergência: **STOP ADMISSIONS**, preservar banco, logs, auditoria e outbox; não reutilizar número e iniciar recuperação controlada.

## 9. Pendências exclusivamente humanas

- criar e ativar, por procedimento controlado e auditável, duas contas distintas da Plataforma;
- depois de nova leitura confirmar ambas como `active`, escolher explicitamente qual UUID será o operador primário/de admissão e qual UUID distinto será o segundo revisor;
- escolher e verificar a primeira pessoa física, obter seu aceite e autorizar expressamente a janela.

Até essas decisões, todos os flags permanecem desligados e o Founder 001 não é admitido.

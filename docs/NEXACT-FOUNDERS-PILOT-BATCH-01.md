# NEXACT Founders — Controlled Pilot Batch 01

## Objetivo

O Pilot Batch 01 transforma a Interest List em um fluxo operacional controlado para selecionar próximos participantes reais do NEXACT Founders sem abrir candidaturas públicas.

## Princípios obrigatórios

- Interest List não é Founder Application.
- Convite para piloto não é admissão.
- Convite para piloto não cria HOLD.
- Convite para piloto não cria Founder Number.
- Convite para piloto não reserva a posição `002/100`.
- A data de registro na Interest List não define FIFO, prioridade ordinal ou direito adquirido.
- FD35 permanece `OFF`.
- Public Applications permanece `OFF`.
- Founder 001/100 permanece ativo e preservado.

## Estados da Interest List

- `INTERESTED`: interessado registrado.
- `CONTACTED`: contato manual iniciado.
- `INVITED_TO_PILOT`: convidado para a próxima etapa do Controlled Pilot.
- `CONVERTED_TO_APPLICATION`: candidatura controlada criada a partir do interesse.
- `ARCHIVED`: registro encerrado sem avanço.

## Admin Selection

O console operacional está em:

`/admin/founders`

Campos mínimos:

- nome;
- e-mail;
- área;
- data de interesse;
- status;
- origem;
- notas operacionais mínimas;
- ação `Convidar para piloto`;
- ação `Converter em candidatura`;
- ação `Arquivar`.

A tela carrega registros apenas por API administrativa autenticada.
Por padrão, registros `ARCHIVED` ficam ocultos da lista operacional; o filtro de status permite consulta histórica.

## APIs administrativas

Todas exigem `Authorization: Bearer <token>` e permissão administrativa validada pela Platform API.

A autoridade operacional de autenticação é a Platform API/Railway. O Website/Vercel não deve validar localmente tokens emitidos pela Platform API e não deve manter um segundo sistema de autenticação para o Admin Founders.

- `GET /api/admin/founders/interests`
- `POST /api/admin/founders/interests/{id}/invite`
- `POST /api/admin/founders/interests/{id}/convert`
- `POST /api/admin/founders/interests/{id}/archive`

Integração configurável:

- `PLATFORM_API_BASE_URL`
- `PLATFORM_API_ADMIN_FOUNDERS_OPERATOR_PATH`
- `PLATFORM_API_ADMIN_FOUNDERS_MEMBERSHIP_RESOLUTION_PATH`

Contrato de autorização:

- `GET /v1/admin/founders/operator`
- `founder_membership` representa apenas a participação Founder do usuário.
- `founder_operator_grants` representa as permissões operacionais administrativas.
- Founder Membership e Founder Operator Grants são conceitos separados.
- O Website deve consumir esse contrato explícito da Platform API e não reconstruir permissões a partir de claims JWT.
- O Website usa `POST /v1/admin/founders/membership-resolution` para descobrir, por identidade canônica ativa da Platform API, se um registro da Interest List já possui Founder Membership.

## Proteção de Founder existente

Antes de convidar ou converter, o Website consulta a Platform API para confirmar se a identidade vinculada ao contato já possui Founder Membership ativa na geração `FOUNDING_100`.

Quando existir membership ativa:

- a UI exibe `Já é Founder`;
- `Convidar para piloto` fica indisponível;
- `Converter em candidatura` fica indisponível;
- o servidor retorna conflito se a ação for chamada diretamente.

Essa proteção não usa e-mail como prova final de Founder. O e-mail é usado apenas para resolver a conta ativa na Platform API; a confirmação depende do vínculo canônico em `founder_identity_links`/`founder_memberships`.

## Arquivamento

O arquivamento:

- preserva fisicamente o registro original;
- altera `metadata.status` para `ARCHIVED`;
- registra `metadata.previousStatus`;
- adiciona nota operacional quando fornecida;
- registra auditoria `FoundersInterestArchived`;
- é idempotente quando o registro já está arquivado;
- não cria candidatura, HOLD, Founder Membership, Founder Number ou admissão.

## Convite

O convite:

- referencia o registro original da Interest List;
- preserva `metadata.source`;
- registra auditoria `FoundersPilotInvitationSent`;
- envia e-mail transacional `founders-pilot-invitation`;
- define `metadata.status = INVITED_TO_PILOT`;
- registra `metadata.batch = PILOT_BATCH_01`;
- não cria candidatura;
- não cria HOLD;
- não cria Founder Membership;
- não cria Founder Number;
- não altera capacidade do Founding 100.

Copy obrigatório do e-mail:

> Você foi convidado para participar da próxima etapa do NEXACT Founders.

O e-mail também deve informar que não há garantia de admissão, reserva, vaga ou Founder Number.

## Conversão para candidatura

A conversão:

- cria registro separado de candidatura controlada;
- usa `metadata.kind = founders_application`;
- usa `metadata.source = CONTROLLED_PILOT_INTEREST_LIST`;
- mantém `eligibilityStatus = PENDING_MANUAL_REVIEW`;
- exige revisão posterior;
- permanece idempotente quando `applicationId` já existe no interesse;
- não cria HOLD, Founder Membership, Founder Number ou admissão.

## Elegibilidade

A elegibilidade usa checklist versionado:

`NF-ELIGIBILITY-CHECKLIST-v1`

Nenhum score automático foi criado. A análise é manual.

## HOLD

HOLD só poderá existir em etapa futura quando:

1. candidatura estiver `ELIGIBLE`;
2. candidatura estiver `READY_FOR_ADMISSION`;
3. revisão manual confirmar avanço;
4. o HOLD for criado explicitamente.

Tempo padrão previsto:

- 48 horas;
- uma extensão administrativa permitida até 72 horas.

Esta sprint não cria HOLD.

## Second Review Distinct Actor Gate

Toda futura admissão deve exigir uma segunda revisão por ator distinto do primeiro avaliador.

A candidatura controlada já registra:

- `secondReview.required = true`;
- `secondReview.status = PENDING_DISTINCT_ACTOR`.

## Admission

A admissão permanece manual e fora desta sprint.

## Next Expected Number

`002/100` é apenas o próximo número esperado. Ele não está reservado e não deve ser exibido ao candidato antes do Admission Commit.

## Analytics

Eventos preparados quando a infraestrutura de eventos estiver disponível:

- `interest_registered`;
- `pilot_invitation_sent`;
- `interest_converted_to_application`.

## Founding 100

Estado operacional esperado:

- committed: `1`;
- available: `99`;
- Founder Numbers: `1`;
- memberships: `1`;
- integrity: `PASS`.

## Resultado esperado

Quando as APIs, console admin, e-mail e documentação estiverem disponíveis, o estado operacional é:

`PILOT_BATCH_01_READY_FOR_SELECTION`

Próxima ação humana:

`Select the first external participant for Pilot Batch 01.`

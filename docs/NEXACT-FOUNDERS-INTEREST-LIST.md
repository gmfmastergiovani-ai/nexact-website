# NEXACT Founders Interest List

## Objetivo

A Interest List permite que uma pessoa registre interesse em acompanhar a abertura futura do Founding 100, mantendo o programa em Controlled Pilot.

## Escopo

A Interest List não é candidatura, elegibilidade, reserva, HOLD, Founder Membership ou Founder Number.

## Fluxo público

1. Visitante acessa `/founders`.
2. Visitante clica em “Quero fazer parte do Founding 100”.
3. Visitante informa nome, e-mail, área de atuação e mensagem opcional.
4. Visitante aceita o aviso obrigatório de não garantia.
5. Plataforma registra o interesse e retorna “Interesse registrado.”.
6. Quando `RESEND_API_KEY` está configurada, a Plataforma envia uma confirmação transacional de recebimento do interesse.

## Dados coletados

- Nome.
- E-mail.
- Área de atuação.
- Mensagem opcional.
- User agent técnico, quando disponível.

Não são coletados CPF, documento, endereço ou dados sensíveis desnecessários.

## Persistência

Sem criar um CRM ou banco paralelo, a Interest List utiliza a infraestrutura existente do Feedback Center.

Cada registro é salvo como feedback com:

- `title`: `Founders Interest List — <nome>`.
- `category`: `other`.
- `priority`: `low`.
- `metadata.kind`: `founders_interest`.
- `metadata.status`: `INTERESTED`.
- `metadata.source`: `founders-public-page`.

## Estados

- `INTERESTED`.
- `CONTACTED`.
- `INVITED_TO_PILOT`.
- `CONVERTED_TO_APPLICATION`.
- `ARCHIVED`.

`INVITED_TO_PILOT` não cria candidatura, HOLD, reserva, Founder Membership ou Founder Number.

`CONVERTED_TO_APPLICATION` indica apenas que um operador avançou manualmente o registro para uma candidatura controlada. A admissão continua manual e separada.

## Duplicidade

O e-mail é usado apenas como contato da Interest List. Um novo envio com o mesmo e-mail atualiza o registro existente, incrementa `submittedCount` e não cria spam de registros.

## Privacidade

Finalidades permitidas:

- registrar interesse;
- comunicar novidades relacionadas ao NEXACT Founders;
- informar futura abertura de candidaturas.

Contato para dúvidas: `feedback@nexact.com.br`.

## E-mail transacional

O fluxo reutiliza o serviço transacional oficial da plataforma:

- provider: Resend;
- variável: `RESEND_API_KEY`;
- template: `founders-interest-confirmation`;
- from: `TRANSACTIONAL_EMAIL_FROM`;
- reply-to: `TRANSACTIONAL_EMAIL_REPLY_TO`.

O e-mail confirma apenas o registro de interesse. Ele não abre candidatura, não reserva vaga e não atribui Founder Number.

Envios duplicados utilizam `Idempotency-Key` baseada no e-mail para reduzir spam em retentativas.

## Anti-abuse

O endpoint usa:

- validação server-side com Zod;
- rate limit em memória já existente;
- honeypot `website`.

Não há CAPTCHA pago.

## Administração

A lista pode ser consultada no NEXACT Admin pelo Painel Central de Feedback:

`/admin/feedback?q=Founders%20Interest%20List`

Para a seleção operacional do Controlled Pilot, use:

`/admin/founders`

A tela `/admin/founders` não expõe dados pessoais sem token administrativo. Ela consome APIs protegidas por NEXACT ID e RBAC.

Campos mínimos visíveis no registro:

- nome;
- e-mail;
- área;
- data de criação;
- status em `metadata.status`.

## Founding 100 Integrity

A Interest List não altera:

- `committed`: 1;
- `available`: 99;
- memberships;
- Founder Numbers;
- capacity;
- ordem de admissão futura.

O próximo número esperado é `002/100`, mas ele não é reservado, exibido a candidatos ou comprometido antes de um Admission Commit manual.

## Public Applications

As candidaturas públicas continuam fechadas.

## FD35

FD35 continua inativo e não é publicado.

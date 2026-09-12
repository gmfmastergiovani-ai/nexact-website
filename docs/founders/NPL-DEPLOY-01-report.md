# NPL-DEPLOY-01 — Relatório

## Classificação

# EXTERNAL_CREDENTIAL_ACTION_REQUIRED

O repositório está preparado para continuar o Controlled Pilot, mas nenhum deploy real foi possível: não existe destino de hosting homologado/configurado, remote Git, registry, domínio/DNS, PostgreSQL compartilhado, secrets manager ou credencial de operador disponível. Docker e os clientes PostgreSQL não estão instalados nesta estação. Não há URL candidata a informar.

Nenhum Founder real foi admitido. Public Applications, admissions e FD35 permanecem OFF; não há checkout, cobrança, Interest List ou oferta Pro 3D.

## Trabalho concluído no repositório

- Verificados os commits reais `4945aa2`, `4720faf` e `29a0dd1`, sem reset destrutivo.
- Criada a branch `codex/npl-deploy-01-founders` a partir do hardening Founders.
- Confirmados módulo Founders, autenticação existente, RBAC deny-by-default, person identity por UUID, migration `0005_founder_mvp.sql`, audit/outbox, admin mínimo, health e rate limit baseline.
- Confirmados runtime role de privilégio mínimo, preflight candidato, smoke HTTPS read-only, reconciliation e helper seguro de backup/restore.
- Corrigido o gate T1–T14 para aceitar PostgreSQL compartilhado **somente** em banco explicitamente confirmado e nomeado `*_founders_test`; o candidato real continua fora do alvo destrutivo.
- Atualizados NestJS 11 para 11.2.3, Fastify para 5.12.1 e `fast-uri` 3/4 para patches seguros; a auditoria passou sem vulnerabilidades conhecidas.
- Criados contrato do ambiente, checklist, legal draft e runbook curto do Founder 001.

## Validação local

Em 2026-09-12, `pnpm run validate` passou: lint, typecheck, testes disponíveis, build, smoke local, secret scan e validador arquitetural. Foram 8 arquivos/18 testes PASS; o arquivo com 18 testes PostgreSQL foi corretamente ignorado por ausência do banco isolado. O OpenAPI passou no Redocly, o DBML compilou para PostgreSQL e `pnpm audit --prod --audit-level moderate` retornou “No known vulnerabilities found”.

T1–T14, concorrência PostgreSQL, backup real, restore rehearsal, reconciliation do candidato e smoke HTTPS/DB não podem ser declarados PASS sem os serviços externos. Os scripts recusam alvos sintéticos/candidatos inadequados e não foram contornados.

## Ação externa exata

| Serviço | Ação necessária | Permissão necessária | Onde continuar depois |
| --- | --- | --- | --- |
| Conta/projeto de hosting a ser escolhido pelo owner | Autorizar o provedor mínimo e criar runtime, registry, logs e secrets; habilitar billing se exigido | Project admin/deployer e autorização de billing | Etapa 1 de `NPL-DEPLOY-01-environment.md` |
| PostgreSQL persistente do mesmo ambiente | Criar banco candidato, banco `*_founders_test`, destino vazio de restore, Migration/Admin Role e Runtime Login | Database/cluster admin, inclusive criação de role/database para o gate isolado | Etapas 2–5 e 8–10 do contrato de ambiente |
| DNS/TLS do domínio NEXACT existente | Criar hostname do piloto, apontar para ingress, emitir certificado e informar CIDRs reais do proxy | DNS editor e gestão de certificado/ingress | Etapas 6–7 e 11 do contrato de ambiente |
| Secret manager do ambiente | Inserir URLs/credenciais, chaves JWT, pepper e UUID grants por canal seguro | Secret editor; runtime apenas com leitura dos segredos atribuídos | Tabela “Identidades e configuração” e deploy da API |
| Git/registry, se o fluxo adotado exigir push | Configurar remote e autorizar push desta branch/imagem; este trabalho não fará push implicitamente | Repository write e registry push | CI, build imutável e promoção do digest |
| Responsável humano/jurídico | Preencher e aprovar o legal minimum antes de qualquer pessoa real | Aprovação jurídica/privacidade registrada | `NF-05-legal-minimum-pilot-draft.md`, depois pre-pilot checklist |

Após essas ações, executar integralmente a sequência do contrato e atualizar cada linha do checklist com evidência do ambiente. Somente 14/14 PASS, backup/restore PASS, reconciliation PASS, smoke de segurança PASS, legal aprovado, flags OFF e zero Founder real permitem classificar `CONTROLLED_PILOT_READY`.

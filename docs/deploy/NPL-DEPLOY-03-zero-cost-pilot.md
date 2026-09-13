# NPL-DEPLOY-03 — Zero-Cost Pilot Report

## Status

# HUMAN_CLICK_REQUIRED

O caminho Railway CLI foi abandonado conforme diretriz humana. A sessão Railway web está autenticada e o Trial está disponível, mas a integração GitHub não pode continuar porque não existe repositório remoto da Plataforma NEXACT.

## GitHub

- Conta web autenticada: verificada.
- Repositórios visíveis: somente `nexact-releases`; ele não será reutilizado para a Plataforma.
- Git remote local: inexistente.
- GitHub CLI: conta conhecida, mas token inválido; não será usado como bloqueio.
- Branch preparada: `codex/npl-deploy-03-free-pilot`.
- Formulário GitHub deixado pronto em `https://github.com/new` com:
  - owner atual selecionado;
  - repository name `nexact-platform`;
  - description `Shared backend platform for the NEXACT ecosystem`;
  - visibility `Private`;
  - README OFF;
  - `.gitignore` None;
  - license None.

O clique final **Create repository** é necessário antes de adicionar o remote e executar o push autorizado desta branch. Não criar commit inicial no GitHub, pois o histórico local já existe.

## Railway Trial

Sessão web autenticada. Dashboard mostra zero projetos. Usage em 2026-09-13:

- Plan: Trial;
- Current Usage: **US$ 0.00**;
- Credits Used: **US$ 0.00**;
- Credits Available: **US$ 5.00**;
- Estimated Month's Cost: **US$ 0.00**;
- limite exibido: 30 dias ou US$ 5.00 restantes;
- recursos exibidos pelo Trial: 1 GB RAM, 2 vCPU e 1 GB Disk.

Nenhum plano Hobby/Pro foi selecionado e nenhum cartão/cobrança foi autorizado.

## API

Não implantada. O `Dockerfile` raiz, usuário não-root, `PORT` dinâmico, `HOST=::`, health e `.railwayignore` estão preparados para GitHub → Railway Dashboard.

## PostgreSQL

Não provisionado. Após a integração GitHub, criar somente um service PostgreSQL coberto pelo Trial e usar private networking/reference variables. Não expor TCP publicamente de forma permanente.

## URL

Ainda inexistente. Usar inicialmente apenas o domínio gratuito `*.up.railway.app` gerado pelo Railway.

## HTTPS

Não validado porque não há deployment/domínio. O smoke existente exige certificado HTTPS válido.

## Migrations

0001–0005 estão preparadas e checksumadas; não executadas no Railway. Aplicar o runner oficial e depois trocar a API para Runtime Login restrita antes de exposição pública.

## Integrity Gate

Railway: **0/14 executados**. O alvo futuro é um database isolado `*_founders_test`, nunca a geração real. Última regressão local consolidada: **18 PASS / 0 FAIL / 18 SKIP PostgreSQL**.

## Backup

Não executado. Usar o melhor backup incluído no Trial; se snapshot gerenciado não estiver disponível, executar `pg_dump` manual fora do Git.

## Restore

Não executado. Deve usar database/schema separado e vazio, seguido de migration status, reconciliation e integridade.

## Reconciliation

Não executada no Railway. Script existente e pronto.

## Admin

Implementado em `/v1/founders/admin`; ainda sem URL Railway.

## Security

Localmente: autenticação/RBAC, ordinal rejeitado, second reviewer distinto, role restrita, audit append-only, secret scan, dependency audit e trusted proxy estão preparados/validados. HTTPS, 401/403 e privilégios no Railway permanecem pendentes.

## Feature Flags

`applications_enabled=false` e `admissions_enabled=false` por seed. Public Applications e FD35 permanecem OFF por ausência de capability pública/comercial. Nenhuma flag será aberta automaticamente.

## Founder 001 Dry Run

Não executado no Railway. Quando houver banco isolado, executar application → ELIGIBLE → ready → HOLD → admission 001 → audit → replay e descartar somente fixtures isolados.

## Real Founding 100 State

Banco real ainda inexistente. Nenhum Founder real foi admitido por esta execução. Após migrations, o preflight deverá provar memberships 0, numbers 0, committed 0, HOLDs sintéticos 0 e applications sintéticas 0.

## Current Cost

**US$ 0.00 de uso; US$ 5.00 de crédito Trial disponível.** Nenhum recurso foi criado ainda. O custo continuará restrito ao crédito Trial; qualquer tela que exigir cobrança bloqueia somente aquela criação.

## Legal

Draft mínimo existente; **LEGAL_REVIEW_REQUIRED** antes de pessoa real. Não bloqueia o deploy técnico.

## Remaining Before Founder 001

Criar o repositório privado vazio; adicionar remote/push autorizado; conectar GitHub no Railway; criar `NEXACT Platform` com environment `pilot`, API e PostgreSQL; executar migrations, runtime role, gates, backup/restore, reconciliation, security smoke e validar zero history/flags OFF.

## Next Human Action

Na página GitHub **Create a new repository**, clicar **Create repository** mantendo `nexact-platform`, `Private`, README OFF, `.gitignore` None e license None; depois retornar ao Codex.

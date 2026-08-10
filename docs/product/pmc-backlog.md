# Backlog Oficial do PMC — Plataforma NEXACT

Atualizado em 2026-08-10. Estados dos épicos devem corresponder ao Roadmap Executivo.

## NEX-PLAT-01 — Concluído

- NEX-PLAT-01.1 — consolidar princípios, contexto, camadas e evolução — Concluído
- NEX-PLAT-01.2 — definir módulos, serviços e regras de dependência — Concluído
- NEX-PLAT-01.3 — modelar dados e política de migrações — Concluído
- NEX-PLAT-01.4 — padronizar REST, eventos, erros, paginação e rate limiting — Concluído
- NEX-PLAT-01.5 — definir segurança, privacidade e auditoria — Concluído
- NEX-PLAT-01.6 — definir infraestrutura, DevOps, observabilidade e recuperação — Concluído
- NEX-PLAT-01.7 — sincronizar documentação, roadmap, backlog e validações — Concluído

## NEX-PLAT-02 — Em execução

- selecionar stack por ADR e criar fundação executável — Concluído;
- estruturar workspace modular, lint, typecheck, build e testes — Concluído;
- gerar migração PostgreSQL inicial com checksum e lock — Concluído;
- implementar health/readiness e APIs mínimas de auth, usuário, catálogo e feedback — Concluído;
- preparar container não-root, Compose local e CI — Concluído;
- implementar auditoria de autenticação, bloqueio distribuído e mitigação de timing — Concluído;
- implementar idempotência transacional de feedback e readiness por versão do schema — Concluído;
- versionar smoke PostgreSQL de cadastro, login, refresh, logout e APIs REST — Concluído; execução local aguarda PostgreSQL/Docker;
- provisionar Development, Testing, Staging e Production por IaC — Pendente;
- implementar outbox, cache, fila e object storage — Pendente;
- concluir serviços compartilhados restantes e executar testes integrados/contratuais em ambiente provisionado — Pendente;
- configurar secrets manager, backup/restore, assinatura, publicação e smoke remoto — Pendente;
- medir baseline de desempenho e segurança.

## NEX-PLAT-03 — Planejado

- cadastro/verificação/recuperação anti-enumeração;
- login, token rotation/reuse detection, logout e revogação;
- perfil, consentimentos e preferências;
- dispositivos com minimização de fingerprint;
- entitlements/licenças por produto/plano;
- MFA WebAuthn/TOTP e autenticação recente;
- integração contratual com NexactCAD e Website.

## NEX-PLAT-04 — Planejado

- contratos API-first administrativos;
- papéis como bundles de permissões granulares;
- dashboard agregado com frescura de dados;
- usuários, produtos, licenças, dispositivos, sessões e feedbacks;
- update releases/downloads e integração com Update/Distribution;
- ações críticas, justificativa e auditoria append-only;
- ScrollableContainer, acessibilidade e matriz de DPI/resolução.

## NEX-PLAT-05 — Preparado

- especificado: fronteiras, workflow de artefato e publicação física imutável;
- especificado: modelo de artefatos, manifesto físico e downloads;
- especificado: contratos REST de upload/download e JSON Schema do manifesto;
- especificado: controles de SHA-256, assinatura KMS, links temporários e CDN;
- pendente de 02–04: serviço, banco/migrações, storage/scan, assinatura real e Admin;
- pendente de 02–04: testes funcionais, segurança, responsividade e deploy.

## NEX-PLAT-06 — Preparado

- especificado: arquitetura OpenTelemetry para logs, métricas e traces;
- especificado: Health Center, severidades, SLO/burn rate e políticas de alerta;
- especificado: contratos REST protegidos e modelo do plano de controle;
- preparado: collector e regras iniciais de alerta versionados;
- pendente de 02–05: backends, instrumentação, dashboards e notification/on-call;
- pendente de 02–05: testes de falha, tracing ponta a ponta, responsividade e deploy.

## NEX-PLAT-07 — Preparado

- especificado: domínio, SemVer, canais e estados de release;
- especificado: `checkForUpdate`, políticas optional/recommended/required e versão mínima;
- especificado: rollout determinístico, pausa, retirada e proteção contra downgrade;
- especificado: integração sem duplicação com Distribution, ID, Admin, Audit e Observabilidade;
- preparado: OpenAPI, DBML e JSON Schema da resposta de update;
- pendente de 02–06: serviço, migrações, clientes, integrações, testes funcionais e deploy.

## NEX-PLAT-H01 — Concluído

- auditadas fronteiras, OpenAPI, DBML, schemas, segurança, RBAC, auditoria e observabilidade;
- consolidado ownership Distribution × Update pela ADR-007;
- sincronizados roadmap, PMC, rastreabilidade, manifestos e documentação;
- fortalecidos validadores arquitetural e de segurança;
- registradas dependências externas e estados arquitetural/operacional;
- vedada expansão automática para NEX-PLAT-08.

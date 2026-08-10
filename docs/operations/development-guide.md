# Guia de desenvolvimento

## Runtime da NEX-PLAT-02

O runtime usa Node.js 24, TypeScript 5.9, NestJS 11 com Fastify 5.10 e PostgreSQL 17. A decisão e os limites de evolução estão na ADR-008. Módulos não importam controllers ou persistência de outros módulos; infraestrutura realmente compartilhada fica em `src/config`, `src/database` e `src/common`.

## Primeira execução

```powershell
pnpm install
pnpm env:init
docker compose up -d postgres
pnpm db:migrate
pnpm start:dev
```

A API responde em `http://localhost:3000/v1`. `GET /v1/health` mede liveness e `GET /v1/health/ready` inclui PostgreSQL. O comando `env:init` nunca sobrescreve `.env` e gera Ed25519/pepper apenas para desenvolvimento local.

## Gates locais

```powershell
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm smoke
& .\scripts\validate-security.ps1
& .\scripts\validate-architecture.ps1
```

Com PostgreSQL migrado e `DATABASE_URL` definido, `pnpm smoke:database` valida a jornada integrada. O CI executa esse gate usando um banco efêmero real.

## Fluxo

1. Vincular mudança a um item NEX-PLAT e identificar o módulo dono.
2. Atualizar contrato/ADR quando houver decisão pública ou incompatível.
3. Implementar com testes unitários, integração e contrato proporcionais ao risco.
4. Validar migração, segurança, telemetria e documentação.
5. Abrir revisão pequena; promover o mesmo artefato entre ambientes.

## Definition of Done

- fronteira modular respeitada e autorização no backend;
- entradas validadas e erros no padrão;
- logs sem dados sensíveis, métricas/traces relevantes;
- testes e contrato OpenAPI atualizados;
- migração forward-compatible e rollback definido;
- documentação, roadmap/backlog e changelog sincronizados;
- threat model revisado quando superfície de ataque mudar.

## Decisões

Crie ADR para escolha difícil de reverter, transversal ou que afete contratos. ADR aceito não é reescrito para esconder mudança: uma nova ADR substitui a anterior.

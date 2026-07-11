# NEXACT Prisma

Camada de banco preparada para PostgreSQL/Supabase.

## Arquivos

- `schema.prisma`: modelo oficial inicial.
- `migrations/000001_init/migration.sql`: migration SQL inicial preparada.
- `seed.mjs`: seed inicial para ambiente de desenvolvimento/homologação.

## Comandos

```bash
npm run db:generate
npm run db:migrate:dev
npm run db:seed
```

## Observações

- Não executar migrations sem configurar `DATABASE_URL`.
- Não versionar segredos em `.env.example`.
- Supabase Auth deverá preencher `User.supabaseAuthId`.

import { defineConfig } from "prisma/config";

export default defineConfig({
  migrations: {
    path: "prisma/migrations",
    seed: "node prisma/seed.mjs",
  },
  schema: "prisma/schema.prisma",
  datasource: {
    shadowDatabaseUrl: process.env.DATABASE_SHADOW_URL,
    url:
      process.env.DATABASE_URL ??
      "postgresql://postgres:postgres@localhost:5432/nexact_dev?schema=public",
  },
});

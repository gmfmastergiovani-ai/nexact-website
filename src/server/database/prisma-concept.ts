export const databaseArchitecture = {
  orm: "Prisma",
  primaryDatabase: "PostgreSQL",
  compatibleProviders: [
    "Supabase Postgres",
    "Neon",
    "Railway Postgres",
    "AWS RDS",
  ],
  migrationPolicy:
    "Modelos conceituais preparados. Migrations definitivas devem ser criadas somente na Sprint de banco real.",
  schemas: [
    "users",
    "companies",
    "apps",
    "plans",
    "licenses",
    "subscriptions",
    "feedbacks",
    "downloads",
    "documentation",
    "notifications",
    "audit_logs",
    "application_logs",
    "ai_jobs",
    "settings",
  ],
} as const;

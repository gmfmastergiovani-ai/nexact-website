import "server-only";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { ProgressRepositoryError } from "./persistent-port";
const runtime = globalThis as typeof globalThis & {
  __bdDatabase?: PrismaClient;
};
export function progressDatabase() {
  const connectionString =
    process.env.BD_DATABASE_URL || process.env.DATABASE_URL;
  if (!connectionString)
    throw new ProgressRepositoryError("repository_unavailable");
  // Shared PostgreSQL/Prisma stack and schema, with no automatic query/parameter/error logging.
  return (runtime.__bdDatabase ??= new PrismaClient({
    adapter: new PrismaPg({
      connectionString,
      options: "-c timezone=UTC",
      max: 4,
    }),
    log: [],
  }));
}

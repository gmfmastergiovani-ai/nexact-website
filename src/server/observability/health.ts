import { appConfig } from "@/server/config/env";
import { isDatabaseConfigured } from "@/server/database/prisma";
import { databaseArchitecture } from "@/server/database/prisma-concept";

export const getHealthStatus = () => {
  const memory = process.memoryUsage();

  return {
    database: {
      configured: isDatabaseConfigured(),
      provider: databaseArchitecture.primaryDatabase,
      status: isDatabaseConfigured() ? "live" : "safe-fallback",
    },
    environment: appConfig.environment,
    metrics: {
      heapUsedMb: Number((memory.heapUsed / 1024 / 1024).toFixed(2)),
      rssMb: Number((memory.rss / 1024 / 1024).toFixed(2)),
      uptimeSeconds: Math.round(process.uptime()),
    },
    services: [
      { name: "NEXACT ID", status: "operational" },
      { name: "APIs Centrais", status: "operational" },
      { name: "IAM/RBAC", status: "operational" },
      { name: "Licenciamento", status: "operational" },
      { name: "Observabilidade", status: "operational" },
    ],
    status: "ok",
    timestamp: new Date().toISOString(),
    version: "0.1.0",
  };
};

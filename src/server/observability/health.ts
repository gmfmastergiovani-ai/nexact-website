import { appConfig } from "@/server/config/env";
import { databaseArchitecture } from "@/server/database/prisma-concept";

export const getHealthStatus = () => ({
  database: {
    provider: databaseArchitecture.primaryDatabase,
    status: "mock",
  },
  environment: appConfig.environment,
  status: "ok",
  timestamp: new Date().toISOString(),
  version: "0.1.0",
});

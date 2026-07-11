import { apiOk } from "@/server/api/http";
import { logger } from "@/server/observability/logger";

export function GET() {
  return apiOk({
    data: [logger.info("api.logs", "Estrutura de logs preparada.")],
  });
}

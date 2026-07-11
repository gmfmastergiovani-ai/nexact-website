import { apiOk } from "@/server/api/http";
import { getHealthStatus } from "@/server/observability/health";

export const dynamic = "force-static";

export function GET() {
  return apiOk(getHealthStatus());
}

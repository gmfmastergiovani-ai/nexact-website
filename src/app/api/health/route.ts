import { apiOk } from "@/server/api/http";
import { getHealthStatus } from "@/server/observability/health";

export const dynamic = "force-dynamic";

export function GET() {
  const response = apiOk(getHealthStatus());
  response.headers.set("Cache-Control", "no-store");

  return response;
}

import { apiOk } from "@/server/api/http";
import { adminRoutePermissions } from "@/server/admin/admin-permissions";
import { aiProvider } from "@/server/ai/provider";
import { getHealthStatus } from "@/server/observability/health";

export async function GET() {
  const ai = await aiProvider.complete({
    messages: [{ content: "status", role: "user" }],
  });

  return apiOk({
    ai,
    health: getHealthStatus(),
    permissions: adminRoutePermissions,
  });
}

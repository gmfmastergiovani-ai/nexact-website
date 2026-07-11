import { apiFromServiceResult } from "@/server/api/http";
import { services } from "@/server/services/platform-services";

export async function GET() {
  return apiFromServiceResult(await services.subscriptions.list());
}

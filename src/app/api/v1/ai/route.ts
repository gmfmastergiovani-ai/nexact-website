import { apiOk } from "@/server/api/http";
import { services } from "@/server/services/platform-services";

export function GET() {
  return apiOk(services.ai.describe());
}

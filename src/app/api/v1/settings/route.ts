import { apiOk } from "@/server/api/http";
import { featureFlags } from "@/server/config/feature-flags";

export function GET() {
  return apiOk({
    featureFlags,
    mode: "mock",
  });
}

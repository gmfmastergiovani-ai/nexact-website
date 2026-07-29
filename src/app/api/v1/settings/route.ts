import type { NextRequest } from "next/server";

import { platformApiOk } from "@/server/api/platform-api";
import { featureFlags } from "@/server/config/feature-flags";

export function GET(request: NextRequest) {
  return platformApiOk(
    {
      featureFlags,
      mode: "prepared",
    },
    {
      meta: {
        module: "configurations",
      },
      request,
    },
  );
}

import type { NextRequest } from "next/server";

import { platformApiOk, centralApiModules } from "@/server/api/platform-api";

export function GET(request: NextRequest) {
  return platformApiOk(
    {
      consumers: ["NexactCAD", "NEXACT Admin", "Website institucional"],
      documentation: "/api/v1/openapi.json",
      modules: centralApiModules,
      version: "v1",
    },
    {
      meta: {
        contract: "central-platform-api",
        status: "operational",
      },
      request,
    },
  );
}

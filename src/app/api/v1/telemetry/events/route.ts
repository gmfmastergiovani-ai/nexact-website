import type { NextRequest } from "next/server";

import { parseJsonBody } from "@/server/api/request";
import { platformApiFromServiceResult } from "@/server/api/platform-api";
import { telemetryService } from "@/server/telemetry";

export async function POST(request: NextRequest) {
  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return platformApiFromServiceResult(body, { request });

  return platformApiFromServiceResult(
    await telemetryService.recordEvent(body.data),
    {
      meta: {
        module: "telemetry",
        privacy: "no-user-files-no-drawings-no-unnecessary-personal-data",
      },
      request,
      status: 201,
    },
  );
}

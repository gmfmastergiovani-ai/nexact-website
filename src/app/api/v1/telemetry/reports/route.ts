import type { NextRequest } from "next/server";

import { parseJsonBody } from "@/server/api/request";
import { platformApiFromServiceResult } from "@/server/api/platform-api";
import { telemetryService } from "@/server/telemetry";

export async function POST(request: NextRequest) {
  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return platformApiFromServiceResult(body, { request });

  return platformApiFromServiceResult(
    await telemetryService.createDiagnosticReport(body.data),
    {
      meta: {
        module: "diagnostics",
        previewRequired: true,
        privacy: "sanitized-technical-report",
      },
      request,
      status: 201,
    },
  );
}
